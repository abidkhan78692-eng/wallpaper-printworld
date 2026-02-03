"use client";

import React from "react";
import Link from "next/link";

export default function TermsConditionsPage() {
  return (
    <main className="max-w-4xl mx-auto p-6 md:p-12">
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-extrabold">Terms &amp; Conditions</h1>
        <p className="mt-2 text-sm text-gray-600">
          Last updated: <strong>{new Date().toLocaleDateString()}</strong>
        </p>
      </header>

      <section className="mb-8 text-gray-700">
        <h2 className="text-xl font-semibold">1. Use of Website</h2>
        <p className="mt-2">
          By accessing and using printworldshop.com (&quot;Website&quot;), you agree not to misuse the
          site, engage in fraudulent activities, or infringe on copyrights or
          intellectual property.
        </p>
      </section>

      <section className="mb-8 text-gray-700">
        <h2 className="text-xl font-semibold">2. Product Information</h2>
        <p className="mt-2">
          All product images are for representation purposes only. Actual colors may
          slightly vary due to lighting and screen settings.
        </p>
      </section>

      <section className="mb-8 text-gray-700">
        <h2 className="text-xl font-semibold">3. Order Acceptance</h2>
        <p className="mt-2">
          We reserve the right to refuse or cancel any order at any time due to
          inventory issues, technical errors, fraudulent activity, or other reasons.
        </p>
      </section>

      <section className="mb-8 text-gray-700">
        <h2 className="text-xl font-semibold">4. Payment</h2>
        <p className="mt-2">
          All prices are subject to change without prior notice. We accept only
          online payments. Your order will be processed only after successful
          payment confirmation.
        </p>
      </section>

      <section className="mb-8 text-gray-700">
        <h2 className="text-xl font-semibold">5. Intellectual Property</h2>
        <p className="mt-2">
          All content, text, graphics, logos, and designs displayed on the Website
          are the property of Print World. Unauthorized use is strictly prohibited.
        </p>
      </section>

      <section className="mb-8 text-gray-700">
        <h2 className="text-xl font-semibold">6. Liability</h2>
        <p className="mt-2">
          We are not responsible for delays caused by courier partners,
          customer-provided incorrect information, or external circumstances
          beyond our control.
        </p>
      </section>

      <section className="mb-8 text-gray-700">
        <h2 className="text-xl font-semibold">7. Governing Law</h2>
        <p className="mt-2">
          All disputes shall fall under the jurisdiction of Nagpur, Maharashtra,
          India.
        </p>
      </section>

      <section className="mb-10 text-gray-700">
        <h2 className="text-xl font-semibold">8. Contact Us</h2>
        <p className="mt-2">
          For questions regarding these Terms &amp; Conditions, contact us at:&nbsp;
          <a
            href="mailto:support@printworldshop.com"
            className="text-blue-600"
          >
            support@printworldshop.com
          </a>
          .
        </p>
      </section>

      <footer className="border-t pt-6 text-sm text-gray-600">
        <p>
          These Terms &amp; Conditions are associated with our{" "}
          <Link href="/privacy-policy" className="text-blue-600">
            Privacy Policy
          </Link>
          ,{" "}
          <Link href="/refund-return-policy" className="text-blue-600">
            Refund &amp; Return Policy
          </Link>
          , and{" "}
          <Link href="/shipping-policy" className="text-blue-600">
            Shipping Policy
          </Link>
          .
        </p>
      </footer>
    </main>
  );
}
