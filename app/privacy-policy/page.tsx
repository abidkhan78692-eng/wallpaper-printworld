"use client";

import React from "react";
import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <main className="max-w-4xl mx-auto p-6 md:p-12">
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-extrabold">Privacy Policy</h1>
        <p className="mt-2 text-sm text-gray-600">
          Last updated: <strong>{new Date().toLocaleDateString()}</strong>
        </p>
      </header>

      <section className="mb-8">
        <p className="text-gray-700">
          Print World (&quot;Company&quot;, &quot;we&quot;, &quot;our&quot;, &quot;us&quot;) operates printworldshop.com (&quot;Website&quot;).
          This Privacy Policy explains how we collect, use, store, and protect your personal data.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">1. Information We Collect</h2>
        <ul className="mt-2 list-disc list-inside text-gray-700 space-y-1">
          <li><strong>Personal Information:</strong> Name, address, email, phone number, payment info.</li>
          <li><strong>Order Information:</strong> Product details, customization files, invoices.</li>
          <li><strong>Technical Data:</strong> IP address, device info, analytics, cookies.</li>
          <li><strong>Communication Data:</strong> Chats, support messages, emails.</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">2. How We Use Your Information</h2>
        <ul className="mt-2 list-disc list-inside text-gray-700 space-y-1">
          <li>To process and deliver orders</li>
          <li>To provide customer support</li>
          <li>To improve website performance and user experience</li>
          <li>To prevent fraud and unauthorized access</li>
          <li>To send marketing communication (only with your consent)</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">3. Sharing Your Information</h2>
        <p className="mt-2 text-gray-700">
          We may share your information with trusted service partners such as:
        </p>
        <ul className="list-disc list-inside text-gray-700 space-y-1 mt-2">
          <li>Delivery partners</li>
          <li>Payment gateways</li>
          <li>Printing vendors</li>
          <li>IT service providers</li>
        </ul>
        <p className="mt-2 text-gray-700 font-medium">We never sell your data.</p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">4. Cookies</h2>
        <p className="mt-2 text-gray-700">
          We use cookies to improve login experience, track analytics, and personalize website content.
          You can manage cookies from your browser settings.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">5. Data Protection</h2>
        <p className="mt-2 text-gray-700">
          We use SSL encryption, secure servers, and restricted access techniques to protect your data.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold">6. Your Rights</h2>
        <p className="mt-2 text-gray-700">You may request:</p>
        <ul className="mt-2 list-disc list-inside text-gray-700 space-y-1">
          <li>Access to your data</li>
          <li>Corrections to inaccurate information</li>
          <li>Deletion of your data</li>
          <li>Marketing opt-out</li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-semibold">7. Contact Us</h2>
        <p className="mt-2 text-gray-700">
          For privacy-related queries, contact us at: <br />
          <a href="mailto:support@printworldshop.com" className="text-blue-600">support@printworldshop.com</a>
        </p>
      </section>

      <footer className="border-t pt-6 text-sm text-gray-600">
        <p>
          This Privacy Policy is part of our{' '}
          <Link href="/terms" className="text-blue-600">Terms &amp; Conditions</Link> and{' '}
          <Link href="/shipping-policy" className="text-blue-600">Shipping Policy</Link>.
        </p>
        <p className="mt-2">Governing law: Nagpur, Maharashtra, India.</p>
      </footer>
    </main>
  );
}
