"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Search, Loader2, Network, ChevronRight, FileText } from "lucide-react";
import { useAppStore } from "@/lib/store";

export function DeepResearch() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"idle" | "searching" | "synthesizing" | "completed">("idle");
  const [results, setResults] = useState<{title: string, match: number}[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<number | null>(null);
  const addUploadEvent = useAppStore(state => state.addUploadEvent);
  const addNotification = useAppStore(state => state.addNotification);

  const handleResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || status !== "idle") return;

    setStatus("searching");
    // Simulate searching vectors (Fast)
    await new Promise(r => setTimeout(r, 400));
    
    setResults([
        { title: `${query} in Quantum Arrays`, match: 98 },
        { title: `Historical analysis of ${query}`, match: 85 },
        { title: `Ethical boundaries of ${query}`, match: 72 },
    ]);
    
    setStatus("synthesizing");
    // Simulate LLM aggregation (Fast)
    await new Promise(r => setTimeout(r, 600));
    
    setStatus("completed");
    addUploadEvent(`Deep Scan: ${query}`); // Log to timeline
  };

  const reset = () => {
      setQuery("");
      setStatus("idle");
      setResults([]);
      setSelectedTopic(null);
  };

  return (
    <Card glass className="p-6 h-full flex flex-col relative overflow-hidden">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
         <Search className="w-5 h-5 text-cyan-500" /> Deep Topic Analysis
      </h3>

      <div className="flex-1 flex flex-col justify-center">
          <AnimatePresence mode="wait">
              {status === "idle" && (
                  <motion.form 
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, y: -20 }}
                    onSubmit={handleResearch} 
                    className="space-y-4"
                  >
                      <div>
                          <label className="text-xs text-zinc-400 font-mono mb-2 block">ENTER RESEARCH QUERY</label>
                          <input 
                            type="text" 
                            className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-cyan-500/50 transition-colors placeholder:text-zinc-600 font-mono text-sm"
                            placeholder="e.g. 'CRISPR Cas9 off-target mutations'"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            disabled={status !== "idle"}
                          />
                      </div>
                      <Button variant="primary" type="submit" className="w-full" disabled={!query.trim()}>
                          Scan Network Models
                      </Button>
                  </motion.form>
              )}

              {(status === "searching" || status === "synthesizing") && (
                 <motion.div 
                    key="loading"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center text-center py-8"
                 >
                     <Loader2 className="w-8 h-8 text-cyan-500 animate-spin mb-4" />
                     <p className="font-mono text-sm text-zinc-300">
                         {status === "searching" ? "Querying Vector Database..." : "LLM Synthesizing Results..."}
                     </p>
                 </motion.div>
              )}

              {status === "completed" && (
                  <motion.div 
                    key="results"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col h-full"
                  >
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs text-green-400 font-mono">3 High-confidence nodes found</p>
                            <button onClick={reset} className="text-xs text-zinc-400 hover:text-white underline">New Search</button>
                        </div>
                        
                        <div className="space-y-2 mb-4 overflow-y-auto max-h-[250px] pr-1 no-scrollbar">
                            {results.map((r, i) => (
                                <div 
                                    key={i} 
                                    onClick={() => setSelectedTopic(i === selectedTopic ? null : i)}
                                    className={`bg-white/5 border ${selectedTopic === i ? 'border-cyan-500 bg-cyan-500/5' : 'border-white/10'} p-3 rounded-xl flex flex-col transition-all cursor-pointer hover:bg-white/10 group`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3 overflow-hidden">
                                            <FileText className={`w-4 h-4 shrink-0 ${selectedTopic === i ? 'text-cyan-400' : 'text-zinc-400'}`} />
                                            <span className={`text-sm font-medium truncate ${selectedTopic === i ? 'text-cyan-100' : 'text-zinc-200'}`}>{r.title}</span>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${r.match > 90 ? 'text-green-400 border-green-400/20 bg-green-400/5' : 'text-yellow-400 border-yellow-400/20 bg-yellow-400/5'}`}>
                                                {r.match}% match
                                            </span>
                                            <ChevronRight className={`w-4 h-4 text-zinc-500 transition-transform ${selectedTopic === i ? 'rotate-90 text-cyan-400' : 'group-hover:text-white'}`} />
                                        </div>
                                    </div>
                                    <AnimatePresence>
                                        {selectedTopic === i && (
                                            <motion.div 
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="overflow-hidden"
                                            >
                                                <p className="text-xs text-zinc-400 mt-3 font-mono leading-relaxed border-t border-white/5 pt-3">
                                                    Latent cluster analysis indicates high correlation between "{r.title}" and existing vector nodes in the project namespace. Recommended for deep lineage mapping.
                                                </p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ))}
                        </div>
                        
                        <Button 
                            onClick={() => {
                                addNotification("Nodes appended to knowledge graph", "success");
                                addUploadEvent("Appended nodes to graph");
                            }}
                            variant="ghost" 
                            className="w-full mt-auto font-mono text-xs border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                        >
                            <Network className="w-4 h-4 mr-2" /> Add to Knowledge Graph
                        </Button>
                  </motion.div>
              )}
          </AnimatePresence>
      </div>
    </Card>
  );
}
