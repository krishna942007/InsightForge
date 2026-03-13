"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Network, FileText, Download, Trash2, ExternalLink, ChevronDown, ChevronUp, Plus, Tag } from "lucide-react";
import { useAppStore } from "@/lib/store";

import { summarizeDocument } from "@/lib/api";

export default function LibraryPage() {
  const projects = useAppStore((state) => state.projects);
  const activeProjectId = useAppStore((state) => state.activeProjectId);
  const updateFileSummary = useAppStore((state) => state.updateFileSummary);
  const deleteFile = useAppStore((state) => state.deleteFile);
  
  const activeProject = projects.find(p => p._id === activeProjectId || p.id === activeProjectId);
  const [expandedFile, setExpandedFile] = useState<number | null>(null);
  const [summarizing, setSummarizing] = useState<string | null>(null);

  const handleAutoSummarize = async (filename: string) => {
    setSummarizing(filename);
    const summary = await summarizeDocument(filename);
    updateFileSummary(filename, summary);
    setSummarizing(null);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500">
            Document Library
          </h1>
          <p className="text-zinc-400 font-mono text-sm">Manage your uploaded PDFs and research datasets.</p>
        </div>
      </div>

        {activeProject?.files && activeProject.files.length > 0 ? (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full items-start">
              {activeProject.files.map((file, i) => {
                const isExpanded = expandedFile === i;
                const filename = typeof file === "string" ? file : file.filename;
                const summary = typeof file === "object" ? file.summary : "";
                
                return (
                  <Card key={i} glass className={`p-6 border-cyan-500/20 hover:border-cyan-400 group relative transition-all duration-300 ${isExpanded ? 'row-span-2 shadow-[0_0_30px_rgba(6,182,212,0.15)]' : ''}`}>
                      <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => setExpandedFile(isExpanded ? null : i)}
                            className="text-zinc-500 hover:text-cyan-400 bg-black/50 p-1.5 rounded-lg border border-white/10"
                            title={isExpanded ? "Collapse Details" : "Expand Details"}
                          >
                             {isExpanded ? <ChevronUp className="w-4 h-4"/> : <ChevronDown className="w-4 h-4"/>}
                          </button>
                          <button className="text-zinc-500 hover:text-cyan-400 bg-black/50 p-1.5 rounded-lg border border-white/10" title="Download"><Download className="w-4 h-4"/></button>
                          <button 
                             onClick={() => deleteFile(filename)}
                             className="text-zinc-500 hover:text-red-400 bg-black/50 p-1.5 rounded-lg border border-white/10" 
                             title="Delete"
                          >
                            <Trash2 className="w-4 h-4"/>
                          </button>
                      </div>
                      
                      <FileText className={`w-10 h-10 mb-4 transition-colors ${isExpanded ? 'text-fuchsia-400' : 'text-cyan-500'}`} />
                      
                      <h3 className="text-lg font-bold font-mono truncate cursor-pointer hover:text-cyan-400 transition-colors flex items-center gap-2 group-hover:underline">
                          {filename}
                      </h3>
                      
                      <div className="flex items-center gap-2 mt-4 text-xs font-mono text-zinc-500">
                          <span className="px-2 py-1 rounded bg-green-500/10 text-green-400 border border-green-500/20">Indexed</span>
                          <span>Vectorized</span>
                      </div>

                      {/* Expanded Section for Summaries and Tags */}
                      {isExpanded && (
                          <div className="mt-6 pt-6 border-t border-white/10 space-y-4 animate-in fade-in slide-in-from-top-2">
                              <div>
                                  <label className="text-xs font-mono text-cyan-400 mb-2 block uppercase tracking-wider">AI Summary / Notes</label>
                                  <textarea 
                                      className="w-full h-32 bg-black/40 border border-white/10 rounded-lg p-3 text-sm text-zinc-300 font-mono resize-none focus:outline-none focus:border-cyan-500/50 transition-colors"
                                      placeholder="Add your research notes or generate an AI summary..."
                                      value={summary || ""}
                                      readOnly
                                  />
                                  <div className="flex justify-end mt-2">
                                      <button 
                                        onClick={() => handleAutoSummarize(filename)}
                                        disabled={summarizing === filename}
                                        className="text-[10px] bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20 px-2 py-1 rounded hover:bg-fuchsia-500/20 transition-colors disabled:opacity-50"
                                      >
                                          {summarizing === filename ? "✨ Summarizing..." : "✨ Auto-Summarize"}
                                      </button>
                                  </div>
                              </div>

                              <div>
                                  <label className="text-xs font-mono text-cyan-400 mb-2 flex items-center gap-1 uppercase tracking-wider">
                                     <Tag className="w-3 h-3" /> Research Tags
                                  </label>
                                  <div className="flex flex-wrap gap-2 mb-2">
                                      <span className="px-2 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-md text-xs font-mono">Quantum Biology</span>
                                      <span className="px-2 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-md text-xs font-mono">Enzymes</span>
                                  </div>
                              </div>
                          </div>
                      )}
                  </Card>
              )})}
           </div>
        ) : (
          <Card glass className="p-12 border-cyan-500/10 flex flex-col items-center justify-center min-h-[400px] w-full">
            <Network className="w-16 h-16 text-cyan-500/20 mb-4" />
            <h2 className="text-xl font-bold font-mono text-zinc-300">Library Empty</h2>
            <p className="text-zinc-500 text-sm mt-2 max-w-md text-center">Upload PDFs or datasets from the dashboard to populate your active research graph.</p>
          </Card>
        )}
    </div>
  );
}
