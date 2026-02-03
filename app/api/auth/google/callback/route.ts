import { NextResponse } from "next/server";
import { google } from "googleapis";
import { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import jwt from "jsonwebtoken";
import { getDb } from "@/lib/db";

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/google/callback`
);

export async function GET(req: Request) {
  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json({ success: false, message: "Database unavailable" }, { status: 503 });
    }

    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    if (!code) throw new Error("No code returned from Google");

    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({ auth: oauth2Client, version: "v2" });
    const { data } = await oauth2.userinfo.get();

    if (!data.email || !data.name) throw new Error("Email or name missing");

    // ✅ Select user
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT * FROM users WHERE email = ?",
      [data.email]
    );

    let userId: number;
    if (rows.length === 0) {
      // ✅ Insert new user
      const [result] = await pool.execute<ResultSetHeader>(
        "INSERT INTO users (name, email, image_url) VALUES (?, ?, ?)",
        [data.name, data.email, data.picture || null]
      );
      userId = result.insertId;
    } else {
      userId = rows[0].id as number;
      // Optional: update image if changed
      if (rows[0].image_url !== data.picture) {
        await pool.execute(
          "UPDATE users SET image_url = ? WHERE id = ?",
          [data.picture || null, userId]
        );
      }
    }

    // ✅ Create JWT
    const token = jwt.sign({ id: userId }, process.env.JWT_SECRET!, {
      expiresIn: "7d",
    });

    const response = NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}`);
    response.cookies.set("token", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
      secure: process.env.NODE_ENV === "production",
    });

    return response;
  } catch (err: unknown) {
    console.error("Google auth error:", err);
    return NextResponse.json(
      { success: false, message: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}