"use client";

import { Card } from "@/components/ui/Card";
import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500">
            Platform Settings
          </h1>
          <p className="text-zinc-400 font-mono text-sm">Manage API keys, LLM models, and team access.</p>
        </div>
      </div>

      <Card glass className="p-8 border-cyan-500/10 space-y-8">
        <div>
          <h3 className="text-lg font-bold mb-4 font-mono">Large Language Models</h3>
          <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-black/40 rounded-xl border border-white/5">
                 <div>
                    <div className="font-bold text-sm">OpenAI GPT-4o</div>
                    <div className="text-xs text-zinc-500">Active intelligence engine</div>
                 </div>
                 <div className="h-2 w-2 rounded-full bg-green-500"></div>
              </div>
               <div className="flex items-center justify-between p-4 bg-black/40 rounded-xl border border-white/5 opacity-50">
                 <div>
                    <div className="font-bold text-sm">Anthropic Claude 3.5 Sonnet</div>
                    <div className="text-xs text-zinc-500">Requires API Key</div>
                 </div>
                 <div className="text-xs text-zinc-600 bg-zinc-900 px-2 py-1 rounded">Disconnected</div>
              </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
