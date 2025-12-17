"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import { ArrowRightIcon, ArrowRightOnRectangleIcon, Bars3Icon, XMarkIcon, WalletIcon } from "@heroicons/react/24/outline";
import { useConnectModal } from "@rainbow-me/rainbowkit";
import { useAccount, useDisconnect } from "wagmi";
import { useAuthStore } from "@/store/useAuthStore";
import toast from "react-hot-toast";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Assets", href: "/assets" },
  { name: "Dashboard", href: "/dashboard" },
  { name: "Community", href: "/community" },
  { name: "About", href: "/about" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { openConnectModal } = useConnectModal();
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const fetchUser = useAuthStore((state) => state.fetchUser);

  // Responsive menu state
  const [menuOpen, setMenuOpen] = useState(false);
  // Hydration-safe: only render wallet UI after client mount
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => { fetchUser(); }, [fetchUser]);

  const handleLogout = async () => {
    toast.loading("Logging out...");
    await logout();
    toast.dismiss();
    toast.success("Logged out successfully!");
  };

  const handleDisconnect = () => {
    disconnect();
    toast.success("Wallet disconnected!");
  };

  const formattedAddress = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : "";
  const safelyOpenConnectModal = () => { if (openConnectModal) openConnectModal(); };

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 70, damping: 20 }}
      className="w-full fixed top-0 z-50 bg-black/80 backdrop-blur-xl border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-3">
        {/* Logo */}
        <Link href="/" className="text-2xl font-extrabold tracking-tight text-white">
          DeFi<span className="text-purple-500">AssetsX</span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:block">
          <div className="relative bg-neutral-900/70 border border-white/10 px-4 py-2 rounded-full shadow-lg flex items-center space-x-2 group transition-shadow duration-300 hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="relative px-4 py-1.5 text-sm font-medium text-gray-300 hover:text-white transition-colors"
              >
                {pathname === link.href && (
                  <motion.div
                    layoutId="active-pill"
                    className="absolute inset-0 bg-purple-600/40 rounded-full"
                    style={{ borderRadius: 9999 }}
                    transition={{ type: "spring", stiffness: 100, damping: 15 }}
                  />
                )}
                <span className="relative z-10">{link.name}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Desktop Buttons */}
        <div className="hidden md:flex items-center space-x-4">
          {user ? (
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0px 0px 20px rgba(220,38,38,0.8)" }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-gradient-to-r from-red-600 to-pink-500 hover:from-pink-600 hover:to-red-500 text-white rounded-full shadow-lg outline-none border-none transition-all focus:ring-2 focus:ring-red-300"
            >
              <ArrowRightOnRectangleIcon className="h-4 w-4" />
              Logout
            </motion.button>
          ) : (
            <Link
              href="/signup"
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-gradient-to-r from-lime-500 to-green-500 hover:from-green-500 hover:to-lime-400 text-white rounded-full shadow-lg outline-none border-none transition-all focus:ring-2 focus:ring-green-300"
            >
              <ArrowRightIcon className="h-4 w-4" />
              Signup
            </Link>
          )}

          {!mounted || !isConnected || !address ? (
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0px 0px 20px rgba(168,85,247,0.8)" }}
              whileTap={{ scale: 0.95 }}
              onClick={safelyOpenConnectModal}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white px-4 py-2 rounded-full font-semibold shadow-md text-sm"
            >
              <WalletIcon className="h-4 w-4" />
              Connect Wallet
            </motion.button>
          ) : (
            <div className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white px-4 py-2 rounded-full font-semibold shadow-md text-sm">
              <WalletIcon className="h-4 w-4" />
              {formattedAddress}
              <button
                onClick={handleDisconnect}
                className="ml-2 px-3 py-1 rounded-full bg-red-600 hover:bg-red-700 text-xs font-bold text-white focus:outline-none"
              >
                Disconnect
              </button>
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <div className="md:hidden">
          <button
            className="text-white p-2 rounded-md hover:bg-white/10 transition-colors"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden shadow-2xl rounded-b-lg border-b border-white/20 bg-neutral-900/95 px-6 pt-3 pb-6 flex flex-col gap-4"
          >
            <div className="flex flex-col gap-3 mt-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={[
                    "px-3 py-2 rounded-lg text-base font-medium transition-colors",
                    pathname === link.href
                      ? "bg-purple-600/80 text-white"
                      : "text-gray-200 hover:text-white hover:bg-purple-600/40",
                  ].join(" ")}
                >
                  {link.name}
                </Link>
              ))}
            </div>
            <div className="flex flex-col gap-3 mt-3">
              {user ? (
                <button
                  onClick={() => {
                    handleLogout();
                    setMenuOpen(false);
                  }}
                  className="flex items-center gap-2 px-4 py-2 text-base font-semibold bg-gradient-to-r from-red-600 to-pink-500 text-white rounded-full shadow-md"
                >
                  <ArrowRightOnRectangleIcon className="h-5 w-5" />
                  Logout
                </button>
              ) : (
                <Link
                  href="/signup"
                  className="flex items-center gap-2 px-4 py-2 text-base font-semibold bg-gradient-to-r from-lime-500 to-green-500 text-white rounded-full shadow-md"
                  onClick={() => setMenuOpen(false)}
                >
                  <ArrowRightIcon className="h-5 w-5" />
                  Signup
                </Link>
              )}
              {!mounted || !isConnected || !address ? (
                <button
                  onClick={() => {
                    safelyOpenConnectModal();
                    setMenuOpen(false);
                  }}
                  className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white px-4 py-2 rounded-full font-semibold shadow-md text-base"
                >
                  <WalletIcon className="h-5 w-5" />
                  Connect Wallet
                </button>
              ) : (
                <div className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white px-4 py-2 rounded-full font-semibold shadow-md text-base">
                  <WalletIcon className="h-5 w-5" />
                  {formattedAddress}
                  <button
                    onClick={() => {
                      handleDisconnect();
                      setMenuOpen(false);
                    }}
                    className="ml-2 px-3 py-1 rounded-full bg-red-600 hover:bg-red-700 text-xs font-bold text-white focus:outline-none"
                  >
                    Disconnect
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
