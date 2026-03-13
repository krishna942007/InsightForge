"use client";

import { useAppStore } from "@/lib/store";
import { X, FileText, Link2, Info, Loader2, Sparkles, GitBranch } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Scene } from "@/components/3d/Scene";
import { useState } from "react";
import { callAI } from "@/lib/api";

export default function GraphPage() {
  const activeNode = useAppStore(state => state.activeNode);
  const setActiveNode = useAppStore(state => state.setActiveNode);
  const activeProjectId = useAppStore(state => state.activeProjectId);
  const projects = useAppStore(state => state.projects);
  const addNotification = useAppStore(state => state.addNotification);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lineageReport, setLineageReport] = useState<string | null>(null);

  const activeProject = projects.find(p => p._id === activeProjectId || p.id === activeProjectId);

  const handleAnalyzeLineage = async () => {
    if (!activeNode || isAnalyzing) return;
    setIsAnalyzing(true);
    setLineageReport(null);
    addNotification("Generating contextual lineage...", "info");

    const context = `
      Project: ${activeProject?.title}
      Files: ${activeProject?.files.map(f => f.filename).join(", ")}
      Experiments: ${activeProject?.experiments.map(e => e.title).join(", ")}
      Node: ${activeNode}
    `;

    const prompt = `Perform a Contextual Lineage Analysis for the node "${activeNode}" in the research project context below. 
    Explain which specific documents this concept likely originated from, which experimental methodologies would validate its connections, 
    and what downstream insights it might generate. 
    
    Context:
    ${context}
    
    Format the response as a professional research report (approx 100-120 words).`;

    try {
      const report = await callAI(prompt);
      setLineageReport(report);
      addNotification("Lineage report generated", "success");
    } catch (error) {
      addNotification("Analysis failed", "error");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6 w-full h-[calc(100vh-6rem)] flex flex-col pb-6 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500">
            Interactive Knowledge Graph
          </h1>
          <p className="text-zinc-400 font-mono text-sm">Explore node connections across your uploaded research corpus in 3D.</p>
        </div>
      </div>

      <Card glass className="flex-1 w-full relative overflow-hidden border-cyan-500/10 rounded-2xl">
        <div className="absolute inset-0 z-0">
          <Scene />
        </div>
        
        {/* Graph Overlay UI */}
        <div className="absolute bottom-4 left-4 z-10 p-4 bg-black/60 backdrop-blur-md rounded-xl border border-white/5 font-mono text-sm">
            <div className="flex items-center gap-2 mb-2"><div className="w-2 h-2 rounded-full bg-cyan-500"></div> Author Node</div>
            <div className="flex items-center gap-2 mb-2"><div className="w-2 h-2 rounded-full bg-fuchsia-500"></div> Concept Node</div>
            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500"></div> Paper Node</div>
        </div>

        {/* Node Details Panel */}
        {activeNode && (
          <div className="absolute top-4 right-4 z-20 w-80 max-h-[calc(100%-2rem)] bg-slate-950/90 backdrop-blur-xl border border-cyan-500/30 rounded-2xl shadow-2xl p-6 animate-in fade-in slide-in-from-right-4 duration-300 overflow-y-auto no-scrollbar">
             <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold font-mono text-cyan-400 flex items-center gap-2">
                   <Info className="w-4 h-4" /> Node Details
                </h3>
                <button 
                  onClick={() => setActiveNode(null)}
                  className="text-zinc-500 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
             </div>

             <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Identifier</label>
                  <p className="text-sm font-mono text-white">{activeNode}</p>
                </div>
                
                <div>
                  <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Type</label>
                  <p className="text-sm font-mono text-fuchsia-400">Latent Concept</p>
                </div>

                <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                   <p className="text-xs text-zinc-400 leading-relaxed italic">
                     "This node represents a high-dimensional vector cluster linked to quantum biological simulations and enzymatic proton transfer models."
                   </p>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Linked Entities</label>
                   <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 text-xs text-zinc-300 hover:text-cyan-400 cursor-pointer transition-colors">
                        <FileText className="w-3 h-3" /> Quantum_Enzymes_v2.pdf
                      </div>
                      <div className="flex items-center gap-2 text-xs text-zinc-300 hover:text-cyan-400 cursor-pointer transition-colors">
                        <Link2 className="w-3 h-3" /> Residue-42 Mutation Map
                      </div>
                   </div>
                </div>

                 {lineageReport && (
                   <div className="mt-4 p-4 bg-cyan-500/5 border border-cyan-500/20 rounded-xl animate-in zoom-in-95 duration-300">
                      <h4 className="flex items-center gap-2 text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest mb-2">
                        <GitBranch className="w-3 h-3" /> Lineage Report
                      </h4>
                      <p className="text-xs text-zinc-300 leading-relaxed font-mono">
                        {lineageReport}
                      </p>
                   </div>
                 )}

                <button 
                  onClick={handleAnalyzeLineage}
                  disabled={isAnalyzing}
                  className="w-full py-2.5 mt-4 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-mono text-xs rounded-xl hover:bg-cyan-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 group"
                >
                   {isAnalyzing ? (
                     <><Loader2 className="w-3 h-3 animate-spin" /> Synthesizing Lineage...</>
                   ) : (
                     <><Sparkles className="w-3 h-3 group-hover:scale-125 transition-transform" /> Analyze Contextual Lineage</>
                   )}
                </button>
             </div>
          </div>
        )}
      </Card>
    </div>
  );
}
