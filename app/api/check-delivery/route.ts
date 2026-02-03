import { NextResponse } from "next/server";

interface CourierCompany {
  courier_name: string;
  etd?: string;
  rate?: number;
  // allow unknown extra fields, but NOT as "any"
  [key: string]: unknown;
}

interface ShiprocketResponse {
  data?: {
    available_courier_companies?: CourierCompany[];
  };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const pincode = searchParams.get("pincode");

  if (!pincode) {
    return NextResponse.json({ error: "Missing pincode" }, { status: 400 });
  }

  try {
    // Login request
    const loginRes = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.SHIPROCKET_EMAIL,
        password: process.env.SHIPROCKET_PASSWORD,
      }),
    });

    const loginData: { token?: string } = await loginRes.json();

    if (!loginData.token) {
      return NextResponse.json(
        { error: "Shiprocket login failed", details: loginData },
        { status: 500 }
      );
    }

    const token = loginData.token;

    // Serviceability
    const url = `https://apiv2.shiprocket.in/v1/external/courier/serviceability?pickup_postcode=440035&delivery_postcode=${pincode}&weight=1&cod=0`;

    const res = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data: ShiprocketResponse = await res.json();

    const amazon = data.data?.available_courier_companies?.find(
      (c: CourierCompany) =>
        c.courier_name.toLowerCase().includes("amazon shipping surface")
    );

    return NextResponse.json({
      amazon_name: amazon?.courier_name || null,
      amazon_etd: amazon?.etd || "Not available",
      amazon_rate: amazon?.rate ?? null,
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Shiprocket API error", details: String(err) },
      { status: 500 }
    );
  }
}
