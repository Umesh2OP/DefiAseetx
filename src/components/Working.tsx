"use client";

import { motion, useInView, AnimatePresence } from "framer-motion";
import { useRef, useEffect, useLayoutEffect, useState } from "react";
import { FaWallet, FaSearchDollar, FaChartLine, FaCheckCircle } from "react-icons/fa";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React from "react";

gsap.registerPlugin(ScrollTrigger); // Register the plugin

const steps = [
  // ... (Your steps data remains exactly the same)
  {
    title: "1. Connect Your Wallet",
    description: "Easily connect using MetaMask, Rainbow, or WalletConnect to get started securely.",
    icon: <FaWallet className="text-purple-500" />,
    color: "purple",
  },
  {
    title: "2. Explore Tokenized Assets",
    description: "Browse fractional stocks, NFTs, metaverse land, and other tokenized investment opportunities.",
    icon: <FaSearchDollar className="text-blue-400" />,
    color: "blue",
  },
  {
    title: "3. Invest Fractionally",
    description: "Buy fractions of high-value assets using blockchain-based smart contracts with full transparency.",
    icon: <FaChartLine className="text-green-400" />,
    color: "green",
  },
  {
    title: "4. Track & Earn",
    description: "Monitor your portfolio in real-time with AI-powered insights and enjoy secure ownership.",
    icon: <FaCheckCircle className="text-yellow-400" />,
    color: "yellow",
  },
];

export default function HowItWorks() {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const activeStep = steps[activeStepIndex];

  const sectionRef = useRef(null); // Ref for the main section
  const textRefs = useRef<(HTMLDivElement | null)[]>([]); // Ref for all text blocks

  // GSAP animations setup
  useLayoutEffect(() => {
    // GSAP Context for safe cleanup in React
    let ctx = gsap.context(() => {
      textRefs.current.forEach((ref, index) => {
        if (!ref) return;

        // Create a ScrollTrigger for each text block
        ScrollTrigger.create({
          trigger: ref,
          start: "top center", // When the top of the ref hits the center of the viewport
          end: "bottom center", // When the bottom of the ref hits the center of the viewport
          animation: gsap.to(ref.querySelector(".progress-bar-fill"), {
            scaleX: 1, // Animate the scaleX of the progress bar
            ease: "none",
          }),
          scrub: true, // This links the animation progress directly to the scroll position
        });
      });
    }, sectionRef); // Scope the context to our main section

    return () => ctx.revert(); // Cleanup on component unmount
  }, []);


  return (
    <section ref={sectionRef} className="w-full bg-black text-white py-20 px-8 md:px-20">
      <div className="text-center mb-20">
        <h2 className="text-4xl md:text-5xl font-extrabold">
          How <span className="text-purple-500">AssetsX</span> Works
        </h2>
      </div>

      <div className="relative flex flex-col md:flex-row gap-8 md:gap-20">
        {/* Left Column: Scrolling Text Content */}
        <div className="md:w-1/2">
          <div className="h-48 md:h-64" />
          <ul>
            {steps.map((step, index) => (
              <li key={step.title}>
                <StepTextBlock
                  // Assign a ref from our array to each text block
                  ref={(el) => (textRefs.current[index] = el)}
                  title={step.title}
                  onInView={() => setActiveStepIndex(index)}
                  isActive={index === activeStepIndex}
                />
              </li>
            ))}
          </ul>
          <div className="h-48 md:h-64" />
        </div>

        {/* Right Column: Sticky Visual Card Container */}
        <div className="hidden md:flex md:w-1/2 h-screen sticky top-0 items-center justify-center">
          <div className="relative w-[24rem] h-[24rem] aspect-square">
            <AnimatePresence mode="wait">
              <StepVisualCard
                key={activeStep.title}
                icon={activeStep.icon}
                title={activeStep.title}
                description={activeStep.description}
                color={activeStep.color}
              />
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}


// --- The StepTextBlock now includes the progress bar element ---
const StepTextBlock = React.forwardRef<HTMLDivElement, { title: string; onInView: () => void; isActive: boolean }>(
  ({ title, onInView, isActive }, ref) => {
    // `useInView` is still used to trigger the card switch
    const internalRef = useRef<HTMLDivElement>(null);
    const isInView = useInView(internalRef, { margin: "-50% 0px -50% 0px" });

    useEffect(() => {
        if (isInView) onInView();
    }, [isInView, onInView]);

    return (
        <div ref={(el) => {
            if (ref) {
                if (typeof ref === 'function') ref(el);
                else ref.current = el;
            }
            (internalRef.current as HTMLDivElement | null) = el;
        }}
        className="flex flex-col justify-center min-h-[50vh] md:min-h-[70vh]"
        >
        <motion.h3
            animate={{ opacity: isActive ? 1 : 0.3, y: isActive ? 0 : 20 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="text-4xl font-bold"
        >
            {title}
        </motion.h3>
        {/* The new Progress Bar */}
        <div className="w-full h-1 bg-gray-700 rounded-full mt-6">
            <div className="h-full bg-purple-500 rounded-full progress-bar-fill" style={{ transform: 'scaleX(0)', transformOrigin: 'left' }} />
        </div>
        </div>
    );
});
StepTextBlock.displayName = 'StepTextBlock'; // for better debugging

// --- StepVisualCard remains the same ---
function StepVisualCard({ icon, title, description, color }: any) {
    // ... (This component is unchanged from the previous version)
    const colorClasses: { [key: string]: string } = {
        purple: "shadow-purple-500/30",
        blue: "shadow-blue-400/30",
        green: "shadow-green-400/30",
        yellow: "shadow-yellow-400/30",
      };
      
      return (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.9 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute inset-0 flex flex-col items-center justify-center text-center bg-gray-900/60 backdrop-blur-xl p-8 rounded-2xl shadow-2xl ${colorClasses[color]}`}
        >
          <div className="text-7xl mb-6">{icon}</div>
          <h3 className="text-2xl font-bold">{title}</h3>
          <p className="mt-4 text-white/70">{description}</p>
        </motion.div>
      );
}