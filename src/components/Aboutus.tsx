"use client";

import { motion } from "framer-motion";

export default function AboutUs() {
  return (
    <section
      id="about"
      className="relative w-full min-h-[80vh] flex items-center justify-center text-center overflow-hidden bg-black"
    >
      {/* Background Video */}
      <video
        src="/aboutus-video.mp4" // <- place your video inside public/ folder
        autoPlay
        loop
        
        playsInline
        className="absolute top-0 left-0 w-full h-full object-cover z-0"
      />

      {/* Overlay for better readability */}
      <div className="absolute top-0 left-0 w-full h-full bg-black/60 z-10"></div>

      {/* About Us Content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        viewport={{ once: true }}
        className="relative z-20 max-w-4xl px-6"
      >
        <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
          About <span className="text-purple-500">AssetsX</span>
        </h2>
        <p className="text-lg md:text-xl text-white/80 leading-relaxed mb-8">
          AssetsX is a decentralized Web3 investment platform that democratizes
          access to high-value assets. From NFTs and Metaverse Land to Green
          Energy Credits, we enable fractional ownership through blockchain
          smart contracts. Our mission is to empower everyone to invest, trade,
          and grow wealth transparently with AI-powered insights and a seamless
          user experience.
        </p>
        <p className="text-md md:text-lg text-white/70 leading-relaxed">
          By combining blockchain security, fractional investing, and
          community-driven collaboration, we are shaping the future of
          decentralized finance — making it more inclusive, transparent, and
          intelligent for all.
        </p>
      </motion.div>
    </section>
  );
}
