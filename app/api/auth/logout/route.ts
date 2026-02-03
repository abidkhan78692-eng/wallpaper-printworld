import { NextResponse } from "next/server";

export async function POST() {
  try {
    // Clear auth cookies/session
    const response = NextResponse.json({ success: true });

    // Example: clear cookie named "token"
    response.cookies.set("token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(0), // expire immediately
    });

    return response;
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json(
      { success: false, message: "Logout failed" },
      { status: 500 }
    );
  }
}
