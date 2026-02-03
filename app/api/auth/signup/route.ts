import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/db";
import nodemailer from "nodemailer";
import { RowDataPacket } from "mysql2";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER!,
    pass: process.env.EMAIL_PASS!,
  },
});

interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  provider: string;
  is_verified: boolean;
}

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    const pool = getDb();
    if (!pool) {
      return NextResponse.json(
        { error: "Database unavailable" },
        { status: 503 }
      );
    }

    // ✅ Type-safe query
    const [existingUser] = await pool.query<UserRow[]>(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (existingUser.length > 0) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 400 }
      );
    }

    const password_hash = await bcrypt.hash(password, 10);

    await pool.query(
      "INSERT INTO users (name, email, password_hash, provider, is_verified) VALUES (?, ?, ?, 'email', false)",
      [name, email, password_hash]
    );

    const otp = Math.floor(100000 + Math.random() * 900000);
    const expires_at = new Date(Date.now() + 5 * 60 * 1000);

    await pool.query(
      "INSERT INTO email_otps (email, otp, expires_at) VALUES (?, ?, ?)",
      [email, otp, expires_at]
    );

    await transporter.sendMail({
      from: `"Print World" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Your OTP Code",
      text: `Your OTP is ${otp}. It expires in 5 minutes.`,
    });

    return NextResponse.json({
      message: "Signup successful! Check your email for OTP.",
    });
  } catch (err: unknown) {
    if (err instanceof Error) console.error(err.message);
    else console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}