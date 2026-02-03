import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import jwt from "jsonwebtoken";
import { RowDataPacket } from "mysql2";

interface OTPRow extends RowDataPacket {
  id: number;
  email: string;
  otp: number;
  expires_at: Date;
}

interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  role: string;
  image_url?: string | null;
  number?: string | null;
  is_verified: boolean;
}

export async function POST(req: NextRequest) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json(
        { success: false, error: "Email and OTP are required" },
        { status: 400 }
      );
    }

    const pool = getDb();
    if (!pool) {
      return NextResponse.json(
        { success: false, error: "Database unavailable" },
        { status: 503 }
      );
    }

    // ✅ Type-safe OTP lookup
    const [rows] = await pool.query<OTPRow[]>(
      "SELECT * FROM email_otps WHERE email = ? AND otp = ?",
      [email, otp]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Invalid OTP" },
        { status: 400 }
      );
    }

    const record = rows[0];
    const now = new Date();

    if (new Date(record.expires_at) < now) {
      return NextResponse.json(
        { success: false, error: "OTP expired" },
        { status: 400 }
      );
    }

    // ✅ Mark user as verified
    await pool.query("UPDATE users SET is_verified = true WHERE email = ?", [
      email,
    ]);

    // ✅ Fetch user
    const [userRows] = await pool.query<UserRow[]>(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );
    const user = userRows[0];

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    // ✅ Delete used OTP
    await pool.query("DELETE FROM email_otps WHERE id = ?", [record.id]);

    // ✅ Create JWT
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, {
      expiresIn: "7d",
    });

    // ✅ Send response
    const response = NextResponse.json({
      success: true,
      message: "Email verified successfully!",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        image_url: user.image_url,
        number: user.number,
      },
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
      secure: process.env.NODE_ENV === "production",
    });

    return response;
  } catch (err: unknown) {
    if (err instanceof Error) console.error(err.message);
    else console.error(err);
    return NextResponse.json(
      { success: false, error: "Server error" },
      { status: 500 }
    );
  }
}