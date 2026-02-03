import type { NextApiRequest, NextApiResponse } from "next";
import { supabase } from "@/lib/supabaseClient";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ error: "Missing fields" });

  const cleanedEmail = email.trim().toLowerCase();

  try {
const { data, error } = await supabase
  .from("otps")
  .select("*")
  .eq("email", cleanedEmail)
  .eq("otp", otp)
  .single();

if (error || !data) return res.status(400).json({ error: "OTP not requested or invalid" });

    if (new Date(data.expires).getTime() < Date.now())
      return res.status(400).json({ error: "OTP expired" });

    console.log("OTP expires at (UTC):", data.expires);
console.log("Current UTC time:", new Date().toISOString());


const otpExpiryMs = new Date(data.expires).getTime();
const nowMs = Date.now();

console.log("DB expires:", data.expires, "->", otpExpiryMs);
console.log("Now (ISO):", new Date(nowMs).toISOString(), nowMs);

if (otpExpiryMs < nowMs) return res.status(400).json({ error: "OTP expired" });
    // Delete OTP after successful verification

    const otpExpiry = new Date(data.expires).getTime(); // milliseconds UTC
const now = Date.now(); // milliseconds UTC

if (otpExpiry < now) return res.status(400).json({ error: "OTP expired" });

    await supabase.from("otps").delete().eq("email", cleanedEmail);

    res.status(200).json({ message: "Email verified successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Verification failed" });
  }
}

