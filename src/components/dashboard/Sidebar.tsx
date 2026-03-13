"use client";

import { useAppStore } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutDashboard, FileText, FlaskConical, Network, Settings, ChevronLeft, ChevronRight, LogOut, GitMerge, FileSearch, Edit2, Trash2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";

const navItems = [
  { icon: LayoutDashboard, label: "Overview", href: "/dashboard" },
  { icon: FileText, label: "Library", href: "/dashboard/library" },
  { icon: FlaskConical, label: "Experiments", href: "/dashboard/experiments" },
  { icon: Network, label: "Knowledge Graph", href: "/dashboard/graph" },
  { icon: GitMerge, label: "Insight Lineage", href: "/dashboard/lineage" },
  { icon: FileSearch, label: "Similarity Scan", href: "/dashboard/similarity" },
  { icon: Settings, label: "Settings", href: "/dashboard/settings" },
];

export function Sidebar() {
  const isSidebarOpen = useAppStore((state) => state.isSidebarOpen);
  const toggleSidebar = useAppStore((state) => state.toggleSidebar);
  const projects = useAppStore((state) => state.projects);
  const activeProjectId = useAppStore((state) => state.activeProjectId);
  const setActiveProject = useAppStore((state) => state.setActiveProject);
  const pathname = usePathname();

  return (
    <motion.aside
      initial={false}
      animate={{ width: isSidebarOpen ? 260 : 80 }}
      className="h-screen bg-slate-950/80 backdrop-blur-xl border-r border-cyan-500/10 flex flex-col relative z-20 shrink-0"
    >
      <div className="h-20 flex items-center px-6 border-b border-cyan-500/10">
        <Link href="/" className="flex items-center gap-3 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center shrink-0">
            <Network className="w-5 h-5 text-cyan-500" />
          </div>
          <AnimatePresence mode="popLayout">
            {isSidebarOpen && (
              <motion.span
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="font-bold font-mono tracking-tight whitespace-nowrap"
              >
                Insight<span className="text-cyan-500">Forge</span>
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </div>

      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-10 w-6 h-6 bg-zinc-800 rounded-full border border-cyan-500/20 flex items-center justify-center text-white hover:bg-zinc-700 hover:scale-110 transition-all z-30 shadow-lg"
      >
        {isSidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      </button>

      {/* Project Switcher */}
      <div className="px-4 py-4 border-b border-cyan-500/10 bg-black/20">
          <div className="flex items-center justify-between mb-2 px-2">
            <div className="text-[10px] font-mono text-cyan-500/70 uppercase tracking-wider font-bold">
                {isSidebarOpen ? "Active Research Context" : "Proj"}
            </div>
            {isSidebarOpen && (
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    const project = projects.find(p => p._id === activeProjectId || p.id === activeProjectId);
                    const newTitle = window.prompt("Rename Project:", project?.title);
                    if (newTitle && project) {
                      useAppStore.getState().renameProject(activeProjectId, newTitle);
                      useAppStore.getState().addNotification(`Project renamed to ${newTitle}`, "info");
                    }
                  }}
                  className="p-1 text-zinc-500 hover:text-cyan-400 transition-colors"
                  title="Rename Project"
                >
                  <Edit2 className="w-3 h-3" />
                </button>
                <button 
                  onClick={() => {
                    const project = projects.find(p => p._id === activeProjectId || p.id === activeProjectId);
                    if (window.confirm(`Are you sure you want to delete "${project?.title}"?`)) {
                      useAppStore.getState().deleteProject(activeProjectId);
                      useAppStore.getState().addNotification(`Project "${project?.title}" deleted`, "error");
                    }
                  }}
                  className="p-1 text-zinc-500 hover:text-red-400 transition-colors"
                  title="Delete Project"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
          <select 
              value={activeProjectId}
              onChange={(e) => setActiveProject(e.target.value)}
              className={cn(
                  "w-full bg-zinc-900 border border-cyan-500/20 rounded-xl px-3 py-2 text-sm text-cyan-400 focus:outline-none focus:border-cyan-500/50 appearance-none font-medium cursor-pointer hover:bg-zinc-800 transition-colors shadow-[0_0_10px_rgba(34,211,238,0.05)]",
                  !isSidebarOpen && "px-1 text-center truncate"
              )}
          >
              {projects.map(p => (
                  <option key={p._id || p.id} value={p._id || p.id} className="bg-zinc-900">
                      {isSidebarOpen ? p.title : p.title?.substring(0,2).toUpperCase()}
                  </option>
              ))}
          </select>
      </div>

      <div className="flex-1 py-4 px-4 flex flex-col gap-2 overflow-y-auto no-scrollbar">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center gap-4 px-3 py-3 rounded-xl transition-colors cursor-pointer ${
                  isActive ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]" : "text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent"
                }`}
                title={!isSidebarOpen ? item.label : undefined}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                <AnimatePresence mode="popLayout">
                  {isSidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="font-medium font-mono text-sm whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-cyan-500/10">
        <button onClick={() => signOut({ callbackUrl: "/login" })} className="w-full text-left">
           <div className="flex items-center gap-4 px-3 py-3 rounded-xl text-zinc-400 hover:text-white hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 border border-transparent transition-colors cursor-pointer">
              <LogOut className="w-5 h-5 shrink-0" />
              <AnimatePresence mode="popLayout">
                {isSidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="font-medium font-mono text-sm whitespace-nowrap"
                  >
                    Logout
                  </motion.span>
                )}
              </AnimatePresence>
           </div>
        </button>
      </div>
    </motion.aside>
  );
}
