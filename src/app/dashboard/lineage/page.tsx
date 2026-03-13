"use client";

import { Card } from "@/components/ui/Card";
import { GitMerge, FileText, FlaskConical, Lightbulb, ArrowRight, GitCommit } from "lucide-react";
import { useAppStore } from "@/lib/store";

export default function LineagePage() {
  const activeProjectId = useAppStore(state => state.activeProjectId);

  // Mocked lineage data showing dependencies
  const lineageTree = [
    {
      id: "paper-1",
      type: "paper",
      title: "Quantum Tunneling in Biological Enzymes",
      icon: FileText,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
      border: "border-cyan-500/30",
      children: [
        {
          id: "exp-1",
          type: "experiment",
          title: "Simulate Tensor Network for DNA",
          icon: FlaskConical,
          color: "text-fuchsia-400",
          bg: "bg-fuchsia-500/10",
          border: "border-fuchsia-500/30",
          children: [
            {
              id: "insight-1",
              type: "insight",
              title: "Mutation at residue 42 increases tunneling probability by 14%",
              icon: Lightbulb,
              color: "text-green-400",
              bg: "bg-green-500/10",
              border: "border-green-500/30",
              children: []
            }
          ]
        }
      ]
    },
    {
      id: "paper-2",
      type: "paper",
      title: "Low Rank Approximations in Quantum Computing",
      icon: FileText,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
      border: "border-cyan-500/30",
      children: [
        {
          id: "insight-2",
          type: "insight",
          title: "Method applies directly to our entanglement problem",
          icon: Lightbulb,
          color: "text-green-400",
          bg: "bg-green-500/10",
          border: "border-green-500/30",
          children: []
        }
      ]
    }
  ];

  const renderNode = (node: any, level: number = 0) => {
    return (
      <div key={node.id} className="relative">
        <div className={`flex items-center gap-4 relative z-10 ${level > 0 ? "ml-12 mt-4" : "mt-6"}`}>
          {level > 0 && (
            <div className="absolute -left-8 top-1/2 -translate-y-1/2 w-8 border-t-2 border-dashed border-white/20"></div>
          )}
          {level > 0 && (
            <div className="absolute -left-8 -top-8 h-[calc(100%+2rem)] border-l-2 border-dashed border-white/20"></div>
          )}
          
          <Card glass className={`p-4 flex items-center gap-4 ${node.border} w-[400px] hover:scale-[1.02] transition-transform cursor-pointer`}>
            <div className={`p-3 rounded-xl ${node.bg} ${node.color}`}>
              <node.icon className="w-5 h-5" />
            </div>
            <div>
              <div className={`text-[10px] font-mono uppercase tracking-widest ${node.color} mb-1`}>{node.type}</div>
              <h4 className="text-sm font-bold text-zinc-200 leading-tight">{node.title}</h4>
            </div>
          </Card>
        </div>
        
        {node.children && node.children.length > 0 && (
          <div className="relative">
             {node.children.map((child: any) => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500 flex items-center gap-3">
             <GitMerge className="w-8 h-8 text-cyan-400" /> Insight Lineage
          </h1>
          <p className="text-zinc-400 font-mono text-sm mt-2">Trace the exact origin of your insights from source literature through experiments to ensure total transparency and reproducibility.</p>
        </div>
      </div>

      <div className="bg-black/30 border border-white/5 rounded-2xl p-8 overflow-x-auto">
        <div className="min-w-[800px]">
           <div className="flex items-center gap-12 font-mono text-xs text-zinc-500 uppercase tracking-widest mb-8 border-b border-white/10 pb-4">
              <span className="w-[400px]">Data Source (Literature)</span>
              <span className="w-[400px]">Methodology (Experiment)</span>
              <span className="w-[400px]">Conclusion (Insight)</span>
           </div>

           <div className="relative pl-4">
              {lineageTree.map(rootNode => renderNode(rootNode))}
           </div>
        </div>
      </div>
    </div>
  );
}
