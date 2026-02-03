// middleware.ts
import { NextResponse, NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();

  // Only protect /admin routes
  if (url.pathname.startsWith("/admin")) {
    try {
      const token = request.cookies.get("token")?.value;
      if (!token) throw new Error("Unauthorized");

      // Fetch user info from your API
      const res = await fetch(`${request.nextUrl.origin}/api/auth/me`, {
        headers: {
          cookie: `token=${token}`,
        },
      });
      const data = await res.json();

      if (!data.success || data.user.role !== "admin") {
        // Redirect non-admin users to homepage or login
        url.pathname = "/";
        return NextResponse.redirect(url);
      }

      // Admin user allowed
      return NextResponse.next();
    } catch (err) {
      // If error, redirect to homepage
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }

  // Allow other paths
  return NextResponse.next();
}

// Apply middleware only to /admin routes
export const config = {
  matcher: ["/admin/:path*"],
};
