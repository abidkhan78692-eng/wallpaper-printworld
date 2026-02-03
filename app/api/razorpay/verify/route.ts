import { NextResponse } from "next/server";
import crypto from "crypto";
import { getDb } from "@/lib/db";
import { ResultSetHeader, RowDataPacket } from "mysql2/promise";

interface CartRow extends RowDataPacket {
  product_id: number;
  quantity: number;
  price: number;
  gst: number;
  name: string;
  user_input: string | null;
  input_details: string | null;
}

interface AuthData {
  success: boolean;
  user?: { id: number };
}

interface RequestBody {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  shippingAddress: {
    email: string;
    phone: string;
    fullName: string;
    street: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  amount: number;
}

async function getUserId(req: Request): Promise<number | null> {
  try {
    const cookieHeader = req.headers.get("cookie");
    const authResponse = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/auth/me`,
      { headers: { Cookie: cookieHeader || "" } }
    );
    if (!authResponse.ok) return null;

    const authData: AuthData = await authResponse.json();
    return authData.success && authData.user ? authData.user.id : null;
  } catch (error) {
    console.error("Error fetching user ID:", error);
    return null;
  }
}

export async function POST(req: Request) {
  const pool = getDb();
  let userId: number | null = null;
  let orderId: number | null = null;
  let requestBody: Partial<RequestBody> | null = null;
  
  try {
    requestBody = await req.json() as RequestBody;
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      shippingAddress,
      amount
    } = requestBody;

    // Get user ID
    userId = await getUserId(req);

    // Verify payment signature
    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature !== expectedSign) {
      // Log failed verification
      if (pool && userId) {
        await pool.execute(
          `INSERT INTO payment_logs 
          (user_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, status, error_message) 
          VALUES (?, ?, ?, ?, ?, 'failed', 'Invalid signature')`,
          [userId, razorpay_order_id, razorpay_payment_id, razorpay_signature, amount || 0]
        );
      }
      
      return NextResponse.json({ 
        success: false, 
        message: "Invalid signature" 
      }, { status: 400 });
    }

    // ✅ Payment is verified, now create the order
    if (!pool) {
      return NextResponse.json({ 
        success: false, 
        message: "Database unavailable" 
      }, { status: 503 });
    }

    if (!userId) {
      return NextResponse.json({
        success: false,
        message: "Authentication required"
      }, { status: 401 });
    }

    // Fetch cart items with GST, user_input, and input_details
    const [cartRows] = await pool.execute<CartRow[]>(
      `SELECT c.product_id, c.quantity, c.price, IFNULL(p.gst, 0) AS gst, p.name, c.user_input, p.input_details
       FROM cart c
       JOIN products p ON c.product_id = p.product_id
       WHERE c.user_id = ?`,
      [userId]
    );

    if (!cartRows.length) {
      return NextResponse.json({
        success: false,
        message: "Cart is empty"
      }, { status: 400 });
    }

    let totalAmount = 0;
    const orderItems: {
      product_id: number;
      name: string;
      quantity: number;
      price: number;
      gst: number;
    }[] = [];

    const finalItems: [number, number, number, string | null, string | null][] = [];

    for (const item of cartRows) {
      const price = parseFloat(item.price?.toString() || "0");
      const quantity = parseInt(item.quantity?.toString() || "0");
      const gst = parseFloat(item.gst?.toString() || "0");

      if (price <= 0 || quantity <= 0) continue;

      const itemTotal = price * quantity;
      const itemGst = (itemTotal * gst) / 100;
      const itemPriceWithGst = parseFloat((itemTotal + itemGst).toFixed(2));
      totalAmount += itemPriceWithGst;

      orderItems.push({
        product_id: item.product_id,
        name: item.name,
        quantity,
        price: itemPriceWithGst,
        gst,
      });

      finalItems.push([
        item.product_id,
        quantity,
        itemPriceWithGst,
        item.user_input || null,
        item.input_details || null,
      ]);
    }

    // Insert into orders table
    const [orderResult] = await pool.execute<ResultSetHeader>(
      `INSERT INTO orders (user_id, total_amount, status, shipping_address)
       VALUES (?, ?, 'Pending', ?)`,
      [userId, parseFloat(totalAmount.toFixed(2)), JSON.stringify(shippingAddress)]
    );

    orderId = orderResult.insertId;

    // Bulk insert order_items
    if (finalItems.length > 0) {
      const placeholders = finalItems.map(() => "(?, ?, ?, ?, ?, ?)").join(", ");
      
      const flatValues = finalItems.flatMap(([productId, quantity, price, userInput, inputDetails]: [number, number, number, string | null, string | null]) => [
        orderId,
        productId,
        quantity,
        price,
        userInput,
        inputDetails,
      ]);
      
      await pool.query<ResultSetHeader>(
        `INSERT INTO order_items (order_id, product_id, quantity, price, user_input, input_details) VALUES ${placeholders}`,
        flatValues
      );
    }

    // Clear cart
    await pool.execute(`DELETE FROM cart WHERE user_id = ?`, [userId]);

    // ✅ Log successful payment
    await pool.execute(
      `INSERT INTO payment_logs 
      (user_id, order_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, status) 
      VALUES (?, ?, ?, ?, ?, ?, 'success')`,
      [userId, orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature, parseFloat(totalAmount.toFixed(2))]
    );

    return NextResponse.json({
      success: true,
      message: "Payment verified and order placed successfully",
      orderId,
      paymentId: razorpay_payment_id
    });

  } catch (error) {
    console.error("Payment verification error:", error);
    
    // Log error
    if (pool && userId) {
      try {
        await pool.execute(
          `INSERT INTO payment_logs 
          (user_id, order_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, status, error_message) 
          VALUES (?, ?, ?, ?, ?, ?, 'failed', ?)`,
          [
            userId, 
            orderId || null, 
            requestBody?.razorpay_order_id || null,
            requestBody?.razorpay_payment_id || null,
            requestBody?.razorpay_signature || null,
            requestBody?.amount || 0,
            String(error)
          ]
        );
      } catch (logError) {
        console.error("Failed to log payment error:", logError);
      }
    }
    
    return NextResponse.json({ 
      success: false, 
      message: "Server error during payment verification",
      error: String(error)
    }, { status: 500 });
  }
}