"use client";

import React from "react";
import Image from "next/image";

const GoogleLoginButton: React.FC = () => {
  const handleLogin = () => {
    window.location.href = "/api/auth/google";
  };

  return (
    <button
      onClick={handleLogin}
      className="flex items-center w-full justify-center gap-3 bg-white border text-black font-semibold py-2 px-4 rounded-lg shadow hover:shadow-md transition"
    >
      <Image
        src="/google-icon.svg" // Ensure this file is in your public folder
        alt="Google"
        width={24}
        height={24}
      />
      Sign in with Google
    </button>
  );
};

export default GoogleLoginButton;
