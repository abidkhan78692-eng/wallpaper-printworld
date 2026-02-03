"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { signupUser, verifyOTP } from "@/lib/api";

const SignupPage = () => {
  const router = useRouter();
  const [step, setStep] = useState<"signup" | "otp">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!name || !email || !password || !confirmPassword) {
      setMessage("All fields are required!");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match!");
      return;
    }

    if (password.length < 6) {
      setMessage("Password must be at least 6 characters!");
      return;
    }

    setLoading(true);
    setMessage("");
    
    try {
      const res = await signupUser(name, email, password);
      if (res.error) {
        setMessage(res.error);
      } else {
        setMessage("OTP sent to your email!");
        setStep("otp");
      }
    } catch (err) {
      setMessage("An unexpected error occurred. Please try again.");
      console.error("Signup error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp) {
      setMessage("Please enter OTP!");
      return;
    }

    if (otp.length !== 6) {
      setMessage("OTP must be 6 digits!");
      return;
    }

    setLoading(true);
    setMessage("");
    
    try {
      const res = await verifyOTP(email, otp);
      if (res.error) {
        setMessage(res.error);
      } else {
        setMessage("Email verified successfully!");
        // Redirect to home after a short delay
        setTimeout(() => {
          router.push("/");
        }, 1000);
      }
    } catch (err) {
      setMessage("An unexpected error occurred. Please try again.");
      console.error("OTP verification error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === "Enter" && !loading) {
      action();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <h1 className="text-3xl font-bold mb-6">Signup</h1>

      {message && (
        <p
          className={`mb-4 p-3 rounded max-w-md w-full text-center ${
            message.includes("error") || 
            message.includes("do not") || 
            message.includes("failed") ||
            message.includes("required") ||
            message.includes("must")
              ? "text-red-600 bg-red-50 border border-red-200"
              : "text-green-600 bg-green-50 border border-green-200"
          }`}
        >
          {message}
        </p>
      )}

      {step === "signup" && (
        <div className="flex flex-col gap-4 w-full max-w-md bg-white p-6 rounded shadow-md">
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyPress={(e) => handleKeyPress(e, handleSignup)}
            disabled={loading}
            className="p-3 border rounded focus:outline-none focus:ring-2 focus:ring-black disabled:bg-gray-100"
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyPress={(e) => handleKeyPress(e, handleSignup)}
            disabled={loading}
            className="p-3 border rounded focus:outline-none focus:ring-2 focus:ring-black disabled:bg-gray-100"
          />
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => handleKeyPress(e, handleSignup)}
              disabled={loading}
              className="p-3 w-full border rounded focus:outline-none focus:ring-2 focus:ring-black disabled:bg-gray-100"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              disabled={loading}
              className="absolute right-3 top-3 text-gray-500 text-sm hover:text-gray-700 disabled:text-gray-400"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onKeyPress={(e) => handleKeyPress(e, handleSignup)}
              disabled={loading}
              className="p-3 w-full border rounded focus:outline-none focus:ring-2 focus:ring-black disabled:bg-gray-100"
            />
          </div>
          <button
            onClick={handleSignup}
            disabled={loading}
            className="bg-black text-white p-3 rounded hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
          >
            {loading ? "Sending OTP..." : "Signup"}
          </button>
          <div className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <a href="/login" className="underline underline-offset-4 hover:text-gray-700">
              Login
            </a>
          </div>
        </div>
      )}

      {step === "otp" && (
        <div className="flex flex-col gap-4 w-full max-w-md bg-white p-6 rounded shadow-md">
          <p className="mb-2 text-center">
            Enter OTP sent to <strong>{email}</strong>
          </p>
          <input
            type="text"
            placeholder="000000"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            onKeyPress={(e) => handleKeyPress(e, handleVerifyOTP)}
            maxLength={6}
            disabled={loading}
            className="p-3 border rounded focus:outline-none focus:ring-2 focus:ring-black text-center text-2xl tracking-widest disabled:bg-gray-100"
            autoFocus
          />
          <button
            onClick={handleVerifyOTP}
            disabled={loading}
            className="bg-black text-white p-3 rounded hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
          <button
            onClick={() => {
              setStep("signup");
              setOtp("");
              setMessage("");
            }}
            disabled={loading}
            className="text-center text-sm underline underline-offset-4 hover:text-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed"
          >
            Back to Signup
          </button>
        </div>
      )}
    </div>
  );
};

export default SignupPage;