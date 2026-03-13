"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { UploadCloud, File, X, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { useAppStore } from "@/lib/store";

export function FileUpload() {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "analyzing" | "completed">("idle");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addUploadEvent = useAppStore(state => state.addUploadEvent);
  const addNotification = useAppStore(state => state.addNotification);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleFileSelection = (selectedFile: File) => {
    // Check if PDF (simulated restriction)
    if (selectedFile.type !== "application/pdf") {
        alert("For the hackathon demo, please upload a PDF or dummy file ending in .pdf");
        return;
    }
    setFile(selectedFile);
    setStatus("idle");
  };

  const processFile = async () => {
    if (!file) return;

    // Simulate Upload (Fast)
    setStatus("uploading");
    await new Promise(r => setTimeout(r, 600));
    
    // Simulate Processing/Vectorizing (Fast)
    setStatus("analyzing");
    await new Promise(r => setTimeout(r, 800));
    
    // Done
    setStatus("completed");
    
    // Dispatch to global store (to update D3 timeline & graph) locally for fast UI
    addUploadEvent(file.name);
    addNotification(`File "${file.name}" indexed successfully`, "success");

    // Sync with MongoDB backend
    const activeProjectId = useAppStore.getState().activeProjectId;
    if (activeProjectId) {
         fetch(`/api/projects/${activeProjectId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "ADD_FILE", payload: { filename: file.name } })
         }).catch(e => console.error("Failed to sync file upload to DB", e));
    }
    
    // Auto reset
    setTimeout(() => {
        setFile(null);
        setStatus("idle");
    }, 2000);
  };

  return (
    <Card glass className="p-6 h-full flex flex-col relative overflow-hidden group">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
         <UploadCloud className="w-5 h-5 text-blue-500" /> Research Upload
      </h3>
      
      {!file ? (
        <div 
            className={`flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 text-center transition-all ${
                isDragging ? "border-blue-500 bg-blue-500/10" : "border-white/10 hover:border-white/20 hover:bg-white/5"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
        >
            <input 
                type="file" 
                accept="application/pdf" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileChange}
            />
            <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center mb-4 text-blue-400">
                <UploadCloud className="w-6 h-6" />
            </div>
            <p className="font-bold text-sm mb-1">Click or drag PDF to upload</p>
            <p className="text-xs text-zinc-500 font-mono">Max size: 50MB. OCR applied automatically.</p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-center">
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-4 mb-6">
                <div className="p-3 bg-red-500/20 text-red-400 rounded-lg">
                    <File className="w-6 h-6" />
                </div>
                <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-bold truncate">{file.name}</p>
                    <p className="text-xs text-zinc-500 font-mono">{(file.size / 1024 / 1024).toFixed(2)} MB • PDF Document</p>
                </div>
                {status === "idle" && (
                    <button onClick={() => setFile(null)} className="text-zinc-500 hover:text-white p-1">
                        <X className="w-5 h-5"/>
                    </button>
                )}
            </div>

            <Button 
                variant={status === "completed" ? "glass" : "primary"} 
                className="w-full relative overflow-hidden" 
                onClick={processFile}
                disabled={status !== "idle"}
            >
               <AnimatePresence mode="popLayout">
                 {status === "idle" && <motion.span key="idle" initial={{y:20, opacity:0}} animate={{y:0, opacity:1}} exit={{y:-20, opacity:0}}>Analyze & Extract Insights</motion.span>}
                 {status === "uploading" && <motion.span key="up" initial={{y:20, opacity:0}} animate={{y:0, opacity:1}} exit={{y:-20, opacity:0}} className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin"/> Uploading encrypted chunk...</motion.span>}
                 {status === "analyzing" && <motion.span key="an" initial={{y:20, opacity:0}} animate={{y:0, opacity:1}} exit={{y:-20, opacity:0}} className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-purple-400 animate-pulse"/> Vectorizing Semantic Data...</motion.span>}
                 {status === "completed" && <motion.span key="done" initial={{y:20, opacity:0}} animate={{y:0, opacity:1}} exit={{y:-20, opacity:0}} className="flex items-center gap-2 text-green-400"><CheckCircle2 className="w-4 h-4"/> Knowledge Graph Updated</motion.span>}
               </AnimatePresence>
                
                {/* Progress Bar Background */}
                {(status === "uploading" || status === "analyzing") && (
                    <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: status === "uploading" ? "50%" : "95%" }}
                        transition={{ duration: status === "uploading" ? 1.5 : 2 }}
                        className="absolute left-0 top-0 bottom-0 bg-white/20"
                    />
                )}
            </Button>
        </div>
      )}
    </Card>
  );
}
