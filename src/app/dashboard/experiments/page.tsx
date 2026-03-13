"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { FlaskConical, Plus, Search, CheckCircle2, Circle, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { useAppStore } from "@/lib/store";
import { Trash2, X } from "lucide-react";

export default function ExperimentsPage() {
  const activeProject = useAppStore(state => state.projects.find(p => p._id === state.activeProjectId || p.id === state.activeProjectId));
  const addExperiment = useAppStore(state => state.addExperiment);
  const deleteExperiment = useAppStore(state => state.deleteExperiment);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expandedExpId, setExpandedExpId] = useState<string | null>(null);
  const [newExp, setNewExp] = useState({ title: "", objective: "", methodology: "", results: "", status: "in-progress" as const });

  const experiments = activeProject?.experiments || [];
  const addNotification = useAppStore(state => state.addNotification);

  const handleCreate = () => {
    if (!newExp.title) return;
    addExperiment(newExp);
    addNotification(`Experiment "${newExp.title}" logged successfully`, "success");
    setNewExp({ title: "", objective: "", methodology: "", results: "", status: "in-progress" });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500">
            Experiment Tracker
          </h1>
          <p className="text-zinc-400 font-mono text-sm">Log objectives, methodologies, and observations.</p>
        </div>
        <div className="flex items-center gap-3">
            <div className="relative">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input 
                   type="text" 
                   placeholder="Search experiments..." 
                   className="bg-black/40 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-zinc-300 font-mono focus:outline-none focus:border-fuchsia-500/50 w-64"
                />
            </div>
            <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-fuchsia-500 text-black px-4 py-2 font-medium hover:bg-fuchsia-400 transition-colors rounded-lg flex items-center gap-2 text-sm"
            >
                <Plus className="w-4 h-4" /> New Experiment
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
          {experiments.length === 0 && (
              <Card glass className="p-12 border-white/5 flex flex-col items-center justify-center text-zinc-500">
                  <FlaskConical className="w-12 h-12 mb-4 opacity-20" />
                  <p className="font-mono">No experiments recorded for this project.</p>
              </Card>
          )}
          {experiments.map(exp => (
              <Card key={exp.id} glass className="p-6 border-fuchsia-500/20 hover:border-fuchsia-500/40 transition-colors group">
                  <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${exp.status === 'completed' ? 'bg-green-500/10 text-green-400' : 'bg-fuchsia-500/10 text-fuchsia-400'}`}>
                              {exp.status === 'completed' ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                          </div>
                          <div>
                              <h3 className="text-lg font-bold font-mono text-zinc-100">{exp.title}</h3>
                              <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Hypothesis {exp.id}</span>
                          </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <button 
                            onClick={() => deleteExperiment(exp.id)}
                            className="text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                        <button 
                            onClick={() => setExpandedExpId(expandedExpId === exp.id ? null : exp.id)}
                            className="text-xs text-zinc-400 hover:text-fuchsia-400 flex items-center gap-1 transition-colors"
                        >
                            {expandedExpId === exp.id ? "Hide Details" : "View Details"} <ArrowRight className={`w-3 h-3 transition-transform ${expandedExpId === exp.id ? "-rotate-90" : ""}`} />
                        </button>
                      </div>
                  </div>

                  <AnimatePresence>
                    {expandedExpId === exp.id && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0, marginTop: 0 }}
                        animate={{ height: "auto", opacity: 1, marginTop: 24 }}
                        exit={{ height: 0, opacity: 0, marginTop: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                                <h4 className="text-xs font-bold font-mono text-cyan-400 mb-2 uppercase tracking-wide">Objective</h4>
                                <p className="text-sm text-zinc-300 leading-relaxed font-mono">{exp.objective}</p>
                            </div>
                            <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                                <h4 className="text-xs font-bold font-mono text-fuchsia-400 mb-2 uppercase tracking-wide">Methodology</h4>
                                <p className="text-sm text-zinc-300 leading-relaxed font-mono">{exp.methodology}</p>
                            </div>
                            <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                                <h4 className="text-xs font-bold font-mono text-green-400 mb-2 uppercase tracking-wide">Results / Observations</h4>
                                <p className="text-sm text-zinc-300 leading-relaxed font-mono">{exp.results}</p>
                            </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
              </Card>
          ))}
      </div>

      {/* New Experiment Modal */}
      {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-2xl bg-slate-950 border border-fuchsia-500/30 rounded-2xl shadow-2xl overflow-hidden"
              >
                  <div className="p-6 border-b border-white/10 flex items-center justify-between">
                      <h3 className="text-xl font-bold font-mono text-fuchsia-400">Log New Experiment</h3>
                      <button onClick={() => setIsModalOpen(false)} className="text-zinc-500 hover:text-white"><X className="w-5 h-5"/></button>
                  </div>
                  <div className="p-6 space-y-4">
                      <div>
                          <label className="block text-xs font-mono text-zinc-500 uppercase mb-1">Title</label>
                          <input 
                            type="text" 
                            className="w-full bg-black border border-white/10 rounded-lg p-3 text-white focus:border-fuchsia-500/50 outline-none"
                            value={newExp.title}
                            onChange={e => setNewExp({...newExp, title: e.target.value})}
                          />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-xs font-mono text-zinc-500 uppercase mb-1">Objective</label>
                              <textarea 
                                className="w-full bg-black border border-white/10 rounded-lg p-3 text-white h-24 focus:border-fuchsia-500/50 outline-none resize-none"
                                value={newExp.objective}
                                onChange={e => setNewExp({...newExp, objective: e.target.value})}
                              />
                          </div>
                          <div>
                              <label className="block text-xs font-mono text-zinc-500 uppercase mb-1">Methodology</label>
                              <textarea 
                                className="w-full bg-black border border-white/10 rounded-lg p-3 text-white h-24 focus:border-fuchsia-500/50 outline-none resize-none"
                                value={newExp.methodology}
                                onChange={e => setNewExp({...newExp, methodology: e.target.value})}
                              />
                          </div>
                      </div>
                      <div>
                          <label className="block text-xs font-mono text-zinc-500 uppercase mb-1">Initial Observations</label>
                          <textarea 
                            className="w-full bg-black border border-white/10 rounded-lg p-3 text-white h-20 focus:border-fuchsia-500/50 outline-none resize-none"
                            value={newExp.results}
                            onChange={e => setNewExp({...newExp, results: e.target.value})}
                            placeholder="Optional..."
                          />
                      </div>
                  </div>
                  <div className="p-6 bg-white/5 flex justify-end gap-3">
                      <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm text-zinc-400 hover:text-white">Cancel</button>
                      <button 
                        onClick={handleCreate}
                        className="px-6 py-2 bg-fuchsia-500 text-black font-bold rounded-lg hover:bg-fuchsia-400"
                      >
                        Create Experiment
                      </button>
                  </div>
              </motion.div>
          </div>
      )}
    </div>
  );
}
