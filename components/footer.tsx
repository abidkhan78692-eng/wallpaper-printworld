"use client";

import Link from "next/link";

import {
  FiInstagram,
  FiFacebook,
  FiYoutube,
  FiTwitter,
  FiMail,
  FiPhone,
  FiMapPin,
} from "react-icons/fi";

export default function Footer() {
  return (
    <footer className="bg-black text-gray-300 pt-12 pb-6 mt-10 border-t border-gray-700">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">

        {/* Logo + About */}
        <div>
          

          <p className="text-gray-400">
            Unique personalised gifts, custom products & fast delivery across India.
            Crafted with love ❤️
          </p>

          {/* Social Icons */}
          <div className="flex gap-4 mt-5">
            <a href="https://www.instagram.com/printworldofficial?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==" target="_blank" rel="noopener noreferrer">
              <FiInstagram className="text-2xl hover:text-pink-500 transition" />
            </a>
            <a href="https://www.facebook.com/share/1A9Ejzwfpv/" target="_blank" rel="noopener noreferrer">
              <FiFacebook className="text-2xl hover:text-blue-500 transition" />
            </a>
            <a href="https://www.youtube.com/@printworldofficial" target="_blank" rel="noopener noreferrer">
              <FiYoutube className="text-2xl hover:text-red-500 transition" />
            </a>
            
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Quick Links</h3>
          <ul className="space-y-2">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li><Link href="/" className="hover:text-white">Products</Link></li>
            <li><Link href="/wishlist" className="hover:text-white">Wishlist</Link></li>
            <li><Link href="/cart" className="hover:text-white">Cart</Link></li>
          </ul>
        </div>

        {/* Policies */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Our Policies</h3>
          <ul className="space-y-2">
            <li><Link href="/shipping-policy" className="hover:text-white">Shipping Policy</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/refund-return-policy" className="hover:text-white">Refund & Returns</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms & Conditions</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Contact Us</h3>
          <ul className="space-y-3 text-gray-400">
            <li className="flex items-start gap-2">
              <FiMapPin className="text-xl mt-1" />
              Nagpur, Maharashtra, India
            </li>
            <li className="flex items-center gap-2">
              <FiPhone className="text-lg" />
              +91 73786 33632
            </li>
            <li className="flex items-center gap-2">
              <FiMail className="text-lg" />
              support@printworld.com
            </li>
          </ul>
        </div>

      </div>

      <div className="mt-10 border-t border-gray-700 pt-4 text-center text-gray-500 text-sm">
        © {new Date().getFullYear()} Print World — All Rights Reserved.
      </div>
    </footer>
  );
}
