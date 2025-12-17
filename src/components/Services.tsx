'use client';

import { motion, useScroll, useTransform, useMotionValue } from 'framer-motion';
import { useRef, useEffect } from 'react';
import React from 'react';
import Lottie from "lottie-react";
import investingAnimation from '../animations/investment-chart.json';
import ailogo from '../animations/Ai Logo.json'
import crypto from '../animations/Blockchain  Crypto.json'
import defi from '../animations/DeFi.json'
import wallet from '../animations/Wallet Lottie JSON animation.json'
import dashboard from '../animations/Data Dashboard Lottie Animation.json'
// --- SUB-COMPONENTS ---

// 1. Particle Canvas Component (with bug fix)
const ParticleCanvas = () => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctxRef.current = ctx;
        let animationFrameId: number;

        const resizeCanvas = () => {
            if (!canvasRef.current) return;
            canvasRef.current.width = window.innerWidth;
            canvasRef.current.height = window.innerHeight * 7;
        };

        class Particle {
            x: number; y: number; radius: number; speed: number; opacity: number;
            constructor() {
                if (!canvasRef.current) throw new Error('Canvas is null');
                this.x = Math.random() * canvasRef.current.width;
                this.y = canvasRef.current.height + Math.random() * 100;
                this.radius = Math.random() * 1.5 + 0.5;
                this.speed = Math.random() * 1.5 + 0.5;
                this.opacity = 1;
            }
            draw() {
                if (!ctxRef.current) return;
                ctxRef.current.beginPath();
                ctxRef.current.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctxRef.current.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
                ctxRef.current.fill();
            }
            update() {
                if (!canvasRef.current) return;
                this.y -= this.speed;
                if (this.y < 0) {
                    this.y = canvasRef.current.height;
                    this.x = Math.random() * canvasRef.current.width;
                }
                this.opacity = Math.max(0, this.opacity - 0.005);
            }
        }

        let particles: Particle[] = [];

        const createParticles = () => {
            const particleCount = 2;
            if (particles.length < 150) {
                for (let i = 0; i < particleCount; i++) {
                    particles.push(new Particle());
                }
            }
        };

        const animate = () => {
            if (!ctxRef.current || !canvasRef.current) return;
            ctxRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
            
            // ✅ 2. FIX: Safely removing particles to prevent bugs
            particles = particles.filter(p => p.opacity > 0);
            particles.forEach(p => {
                p.update();
                p.draw();
            });

            createParticles();
            animationFrameId = requestAnimationFrame(animate);
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        animate();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    // Placed particles in the background
    return <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full z-[5]" />;
};

// 2. Service Card Component (Corrected)
const ServiceCard = ({ service }: { service: any }) => {
    const cardRef = useRef<HTMLDivElement | null>(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const rotateX = useTransform(y, [-100, 100], [10, -10]);
    const rotateY = useTransform(x, [-100, 100], [-10, 10]);

    const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
        const rect = cardRef.current?.getBoundingClientRect();
        if (!rect) return;
        const { width, height, left, top } = rect;
        const mouseX = event.clientX - left;
        const mouseY = event.clientY - top;
        const xPct = (mouseX / width) - 0.5;
        const yPct = (mouseY / height) - 0.5;
        x.set(xPct * 100);
        y.set(yPct * 100);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            initial={{ opacity: 0, scale: 0.8, y: 100 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            viewport={{ once: true, amount: 0.6 }}
            className={`w-[85%] md:w-[60%] bg-gradient-to-br ${service.color} backdrop-blur-xl border border-white/10 rounded-3xl p-10 md:p-16 text-center shadow-[0_0_40px_rgba(255,255,255,0.1)] relative overflow-hidden`}
        >
            <div style={{ transform: "translateZ(60px)" }}>
                <motion.div className="absolute inset-0 bg-gradient-to-t from-transparent to-white/5 opacity-20" whileHover={{ opacity: 0.3 }}/>
                <motion.div className="flex justify-center mb-6" initial={{ scale: 0, opacity: 0 }} whileInView={{ scale: [0, 1.2, 1], opacity: 1 }} transition={{ duration: 0.8, delay: 0.4, ease: "backOut" }} >
                    {service.icon}
                </motion.div>
                <motion.h3 className="text-3xl md:text-4xl font-semibold mb-4 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent" initial={{ y: 40, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} transition={{ duration: 1, delay: 0.2 }} >
                    {service.title}
                </motion.h3>

                {/* ✅ 3. CORRECTED: Checks for service.animationData and uses the animationData prop */}
                {service.animationData && (
                    <motion.div
                        className="my-8 h-48 md:h-64 flex justify-center items-center"
                        initial={{ opacity: 0, scale: 0.5 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                    >
                        <Lottie
                            animationData={service.animationData}
                            loop={true}
                            className="w-full h-full"
                        />
                    </motion.div>
                )}
                
                <motion.p className="text-white/70 text-lg leading-relaxed max-w-xl mx-auto" initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.3 }} >
                    {service.description}
                </motion.p>
            </div>
        </motion.div>
    );
};

// --- MAIN COMPONENT ---

const icons = {
    coin: ( <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-yellow-400" viewBox="0 0 20 20" fill="currentColor"><path d="M10 1a9 9 0 100 18 9 9 0 000-18z" /></svg> ),
    robot: ( <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-blue-400" viewBox="0 0 20 20" fill="currentColor"><path d="M4 3h12v14H4z" /></svg> ),
    shield: ( <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-400" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2L3 5v5c0 5 3.5 8 7 9 3.5-1 7-4 7-9V5l-7-3z" /></svg> ),
    globe: ( <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-purple-500" viewBox="0 0 20 20" fill="currentColor"><circle cx="10" cy="10" r="8" /></svg> ),
    wallet: ( <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-pink-400" viewBox="0 0 20 20" fill="currentColor"><path d="M2 6h16v8H2z" /></svg> ),
    chart: ( <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-cyan-400" viewBox="0 0 20 20" fill="currentColor"><path d="M3 3h14v2H3zM5 7h2v10H5zM9 7h2v10H9zM13 7h2v10h-2z" /></svg> ),
};

// ✅ 4. CORRECTED: Uses the correct variable from the import
const services = [
  { 
    title: 'Fractional Investing', 
    description: 'Invest in tokenized assets — stocks, NFTs, or virtual real estate — through blockchain-backed fractional ownership.', 
    icon: icons.coin, 
    color: 'from-yellow-500/30 to-amber-600/10',
    animationData: investingAnimation 
  },
  { 
    title: 'AI-Powered Portfolio', 
    description: 'Harness AI-driven analytics to diversify intelligently and forecast market trends in real-time.', 
    icon: icons.robot, 
    color: 'from-blue-600/30 to-cyan-500/10' ,
    animationData:ailogo 
    
  },
  { 
    title: 'Blockchain Security', 
    description: 'Enjoy transparent, auditable smart contracts ensuring complete ownership integrity.', 
    icon: icons.shield, 
    color: 'from-green-600/30 to-emerald-500/10' ,
    animationData:crypto
  },
  { 
    title: 'DeFi Integration', 
    description: 'Connect seamlessly with DeFi protocols for lending, staking, and borrowing assets securely.', 
    icon: icons.globe, 
    color: 'from-purple-600/30 to-pink-600/10' ,
    animationData:defi
  },
  { 
    title: 'Instant Wallet Access', 
    description: 'Link MetaMask or WalletConnect and access your holdings instantly across networks.', 
    icon: icons.wallet, 
    color: 'from-pink-500/30 to-rose-400/10' ,
    animationData:wallet
  },
  { 
    title: 'Analytics Dashboard', 
    description: 'Visualize portfolio performance, market trends, and growth in a unified analytics dashboard.', 
    icon: icons.chart, 
    color: 'from-cyan-500/30 to-blue-500/10' ,
    animationData:dashboard
  },
];

export default function CinematicServices() {
    const ref = useRef<HTMLDivElement | null>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
    const progressHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
    const backgroundShift = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
    const firelineHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
    const firelineOpacity = useTransform(scrollYProgress, [0, 0.1, 0.9, 1], [0, 0.3, 1, 1]);

    return (
        <section ref={ref} className="relative min-h-[700vh] bg-black text-white overflow-hidden">
            <ParticleCanvas />
            <motion.div className="absolute inset-0 bg-gradient-to-t from-purple-900/20 via-transparent to-blue-900/20 blur-3xl z-0" style={{ y: backgroundShift }} />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-full w-1.5 flex justify-center z-10">
                <motion.div className="w-full bg-gradient-to-b from-purple-500 via-blue-400 to-cyan-300 rounded-full" style={{ height: firelineHeight, opacity: firelineOpacity, boxShadow: "0 0 10px 2px #8b5cf6, 0 0 20px 5px #38bdf8, 0 0 35px 10px #0e7490" }} />
            </div>
            <div className="fixed left-10 top-1/4 h-2/3 w-1 bg-white/10 rounded-full hidden md:block z-30">
                <motion.div style={{ height: progressHeight }} className="w-full bg-gradient-to-b from-purple-500 to-blue-500 rounded-full" />
            </div>
            <div className="sticky top-0 flex flex-col items-center text-center pt-24 pb-16 z-30">
                <motion.h2 className="text-5xl font-extrabold bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} >
                    Our Services
                </motion.h2>
                <p className="text-white/70 mt-3 max-w-xl">
                    Discover the powerful technologies redefining digital ownership.
                </p>
            </div>
            <div className="relative flex flex-col items-center space-y-[80vh] pb-40 z-20" style={{ perspective: "1000px" }}>
                {/* ✅ 5. BEST PRACTICE: Using service.title as the key */}
                {services.map((service) => (
                    <ServiceCard service={service} key={service.title} />
                ))}
            </div>
        </section>
    );
}