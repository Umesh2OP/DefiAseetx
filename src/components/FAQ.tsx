'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaChevronDown } from 'react-icons/fa';

const faqs = [
  {
    question: 'What is AssetsX?',
    answer:
      'AssetsX is a decentralized platform that allows users to invest in tokenized real-world assets like stocks, real estate, and digital collectibles — all through secure blockchain-based fractional ownership.',
  },
  {
    question: 'How does fractional ownership work?',
    answer:
      'Each asset on our platform is divided into digital tokens representing ownership shares. You can buy, sell, or trade these tokens without needing to own the entire asset.',
  },
  {
    question: 'Is blockchain really secure for investments?',
    answer:
      'Yes. All transactions and ownership records are stored on-chain using audited smart contracts, ensuring full transparency and tamper-proof security.',
  },
  {
    question: 'Can I connect my existing wallet?',
    answer:
      'Absolutely. AssetsX supports popular wallets like MetaMask, WalletConnect, and Rainbow, letting you interact directly from your existing crypto wallet.',
  },
  {
    question: 'How do AI insights help in my portfolio?',
    answer:
      'Our AI models analyze market data in real-time, helping you diversify efficiently, manage risk, and identify upcoming trends before they peak.',
  },
  {
    question: 'How can I join early access?',
    answer:
      'You can join our waitlist by signing up on the platform. Early users get exclusive rewards and governance privileges in the ecosystem.',
  },
];

export default function FAQ() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <section className="relative w-full bg-gradient-to-b from-gray-950 via-black to-gray-950 py-24 px-6 md:px-16 text-white overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-900/10 via-blue-800/10 to-transparent blur-3xl"></div>

      <div className="relative z-10 max-w-4xl mx-auto text-center mb-12">
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-5xl font-extrabold mb-4"
        >
          Frequently Asked <span className="text-purple-500">Questions</span>
        </motion.h2>
        <p className="text-gray-400 text-lg">
          Have questions about investing, blockchain, or how AssetsX works? We’ve got you covered.
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-6 relative z-10">
        {faqs.map((faq, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden shadow-lg"
          >
            <button
              className="w-full flex justify-between items-center p-6 text-left text-lg font-semibold focus:outline-none"
              onClick={() => toggleFAQ(index)}
            >
              <span>{faq.question}</span>
              <motion.span
                animate={{ rotate: activeIndex === index ? 180 : 0 }}
                transition={{ duration: 0.3 }}
              >
                <FaChevronDown className="text-purple-400" />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {activeIndex === index && (
                <motion.div
                  key="content"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="px-6 pb-6 text-gray-300 text-base leading-relaxed"
                >
                  {faq.answer}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
