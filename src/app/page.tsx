"use client";

import { motion } from "framer-motion";
import { Scene } from "@/components/3d/Scene";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Network, Search, Zap, CheckCircle2, Bot, UploadCloud } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/ui/Navbar";

export default function Home() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return (
    <>
      <Navbar />
      <main className="relative min-h-screen bg-black overflow-hidden selection:bg-cyan-500/30">
        {/* 3D Background Layer */}
      <div className="absolute inset-0 z-0">
        <Scene />
      </div>

      {/* Hero Content Overlay */}
      <div className="relative z-10">
        <section className="relative min-h-screen flex items-center justify-center px-6 pt-20">
          <div className="max-w-4xl mx-auto text-center pointer-events-none">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 bg-clip-text text-transparent bg-gradient-to-br from-white via-zinc-200 to-zinc-600 drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]">
                Turn Research Chaos <br />
                Into <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500 drop-shadow-[0_0_30px_rgba(6,182,212,0.6)]">Intelligent Insights</span>
              </h1>
              <p className="text-lg md:text-xl text-zinc-400 mb-10 max-w-2xl mx-auto font-mono">
                The AI-powered intelligence platform that connects papers, automatically extracts hypotheses, and uncovers hidden relationships in a 3D knowledge galaxy.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pointer-events-auto">
                <Link href="/dashboard">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto font-bold font-mono">
                    Start Researching Free
                  </Button>
                </Link>
                <Link href="#demo">
                  <Button variant="glass" size="lg" className="w-full sm:w-auto font-mono">
                    View Live Demo
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Floating UI Elements indicating activity */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1, duration: 1 }}
            className="absolute left-10 bottom-20 hidden lg:block pointer-events-none"
          >
            <Card className="p-4 w-64 bg-slate-950/60 !border-cyan-500/20 shadow-[0_0_30px_rgba(6,182,212,0.1)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center border border-cyan-500/30">
                  <Network className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <div className="text-xs text-cyan-400 font-mono font-bold">NODE CONNECTED</div>
                  <div className="text-sm font-medium">CRISPR Toxicity</div>
                </div>
              </div>
            </Card>
          </motion.div>
        </section>

        {/* Features Section */}
        <section id="features" className="relative py-32 bg-black/80 backdrop-blur-xl border-t border-white/5">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-20 md:mb-32">
              <h2 className="text-3xl md:text-5xl font-bold mb-4">Enterprise Grade Tools for Modern Scientists.</h2>
              <p className="text-zinc-400 font-mono">A complete suite designed to accelerate discovery.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { icon: <Bot />, title: "AI Assistant", desc: "Instantly summarize papers, extract methodology, and generate citations." },
                { icon: <Network />, title: "3D Visualizer", desc: "See the exact relationships between authors, papers, and key findings." },
                { icon: <UploadCloud />, title: "Secure Library", desc: "Drag and drop PDFs. We OCR, index, and vectorize everything instantly." },
              ].map((feature, idx) => (
                <motion.div
                  key={idx}
                  whileHover={{ y: -10 }}
                  className="group relative"
                >
                  <div className="absolute inset-0 bg-cyan-500/10 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                  <Card glass className="p-8 h-full relative z-10 hover:border-cyan-500/30 transition-colors">
                    <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-700 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:border-cyan-500/50 transition-all text-cyan-400">
                      {feature.icon}
                    </div>
                    <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                    <p className="text-zinc-400 font-mono text-sm leading-relaxed">{feature.desc}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section stub */}
        <section id="pricing" className="py-32 bg-zinc-950 relative border-t border-white/5">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-20">
                    <h2 className="text-4xl font-bold mb-4">Pricing for every scope</h2>
                    <p className="text-zinc-400 font-mono">From undergrads to enterprise R&D.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                    {/* Basic Plan */}
                    <Card glass className="p-8">
                        <h3 className="text-xl font-bold mb-2">Student</h3>
                        <div className="text-3xl font-bold mb-6">$0<span className="text-sm text-zinc-500 font-normal">/mo</span></div>
                        <ul className="space-y-4 mb-8 text-sm text-zinc-300">
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-cyan-500"/> 10 PDFs/mo</li>
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-cyan-500"/> Basic graph views</li>
                        </ul>
                        <Button variant="secondary" className="w-full">Get Started</Button>
                    </Card>
                    
                    {/* Pro Plan */}
                    <Card glow glass className="p-8 border-cyan-500/30 relative">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-cyan-500 text-black px-3 py-1 text-xs font-bold rounded-full">POPULAR</div>
                        <h3 className="text-xl font-bold mb-2">Research Team</h3>
                        <div className="text-3xl font-bold mb-6">$49<span className="text-sm text-zinc-500 font-normal">/mo</span></div>
                        <ul className="space-y-4 mb-8 text-sm text-zinc-300">
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-cyan-500"/> Unlimited PDFs</li>
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-cyan-500"/> AI Hypothesis Generation</li>
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-cyan-500"/> Live Collaboration</li>
                        </ul>
                        <Button variant="primary" className="w-full">Start 14-Day Trial</Button>
                    </Card>

                    {/* Enterprise Plan */}
                     <Card glass className="p-8">
                        <h3 className="text-xl font-bold mb-2">Enterprise</h3>
                        <div className="text-3xl font-bold mb-6">Custom</div>
                        <ul className="space-y-4 mb-8 text-sm text-zinc-300">
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-cyan-500"/> Custom AI Models</li>
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-cyan-500"/> On-premise deployment</li>
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-cyan-500"/> Dedicated support</li>
                        </ul>
                        <Button variant="secondary" className="w-full">Contact Sales</Button>
                    </Card>
                </div>
            </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/10 bg-black py-12 text-center text-sm font-mono text-zinc-500">
          <p>© 2026 InsightForge Hackathon Team. All systems operational.</p>
        </footer>
      </div>
    </main>
    </>
  );
}
