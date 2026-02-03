"use client";
import React from "react";

const LoginButton = () => {
  const handleLogin = () => {
    // Redirect to your API route that handles Google OAuth
    window.location.href = "/login";
  };

  return (
    <button
      onClick={handleLogin}
      className="px-4 py-1 bg-black text-white font-semibold rounded hover:bg-gray-700 transition"
    >
      Login 
    </button>
  );
};

export default LoginButton;
