"use client";

import { useAppStore } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export function Toaster() {
  const notifications = useAppStore(state => state.notifications);
  const removeNotification = useAppStore(state => state.removeNotification);

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.9 }}
            className="pointer-events-auto"
          >
            <div className={`
              min-w-[300px] p-4 rounded-xl border backdrop-blur-xl shadow-2xl flex items-center justify-between gap-4
              ${n.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 
                n.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-400' : 
                'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'}
            `}>
              <div className="flex items-center gap-3">
                {n.type === 'success' && <CheckCircle2 className="w-5 h-5" />}
                {n.type === 'error' && <AlertCircle className="w-5 h-5" />}
                {n.type === 'info' && <Info className="w-5 h-5" />}
                <p className="text-sm font-medium font-mono">{n.message}</p>
              </div>
              <button 
                onClick={() => removeNotification(n.id)}
                className="text-white/20 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
