"use client";

import Link from "next/link";
import { FaTwitter, FaLinkedin, FaGithub } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="w-full bg-black text-white py-16 px-8 md:px-20">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand & Short Description */}
        <div className="space-y-4">
          <h1 className="text-2xl font-bold text-purple-500">DeFiStockX</h1>
          <p className="text-white/70 text-sm">
            Democratizing access to high-value assets and NFT investments with Web3 and AI insights.
          </p>
          <div className="flex gap-4 mt-4">
            <Link href="#" className="text-white/70 hover:text-white transition">
              <FaTwitter size={20} />
            </Link>
            <Link href="#" className="text-white/70 hover:text-white transition">
              <FaLinkedin size={20} />
            </Link>
            <Link href="#" className="text-white/70 hover:text-white transition">
              <FaGithub size={20} />
            </Link>
          </div>
        </div>

        {/* Navigation */}
        <div className="space-y-2">
          <h3 className="text-white font-semibold mb-4">Navigation</h3>
          <ul className="space-y-2 text-white/70 text-sm">
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <Link href="/features">Features</Link>
            </li>
            <li>
              <Link href="/dashboard">Dashboard</Link>
            </li>
            <li>
              <Link href="/about">About</Link>
            </li>
          </ul>
        </div>

        {/* Legal */}
        <div className="space-y-2">
          <h3 className="text-white font-semibold mb-4">Legal</h3>
          <ul className="space-y-2 text-white/70 text-sm">
            <li>
              <Link href="/terms">Terms of Service</Link>
            </li>
            <li>
              <Link href="/privacy">Privacy Policy</Link>
            </li>
            <li>
              <Link href="/disclaimer">Disclaimer</Link>
            </li>
          </ul>
        </div>

        {/* Contact / Newsletter */}
        <div className="space-y-2">
          <h3 className="text-white font-semibold mb-4">Stay Updated</h3>
          <p className="text-white/70 text-sm">
            Subscribe to our newsletter for updates on new assets and AI insights.
          </p>
          <form className="flex mt-2 gap-2">
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full px-4 py-2 rounded-md bg-white/10 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-purple-500 text-white font-semibold hover:bg-purple-600 transition"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="mt-12 border-t border-white/10 pt-6 text-center text-white/50 text-sm">
        © {new Date().getFullYear()} DeFiStockX. All rights reserved.
      </div>
    </footer>
  );
}
