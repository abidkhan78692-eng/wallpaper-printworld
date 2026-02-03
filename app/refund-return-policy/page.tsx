"use client";

import React from "react";
import Link from "next/link";

export default function RefundReturnPolicyPage() {
  return (
    <main className="max-w-4xl mx-auto p-6 md:p-12">
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-extrabold">Refund & Return Policy</h1>
        <p className="mt-2 text-sm text-gray-600">
          Last updated: <strong>{new Date().toLocaleDateString()}</strong>
        </p>
      </header>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">1. Eligibility for Returns</h2>
        <p className="mt-2 text-gray-700">Returns are accepted only if:</p>
        <ul className="mt-2 list-disc list-inside text-gray-700 space-y-1">
          <li>Product is damaged</li>
          <li>Wrong item delivered</li>
          <li>Printing mistake from our side</li>
        </ul>
        <p className="mt-3 text-gray-700 font-medium">Returns are <strong>not</strong> accepted for:</p>
        <ul className="mt-2 list-disc list-inside text-gray-700 space-y-1">
          <li>Change of mind after purchase</li>
          <li>Customer-uploaded wrong artwork or incorrect details</li>
          <li>Minor color differences due to screen variations</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">2. Reporting an Issue</h2>
        <p className="mt-2 text-gray-700">
          Any issue must be reported within <strong>48 hours</strong> of receiving the product.
          The report must include:
        </p>
        <ul className="mt-2 list-disc list-inside text-gray-700 space-y-1">
          <li>Order ID</li>
          <li>Clear photos of the damaged or incorrect product</li>
          <li>Unboxing video (required for damaged parcels)</li>
        </ul>
        <p className="mt-2 text-gray-700">
          Send your report to{' '}
          <a href="mailto:support@printworldshop.com" className="text-blue-600">support@printworldshop.com</a>.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">3. Refund or Replacement</h2>
        <p className="mt-2 text-gray-700">
          Replacements are preferred whenever possible. Refunds are only issued if a replacement cannot be provided or the issue cannot be resolved.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">4. Non-Returnable Items</h2>
        <ul className="mt-2 list-disc list-inside text-gray-700 space-y-1">
          <li>Customized products</li>
          <li>Bulk orders</li>
          <li>Discounted or sale products</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">5. Wrong Address Provided</h2>
        <p className="mt-2 text-gray-700">
          If a wrong or incomplete address was provided by the customer, no refund will be given. Reshipping charges will apply for returned parcels.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">6. Cancellation Policy</h2>
        <p className="mt-2 text-gray-700">
          Orders cannot be cancelled once they enter the processing or printing stage.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-semibold">7. Contact Us</h2>
        <p className="mt-2 text-gray-700">
          For refund or return-related support, contact us at:{' '}
          <a href="mailto:support@printworldshop.com" className="text-blue-600">support@printworldshop.com</a>
        </p>
      </section>

      <footer className="border-t pt-6 text-sm text-gray-600">
        <p>
          This policy is part of our{' '}
          <Link href="/terms" className="text-blue-600">Terms & Conditions</Link> and{' '}
          <Link href="/privacy-policy" className="text-blue-600">Privacy Policy</Link>.
        </p>
        <p className="mt-2">Governing law: Nagpur, Maharashtra, India.</p>
      </footer>
    </main>
  );
}
