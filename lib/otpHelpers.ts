// lib/otpHelpers.ts
import axios from "axios";

// Your Mtalkz credentials from .env
const MTALKZ_API_KEY = process.env.MTALKZ_API_KEY!;
const MTALKZ_SENDER_ID = process.env.MTALKZ_SENDER_ID!;
const MTALKZ_ROUTE = process.env.MTALKZ_ROUTE!;

/**
 * Generate 6-digit OTP
 */
export const generateOtp = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Send OTP SMS via Mtalkz
 */
export const sendOtpSms = async (phone: string, otp: string) => {
  const url = `https://api.mtalkz.com/SMSApi/rest/send?APIKEY=${MTALKZ_API_KEY}&MobileNo=${phone}&SenderID=${MTALKZ_SENDER_ID}&Message=Your OTP is ${otp}&Route=${MTALKZ_ROUTE}`;
  const response = await axios.get(url);
  return response.data; // Optional: check success/failure here
};
