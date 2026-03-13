"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Sparkles, FileText, Lightbulb, GitPullRequest } from "lucide-react";
import { streamSimulatedAIResponse } from "@/lib/api";
import { useAppStore } from "@/lib/store";

type Message = { id: string; role: "user" | "ai"; content: string };

export function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    { id: "init", role: "ai", content: "Hello Dr. Smith. I've analyzed your recent uploads. How can I assist your research today?" }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const activeProject = useAppStore(state => state.projects.find(p => p._id === state.activeProjectId || p.id === state.activeProjectId));

  // Generate context string
  const filesList = activeProject?.files?.map(f => typeof f === "string" ? f : f.filename) || [];
  const fileContext = filesList.length 
    ? `Analyzed ${filesList.length} Files: ${filesList.join(", ")}`
    : "No files uploaded to this project yet.";

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSubmit = async (e?: React.FormEvent, presetPrompt?: string) => {
    if (e) e.preventDefault();
    const textToSubmit = presetPrompt || input;
    if (!textToSubmit.trim()) return;

    const userMessage: Message = { id: Date.now().toString(), role: "user", content: textToSubmit };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    const aiMessageId = (Date.now() + 1).toString();
    setMessages((prev) => [...prev, { id: aiMessageId, role: "ai", content: "" }]);

    // Pass full research context to the simulated API
    const experimentContext = activeProject?.experiments?.length 
        ? `Current Experiments: ${activeProject.experiments.map(e => e.title).join(", ")}` 
        : "";
    const workflowContext = activeProject?.workflow?.columnOrder.length
        ? `Research Workflow Stages: ${activeProject.workflow.columnOrder.map(id => activeProject.workflow.columns[id].title).join(" -> ")}`
        : "";

    const contextPrompt = `
      User: Dr. Smith
      Project: ${activeProject?.title || "Untitled Research"}
      Files: ${filesList.length ? filesList.join(", ") : "None"}
      ${experimentContext}
      ${workflowContext}
      
      User Query: ${userMessage.content}
    `;

    await streamSimulatedAIResponse(contextPrompt, (chunk) => {
      setMessages((prev) => 
        prev.map(msg => msg.id === aiMessageId ? { ...msg, content: msg.content + chunk } : msg)
      );
    });

    setIsTyping(false);
  };

  return (
    <div className="flex flex-col h-[500px] border border-cyan-500/20 bg-slate-950/40 backdrop-blur-xl rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(6,182,212,0.1)]">
      {/* Header */}
      <div className="p-4 border-b border-cyan-500/10 flex items-center justify-between bg-white/5">
        <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400">
            <Sparkles className="w-5 h-5" />
            </div>
            <div>
            <h3 className="font-bold">InsightForge Core</h3>
            <p className="text-xs text-zinc-400 font-mono flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Model Online
            </p>
            </div>
        </div>
        <div className="text-[10px] text-cyan-500/50 font-mono tracking-tighter truncate max-w-[120px]" title={fileContext}>
            {fileContext}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar" ref={scrollRef}>
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                msg.role === "user" ? "bg-zinc-800 border border-zinc-700" : "bg-cyan-600/20 border border-cyan-500/30 text-cyan-400"
              }`}>
                {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              
              <div className={`px-4 py-3 rounded-2xl max-w-[80%] text-sm ${
                msg.role === "user" 
                ? "bg-zinc-800 text-white rounded-tr-none border border-zinc-700" 
                : "bg-cyan-900/10 text-zinc-200 rounded-tl-none border border-cyan-500/10 font-mono leading-relaxed shadow-sm"
              }`}>
                {msg.content}
                {msg.content === "" && msg.role === "ai" && (
                    <span className="inline-block w-2 h-4 bg-cyan-400 ml-1 animate-pulse" />
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Smart Actions */}
      <div className="px-4 pb-2 pt-2 bg-zinc-950/50 flex items-center gap-2 overflow-x-auto hide-scrollbar border-t border-white/5">
         <button 
            onClick={() => handleSubmit(undefined, "Please summarize the most recent papers I uploaded.")}
            disabled={isTyping}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 text-xs font-mono transition-colors disabled:opacity-50"
         >
            <FileText className="w-3 h-3" /> Summarize Papers
         </button>
         <button 
            onClick={() => handleSubmit(undefined, "Extract all key concepts and mathematical models from my project.")}
            disabled={isTyping}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-fuchsia-500/10 border border-fuchsia-500/30 text-fuchsia-400 hover:bg-fuchsia-500/20 text-xs font-mono transition-colors disabled:opacity-50"
         >
            <GitPullRequest className="w-3 h-3" /> Extract Concepts
         </button>
         <button 
            onClick={() => handleSubmit(undefined, "Based on my current experiments, suggest 3 new research directions.")}
            disabled={isTyping}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20 text-xs font-mono transition-colors disabled:opacity-50"
         >
            <Lightbulb className="w-3 h-3" /> Suggest Directions
         </button>
      </div>

      {/* Input Area */}
      <div className="p-4 bg-zinc-950/50">
        <form onSubmit={(e) => handleSubmit(e)} className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your research..."
            className="w-full bg-black border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all font-mono"
            disabled={isTyping}
          />
          <button
            type="submit"
            disabled={isTyping || !input.trim()}
            className="absolute right-2 p-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-bold transition-colors disabled:opacity-50 disabled:pointer-events-none"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
