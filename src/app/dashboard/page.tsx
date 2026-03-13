"use client";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Network, FileText, FlaskConical, TrendingUp, Users, Share2, Check } from "lucide-react";
import { useState } from "react";
import { Timeline } from "@/components/dashboard/Timeline";
import { AIAssistant } from "@/components/dashboard/AIAssistant";
import { FileUpload } from "@/components/dashboard/FileUpload";
import { DeepResearch } from "@/components/dashboard/DeepResearch";
import { WorkflowPipeline } from "@/components/dashboard/WorkflowPipeline";
import { useAppStore } from "@/lib/store";
import { useEffect } from "react";
import { useSession } from "next-auth/react";

export default function DashboardPage() {
  const { data: session } = useSession();
  const setProjects = useAppStore(state => state.setProjects);
  const projects = useAppStore(state => state.projects);
  const activeProjectId = useAppStore(state => state.activeProjectId);
  const activeProject = projects.find(p => p._id === activeProjectId || p.id === activeProjectId);

  const router = useRouter();
  const [copied, setCopied] = useState(false);

  const addNotification = useAppStore(state => state.addNotification);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    addNotification("Share link copied to clipboard", "info");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNewProject = async () => {
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: `Research ${new Date().toLocaleDateString()}` })
    });
    if (res.ok) {
      const newProj = await res.json();
      setProjects([newProj, ...projects]);
      useAppStore.setState({ activeProjectId: newProj._id });
      addNotification(`New project "${newProj.title}" created`, "success");
    }
  };

  const stats = [
    { label: "Active Hypotheses", value: "3", icon: FlaskConical, color: "text-cyan-500", bg: "bg-cyan-500/10", path: "/dashboard/experiments" },
    { label: "Papers Indexed", value: activeProject?.files.length || "0", icon: FileText, color: "text-fuchsia-500", bg: "bg-fuchsia-500/10", path: "/dashboard/library" },
    { label: "Insights Generated", value: activeProject?.events.filter(e => e.type === "insight").length || "0", icon: TrendingUp, color: "text-green-500", bg: "bg-green-500/10", path: "/dashboard/lineage" },
    { label: "Nodes Connected", value: "4,092", icon: Network, color: "text-orange-500", bg: "bg-orange-500/10", path: "/dashboard/graph" },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-20">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500">
            {activeProject?.title || "Research Overview"}
          </h1>
          <p className="text-zinc-400 font-mono text-sm">Welcome back, {session?.user?.name || "Researcher"}. Your intelligence graph is active.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="hidden sm:flex -space-x-3 mr-2">
            {/* Mock avatar stack for live collab */}
            <div className="w-8 h-8 rounded-full border border-black bg-cyan-500 flex items-center justify-center text-xs font-bold text-black">A</div>
            <div className="w-8 h-8 rounded-full border border-black bg-fuchsia-500 flex items-center justify-center text-xs font-bold text-black">M</div>
            <div className="w-8 h-8 rounded-full border border-black bg-zinc-800 flex items-center justify-center text-xs text-zinc-400 border-dashed"><Users className="w-3 h-3" /></div>
          </div>
            <Button 
              variant="secondary" 
              size="sm" 
              className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 hover:border-cyan-500/50 flex items-center gap-2"
              onClick={handleShare}
            >
              {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              {copied ? "Copied!" : "Share Board"}
            </Button>
          <Button variant="primary" size="sm" className="bg-cyan-500 text-black hover:bg-cyan-400" onClick={handleNewProject}>New Project</Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card 
              glass 
              className="p-5 flex items-start justify-between border-cyan-500/10 hover:border-cyan-500/30 transition-colors cursor-pointer group"
              onClick={() => router.push(stat.path)}
            >
              <div>
                <p className="text-sm font-mono text-zinc-400 mb-1 group-hover:text-cyan-400/70 transition-colors">{stat.label}</p>
                <h3 className="text-3xl font-bold font-mono">{stat.value}</h3>
              </div>
              <div className={`p-2 rounded-xl ${stat.bg} ${stat.color} shadow-inner`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Feature Grid: Upload & Search */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <FileUpload />
        <DeepResearch />
      </div>

      {/* Main Content Grid: Timeline & AI Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timeline placeholder - takes 2 cols */}
        <div className="lg:col-span-2">
          <Card glass className="p-6 h-[500px] flex flex-col border-cyan-500/10">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-fuchsia-500" /> Activity Timeline
            </h3>
            <div className="flex-1 relative w-full border border-white/5 rounded-xl bg-black/40 overflow-hidden shadow-inner">
              <Timeline />
            </div>
          </Card>
        </div>

        {/* AI Assistant Widget */}
        <div className="lg:col-span-1 border-cyan-500/10 h-full">
          <AIAssistant />
        </div>
      </div>

      {/* Workflow Pipeline */}
      <div className="mt-6 h-[500px]">
        <WorkflowPipeline />
      </div>
    </div>
  );
}
