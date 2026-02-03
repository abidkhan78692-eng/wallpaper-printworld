import type { NextApiRequest, NextApiResponse } from "next";
import { Resend } from "resend";
import { supabase } from "@/lib/supabaseClient";

const resend = new Resend(process.env.RESEND_API_KEY!);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  const cleanedEmail = email.trim().toLowerCase();
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expires = new Date(Date.now() + 5 * 60 * 1000).toISOString();

  try {
    // Upsert OTP in Supabase
    const { error: dbError } = await supabase
      .from("otps")
      .upsert({ email: cleanedEmail, otp, expires }, { onConflict: 'email' });

    if (dbError) {
      console.error("Database error:", dbError);
      return res.status(500).json({ error: "Failed to store OTP" });
    }

    // Send OTP email
    const { error: emailError } = await resend.emails.send({
      from: "onboarding@resend.dev",
      to: cleanedEmail,
      subject: "Your OTP Code",
      html: `<p>Your OTP code is: <strong>${otp}</strong></p>`,
    });

    if (emailError) {
      console.error("Email error:", emailError);
      return res.status(500).json({ error: "Failed to send email" });
    }

    console.log(`OTP for ${cleanedEmail}: ${otp} (expires at ${expires})`);
    res.status(200).json({ message: "OTP sent successfully" });
  } catch (error) {
    console.error("Unexpected error:", error);
    res.status(500).json({ error: "Failed to send OTP" });
  }
}