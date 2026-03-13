"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { FileSearch, ShieldCheck, AlertTriangle, FileText, ArrowRight } from "lucide-react";
import { useAppStore } from "@/lib/store";

import { runSimilarityCheck } from "@/lib/api";

export default function SimilarityPage() {
  const [isScanning, setIsScanning] = useState(false);
  const [results, setResults] = useState<any>(null);
  const projects = useAppStore(state => state.projects);
  const activeProjectId = useAppStore(state => state.activeProjectId);
  const activeProject = projects.find(p => p._id === activeProjectId || p.id === activeProjectId);

  const handleScan = async () => {
    if (!activeProject?.files.length) {
      alert("No files to scan! Upload documents first.");
      return;
    }

    setIsScanning(true);
    setResults(null);
    
    const fileNames = activeProject.files.map(f => typeof f === "string" ? f : f.filename);
    const analysis = await runSimilarityCheck(fileNames);
    
    setIsScanning(false);
    setResults(analysis);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-20">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500 flex items-center gap-3">
             <FileSearch className="w-8 h-8 text-cyan-400" /> Similarity & Plagiarism
          </h1>
          <p className="text-zinc-400 font-mono text-sm mt-2 max-w-2xl">
            Cross-reference your uploaded papers, experimental notes, and drafts using Cosine Similarity on embeddings to guarantee originality and proper attribution.
          </p>
        </div>
        <button 
            onClick={handleScan}
            disabled={isScanning}
            className={`px-6 py-3 font-medium rounded-xl flex items-center gap-2 transition-all ${isScanning ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' : 'bg-cyan-500 text-black hover:bg-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.3)]'}`}
        >
            {isScanning ? (
              <div className="flex items-center gap-2">
                 <div className="w-4 h-4 rounded-full border-2 border-zinc-500 border-t-white animate-spin"></div> Scanning Corpus...
              </div>
            ) : (
              <><FileSearch className="w-5 h-5" /> Run Similarity Analysis</>
            )}
        </button>
      </div>

      {!results && !isScanning && (
          <Card glass className="p-12 border-cyan-500/10 flex flex-col items-center justify-center min-h-[400px]">
             <ShieldCheck className="w-16 h-16 text-cyan-500/20 mb-4" />
             <h2 className="text-xl font-bold font-mono text-zinc-300">Corpus Unchecked</h2>
             <p className="text-zinc-500 text-sm mt-2 max-w-md text-center">Run a global scan against your active project files to verify authenticity and trace external quotes.</p>
          </Card>
      )}

      {isScanning && (
          <Card glass className="p-12 border-cyan-500/30 flex flex-col items-center justify-center min-h-[400px] shadow-[0_0_30px_rgba(6,182,212,0.1)]">
             <div className="relative">
                <FileSearch className="w-16 h-16 text-cyan-500 mb-4 animate-pulse relative z-10" />
                <div className="absolute inset-0 bg-cyan-500 blur-xl opacity-20 animate-pulse"></div>
             </div>
             <h2 className="text-xl font-bold font-mono text-cyan-400">Computing Vector Embeddings...</h2>
             <p className="text-zinc-400 text-sm mt-2 font-mono">Comparing cosine similarities across latent space representations.</p>
          </Card>
      )}

      {results && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card glass className="p-6 border-cyan-500/20">
                    <h3 className="text-sm font-mono text-zinc-400 mb-2 uppercase tracking-widest flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-green-400" /> Corpus Health Score
                    </h3>
                    <div className="flex items-end gap-3 mt-4">
                        <span className="text-5xl font-bold text-green-400">{100 - results.overallSimilarity}%</span>
                        <span className="text-zinc-500 font-mono pb-1">Original Content</span>
                    </div>
                </Card>
                <Card glass className="p-6 border-cyan-500/20">
                    <h3 className="text-sm font-mono text-zinc-400 mb-2 uppercase tracking-widest">Global Similarity Index</h3>
                    <div className="flex items-end gap-3 mt-4">
                        <span className="text-5xl font-bold text-fuchsia-400">{results.overallSimilarity}%</span>
                        <span className="text-zinc-500 font-mono pb-1">Overlap Detected</span>
                    </div>
                </Card>
           </div>

           <Card glass className="p-6 border-white/10 overflow-hidden relative">
               <h3 className="text-xl font-bold font-mono text-zinc-200 mb-6 flex items-center gap-2">
                   Detailed Context Matches
               </h3>
               
               <div className="space-y-4">
                   {results.matches.map((match: any, i: number) => (
                       <div key={i} className={`p-4 rounded-xl border bg-black/40 flex flex-col gap-4 ${match.level === 'high' ? 'border-orange-500/30 shadow-[0_0_15px_rgba(249,115,22,0.1)]' : 'border-white/5'}`}>
                           <div className="flex items-start justify-between">
                               <div className="flex items-center gap-3">
                                   <div className="flex items-center gap-2 text-sm text-zinc-400">
                                       <FileText className="w-4 h-4 text-cyan-500"/> {match.source}
                                   </div>
                                   <ArrowRight className="w-4 h-4 text-zinc-600" />
                                   <div className="flex items-center gap-2 text-sm text-zinc-400 border border-fuchsia-500/30 px-2 py-1 bg-fuchsia-500/5 rounded">
                                       <FileText className="w-4 h-4 text-fuchsia-400"/> {match.target}
                                   </div>
                               </div>
                               <div className={`px-3 py-1 rounded-full text-xs font-bold font-mono tracking-wider ${match.level === 'high' ? 'bg-orange-500/20 text-orange-400' : 'bg-green-500/20 text-green-400'}`}>
                                   {match.similarity}% Match
                               </div>
                           </div>

                           <div className="p-3 bg-zinc-950/50 rounded-lg border border-white/5 font-mono text-sm text-zinc-300 relative">
                               <span className="text-zinc-600 select-none mr-2">{"\""}</span>
                               {match.excerpt}
                               <span className="text-zinc-600 select-none ml-2">{"\""}</span>
                               
                               {match.level === 'high' && (
                                   <div className="absolute -top-3 -right-2 bg-red-500/20 border border-red-500/50 text-red-400 text-[10px] px-2 py-0.5 rounded shadow-lg flex items-center gap-1">
                                       <AlertTriangle className="w-3 h-3" /> {match.status}
                                   </div>
                               )}
                           </div>
                       </div>
                   ))}
               </div>
           </Card>
        </div>
      )}
    </div>
  );
}
