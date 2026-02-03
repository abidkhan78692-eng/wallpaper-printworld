"use client"; // ✅ This makes this a Client Component

import GoogleLoginButton from "@/components/GoogleLoginButton";
import { useState } from "react";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  const handleLogin = async () => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (res.ok) {
      setMessage(data.message);
      localStorage.setItem("token", data.token);
      window.location.href = "/";
    } else {
      setMessage(data.error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
     
      
      {message && <p className="mb-4 text-red-500">{message}</p>}

      <div className="flex flex-col gap-4 w-full max-w-md bg-white p-6 rounded shadow-md">
         <h1 className="text-3xl font-bold mb-6 items-center flex justify-center">Login</h1>
        <GoogleLoginButton/>
        <span className="w-full my-5 flex items-center justify-center">-- OR --</span>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="p-3 border rounded focus:outline-none focus:ring-2 focus:ring-black"
        />
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="p-3 w-full border rounded focus:outline-none focus:ring-2 focus:ring-black"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-3 text-gray-500"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        <button
          onClick={handleLogin}
          className="bg-black text-white p-3 rounded hover:bg-gray-800 transition"
        >
          Login
        </button>
        <div className="mt-4 text-center text-sm">
              Don&apos;t have an account?{" "}
              <a href="/signup" className="underline underline-offset-4">
                Sign up
              </a>
            </div>
      </div>
    </div>
  );
};

export default LoginPage;
