"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function Hero() {
  return (
    <section className="relative w-full h-screen flex items-center justify-center text-center overflow-hidden">
      {/* Background Video */}
      <video
        poster="/hero-poster.jpg"
        src="/hero-video.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="absolute top-0 left-0 w-full h-full object-cover z-0"
      />

      {/* Overlay */}
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-black/60 via-black/30 to-black/60 z-10"></div>

      {/* Hero Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-20 px-6 max-w-4xl"
      >
        <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 [text-shadow:0_3px_15px_rgba(0,0,0,0.5)]">
          Own <span className="text-purple-500">Fractions</span> of the Future
        </h1>
        <p className="text-white/80 text-lg md:text-xl mb-8 max-w-2xl mx-auto [text-shadow:0_2px_10px_rgba(0,0,0,0.5)]">
          Invest in NFTs, Metaverse Land, and Green Assets — with AI-powered
          insights to guide your decisions. Future-ready. Accessible. Decentralized.
        </p>

        <div className="flex justify-center gap-4 flex-wrap">
          <motion.div
            whileHover={{
              scale: 1.05,
              boxShadow: "0px 0px 25px rgba(168, 85, 247, 0.6)",
            }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
          >
            <Link
              href="/assets"
              className="block bg-purple-600 text-white px-8 py-3 rounded-full font-semibold shadow-lg"
            >
              Explore Assets
            </Link>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
          >
            <Link
              href="#community"
              className="block border-2 border-white/50 text-white px-8 py-3 rounded-full font-semibold hover:bg-white/10 hover:border-white/80 transition-colors"
            >
              Join Community
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
