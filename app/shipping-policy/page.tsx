"use client";

import React from "react";
import Link from "next/link";

export default function ShippingPolicyPage() {
  return (
    <main className="max-w-4xl mx-auto p-6 md:p-12">
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-extrabold">Shipping Policy</h1>
        <p className="mt-2 text-sm text-gray-600">
          Last updated: <strong>{new Date().toLocaleDateString()}</strong>
        </p>
      </header>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">Shipping Partners</h2>
        <p className="mt-2 text-gray-700">
          We use trusted courier partners to deliver your orders: <strong>Delhivery</strong>,{" "}
          <strong>DTDC</strong>, <strong>Bluedart</strong>, and <strong>India Post</strong>.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">Dispatch Time</h2>
        <ul className="mt-2 list-disc list-inside text-gray-700 space-y-1">
          <li><strong>Standard products:</strong> Dispatched within 1–2 business days.</li>
          <li><strong>Custom products:</strong> Dispatched within 2–4 business days.</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">Estimated Delivery Times</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="p-3 text-sm font-medium border">Region</th>
                <th className="p-3 text-sm font-medium border">Estimated delivery</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-3 border">Metro areas</td>
                <td className="p-3 border">3–6 business days</td>
              </tr>
              <tr className="bg-gray-50">
                <td className="p-3 border">Tier 2 / Tier 3</td>
                <td className="p-3 border">4–8 business days</td>
              </tr>
              <tr>
                <td className="p-3 border">Rural / Villages</td>
                <td className="p-3 border">6–12 business days</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-gray-600">
          Delivery timelines are estimates and may vary due to courier delays, public holidays, or other factors beyond our control.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">Damaged Parcels &amp; Unboxing</h2>
        <p className="mt-2 text-gray-700">
          If your parcel arrives damaged, please record an unboxing video at the time of delivery and report the issue within <strong>48 hours</strong> of receiving the package. Your report should include:
        </p>
        <ul className="mt-2 list-disc list-inside text-gray-700 space-y-1">
          <li>Order ID</li>
          <li>Clear photos of the damaged item(s)</li>
          <li>Unboxing video showing the packaging and damage</li>
        </ul>
        <p className="mt-2 text-gray-700">
          Send your report to <a href="mailto:support@printworldshop.com" className="text-blue-600">support@printworldshop.com</a>.
          We will investigate and arrange a replacement or refund according to our{" "}
          <Link href="/refund-return-policy" className="text-blue-600">Refund &amp; Return Policy</Link>.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">Incorrect Address &amp; Reshipping</h2>
        <p className="mt-2 text-gray-700">
          Please provide the correct shipping address at checkout. If the order is returned to us because of an incorrect address provided by the customer, we do not offer a refund. Reshipping charges will apply.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">Tracking &amp; Updates</h2>
        <p className="mt-2 text-gray-700">
          Once your order is dispatched you will receive a tracking number via email or SMS. Use that number on the courier partner&apos;s website to track the delivery. If you need assistance, contact our support team at{" "}
          <a href="mailto:support@printworldshop.com" className="text-blue-600">support@printworldshop.com</a>.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">International Shipping</h2>
        <p className="mt-2 text-gray-700">
          At present, we ship within India only. For international orders, please contact our support team to check availability and shipping costs.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">Exceptions &amp; Delays</h2>
        <p className="mt-2 text-gray-700">
          We are not responsible for delays caused by natural disasters, strikes, customs clearance, or other circumstances beyond our control.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-semibold">Need Help?</h2>
        <p className="mt-2 text-gray-700">
          If you have any questions about shipping, delivery times, or a specific order, please reach out to our support team at{" "}
          <a href="mailto:support@printworldshop.com" className="text-blue-600">support@printworldshop.com</a>.
        </p>
      </section>

      <footer className="border-t pt-6 text-sm text-gray-600">
        <p>
          These policies are part of our{" "}
          <Link href="/terms" className="text-blue-600">Terms &amp; Conditions</Link> and{" "}
          <Link href="/privacy-policy" className="text-blue-600">Privacy Policy</Link>.
        </p>
        <p className="mt-2">Governing law: Nagpur, Maharashtra, India.</p>
      </footer>
    </main>
  );
}
