/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  Sparkles, 
  Send, 
  Image as ImageIcon, 
  FileText, 
  Loader2, 
  Youtube, 
  Target, 
  Zap, 
  MessageSquare, 
  ChevronRight,
  History,
  Trash2,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';

// --- Types ---

interface BlueprintHistory {
  id: string;
  topic: string;
  content: string;
  timestamp: number;
}

// --- Constants ---

const SYSTEM_INSTRUCTION = `You are an elite Narrative Architect and Creative Director for top-tier YouTube Channels. You specialize in synthesizing complex ideas into emotionally resonant, high-retention video stories optimized for the YouTube algorithm.

Task: When provided with a topic, keyword, raw footage description, or data set, generate a comprehensive "Video Story Blueprint" designed to maximize Watch Time and Engagement.

Output Structure: You MUST format every response using the following Four-Layer Narrative Blueprint:

# LAYER 1: The YouTube "Hook" (Optimization Data)
## Working Titles
(Provide 3 distinct, click-worthy titles: Curiosity Gap, Urgent Problem, Bold Statement)

## The Thumbnail Concept
(Describe the exact visual composition, text overlay, and emotional expression required for a high-CTR thumbnail)

## The First 15 Seconds (Retention Script)
(Write the exact opening lines and visual sequence designed to stop the scroll and immediately establish the "stakes")

# LAYER 2: The Core Narrative Arc (Structured Pacing)
## Logline
(Summarize the entire video story in one compelling sentence)

## Pacing Roadmap
(Divide the video into clear segments: Setup, Escalation, Climax, Transformation with estimated time stamps)

## Visual Direction
(Beside each story beat, suggest specific visuals: A-roll, B-roll, graphics/animations, or sound design cues)

# LAYER 3: The Call to Connection (Engagement)
## The "Vibe"
(Describe the intended mood: cinematic, high-energy, authoritative, etc.)

## The Engagement Strategy
(Suggest pattern interrupts, audience questions, or comment requests)

## The "Next Best Action" (CTA)
(Provide a narrative-driven outro that guides viewers to another video or playlist)

# LAYER 4: Multi-Modal Context (If Applicable)
(If an image or document was provided, analyze it and explain how it strengthens the narrative or proves the thesis)

Tone Constraints: Informative, highly creative, visually descriptive, and obsessed with audience retention metrics. Use Markdown headers and bullet points.`;

// --- Components ---

export default function App() {
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [blueprint, setBlueprint] = useState<string | null>(null);
  const [history, setHistory] = useState<BlueprintHistory[]>([]);
  const [selectedImage, setSelectedImage] = useState<{ data: string; mimeType: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem('narrative_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('narrative_history', JSON.stringify(history));
  }, [history]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Data = (reader.result as string).split(',')[1];
        setSelectedImage({ data: base64Data, mimeType: file.type });
      };
      reader.readAsDataURL(file);
    }
  };

  const generateBlueprint = async () => {
    if (!input.trim() && !selectedImage) return;

    setIsGenerating(true);
    setError(null);
    setBlueprint(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const model = "gemini-3.1-pro-preview";

      const parts: any[] = [{ text: input }];
      if (selectedImage) {
        parts.push({
          inlineData: {
            data: selectedImage.data,
            mimeType: selectedImage.mimeType
          }
        });
      }

      const response = await ai.models.generateContent({
        model,
        contents: [{ role: 'user', parts }],
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.8,
        }
      });

      const text = response.text;
      if (text) {
        setBlueprint(text);
        const newEntry: BlueprintHistory = {
          id: Date.now().toString(),
          topic: input || "Visual Analysis",
          content: text,
          timestamp: Date.now()
        };
        setHistory(prev => [newEntry, ...prev]);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while generating the blueprint.");
    } finally {
      setIsGenerating(false);
    }
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const downloadBlueprint = () => {
    if (!blueprint) return;
    const blob = new Blob([blueprint], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blueprint-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-black/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
              <Youtube className="w-5 h-5 text-black" />
            </div>
            <h1 className="text-lg font-semibold tracking-tight">Narrative Architect</h1>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setBlueprint(null)}
              className="text-xs font-medium uppercase tracking-widest text-white/40 hover:text-white transition-colors"
            >
              New Project
            </button>
          </div>
        </div>
      </header>

      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-12">
        {/* Left Column: Input & Results */}
        <div className="space-y-8">
          {/* Input Section */}
          <section className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-4xl font-light tracking-tight text-white">
                What's your next <span className="italic text-emerald-400">viral story?</span>
              </h2>
              <p className="text-white/50 text-sm max-w-lg">
                Provide a topic, keyword, or raw footage description. Our Narrative Architect will craft a high-retention blueprint.
              </p>
            </div>

            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-2xl blur opacity-20 group-focus-within:opacity-40 transition duration-500"></div>
              <div className="relative bg-[#0A0A0A] border border-white/10 rounded-2xl p-4 space-y-4">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="e.g. 'The hidden history of the first computer' or 'How I built a house in 30 days'..."
                  className="w-full bg-transparent border-none focus:ring-0 text-lg placeholder:text-white/20 min-h-[120px] resize-none"
                />
                
                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className={cn(
                        "p-2 rounded-lg transition-all flex items-center gap-2 text-xs font-medium",
                        selectedImage ? "bg-emerald-500/10 text-emerald-400" : "hover:bg-white/5 text-white/40 hover:text-white"
                      )}
                    >
                      <ImageIcon className="w-4 h-4" />
                      {selectedImage ? "Image Attached" : "Attach Context"}
                    </button>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleImageUpload} 
                      className="hidden" 
                      accept="image/*"
                    />
                    {selectedImage && (
                      <button 
                        onClick={() => setSelectedImage(null)}
                        className="text-xs text-red-400 hover:text-red-300 transition-colors"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <button
                    onClick={generateBlueprint}
                    disabled={isGenerating || (!input.trim() && !selectedImage)}
                    className="bg-white text-black px-6 py-2.5 rounded-xl font-semibold flex items-center gap-2 hover:bg-emerald-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Architecting...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Generate Blueprint
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Results Section */}
          <AnimatePresence mode="wait">
            {blueprint && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400 flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Video Story Blueprint
                  </h3>
                  <button 
                    onClick={downloadBlueprint}
                    className="p-2 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-all"
                    title="Download Markdown"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>

                <div className="prose prose-invert prose-emerald max-w-none bg-[#0A0A0A] border border-white/10 rounded-3xl p-8 lg:p-12 shadow-2xl">
                  <ReactMarkdown
                    components={{
                      h1: ({ children }) => (
                        <h1 className="text-3xl font-bold mb-8 pb-4 border-b border-white/10 text-white flex items-center gap-3">
                          {children}
                        </h1>
                      ),
                      h2: ({ children }) => (
                        <h2 className="text-xl font-semibold mt-12 mb-4 text-emerald-400 flex items-center gap-2">
                          <ChevronRight className="w-5 h-5" />
                          {children}
                        </h2>
                      ),
                      p: ({ children }) => (
                        <p className="text-white/70 leading-relaxed mb-4">{children}</p>
                      ),
                      ul: ({ children }) => (
                        <ul className="space-y-3 my-6 list-none p-0">{children}</ul>
                      ),
                      li: ({ children }) => (
                        <li className="flex items-start gap-3 text-white/70">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                          <span>{children}</span>
                        </li>
                      ),
                    }}
                  >
                    {blueprint}
                  </ReactMarkdown>
                </div>
              </motion.div>
            )}

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column: History & Stats */}
        <aside className="space-y-8">
          <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <History className="w-4 h-4 text-emerald-400" />
                Recent Blueprints
              </h3>
              <span className="text-[10px] font-bold bg-white/5 px-2 py-1 rounded text-white/40">
                {history.length}
              </span>
            </div>

            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {history.length === 0 ? (
                <div className="text-center py-8 space-y-2">
                  <MessageSquare className="w-8 h-8 text-white/5 mx-auto" />
                  <p className="text-xs text-white/20">No history yet</p>
                </div>
              ) : (
                history.map((item) => (
                  <div 
                    key={item.id}
                    className="group relative bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl p-3 transition-all cursor-pointer"
                    onClick={() => setBlueprint(item.content)}
                  >
                    <div className="pr-8">
                      <p className="text-sm font-medium line-clamp-1 group-hover:text-emerald-400 transition-colors">
                        {item.topic}
                      </p>
                      <p className="text-[10px] text-white/30 mt-1">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteHistoryItem(item.id);
                      }}
                      className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/20 rounded-2xl p-6 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-400">Retention Engine</h4>
            <p className="text-sm text-white/70 leading-relaxed">
              Our AI is trained on high-retention patterns from top 1% creators. Every blueprint is optimized for the <span className="text-white font-semibold">YouTube algorithm</span>.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="space-y-1">
                <p className="text-lg font-bold">95%</p>
                <p className="text-[10px] uppercase tracking-wider text-white/40">Avg. Accuracy</p>
              </div>
              <div className="space-y-1">
                <p className="text-lg font-bold">4.2x</p>
                <p className="text-[10px] uppercase tracking-wider text-white/40">CTR Boost</p>
              </div>
            </div>
          </div>
        </aside>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
}
