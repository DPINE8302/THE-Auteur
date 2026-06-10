import React, { useState, useRef } from 'react';
import { SavedProject } from '../types';
import { Film, Sparkles, Clock, ArrowRight, Plus, FileJson, Play, Disc, Settings } from 'lucide-react';
import { APP_VERSION } from '../version';

interface LandingPageProps {
  savedProjects: SavedProject[];
  onCreateProject: (concept: string, model: string) => void;
  onLoadProject: (projectId: string) => void;
  onOpenFile: (file: File) => void;
  isGenerating: boolean;
  onOpenSettings: () => void;
  onOpenSampleProject: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  savedProjects,
  onCreateProject,
  onLoadProject,
  onOpenFile,
  isGenerating,
  onOpenSettings,
  onOpenSampleProject
}) => {
  const [concept, setConcept] = useState('');
  const [selectedModel, setSelectedModel] = useState('gemini-3.5-flash');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && concept.trim()) {
      onCreateProject(concept, selectedModel);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onOpenFile(file);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Helper to generate a deterministic gradient for project cards
  const getGradient = (id: string) => {
    const colors = [
      'from-orange-900/80 to-black',
      'from-blue-900/80 to-black',
      'from-purple-900/80 to-black',
      'from-red-900/80 to-black',
      'from-emerald-900/80 to-black'
    ];
    const index = id.charCodeAt(id.length - 1) % colors.length;
    return colors[index];
  };

  return (
    <div className="w-full h-screen bg-cinema-950 flex flex-col overflow-y-auto overflow-x-hidden relative font-ui text-white">

      {/* Atmospheric Background */}
      <div className="absolute inset-0 bg-cinema-gradient z-0 fixed"></div>
      {/* Red Glow spot */}
      <div className="absolute top-[-10%] right-[10%] w-[800px] h-[800px] bg-cinema-red/10 blur-[150px] rounded-full pointer-events-none mix-blend-screen fixed"></div>

      {/* Top Nav */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-8 py-8 flex justify-between items-center opacity-0 animate-fade-in flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-cinema-red rounded flex items-center justify-center shadow-[0_0_20px_rgba(229,9,20,0.5)]">
            <Film className="text-white w-4 h-4 fill-current" />
          </div>
          <span className="font-bold tracking-[0.2em] text-sm">AUTEUR.AI</span>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onOpenSettings}
            className="flex items-center justify-center w-8 h-8 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition backdrop-blur-md text-white/60 hover:text-white"
            title="Settings"
          >
            <Settings size={14} />
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-xs font-bold tracking-wide transition backdrop-blur-md"
          >
            <FileJson size={12} /> <span className="hidden sm:inline">OPEN LOCAL</span>
            <input type="file" accept=".json,.auteur" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col justify-center items-start max-w-7xl mx-auto px-8 w-full py-10">

        {/* Hero Section */}
        <div className="max-w-3xl mb-16 animate-slide-up">
          <h1 className="text-5xl md:text-[7rem] leading-[0.85] font-black tracking-tighter text-white mb-6 text-shadow-lg">
            DIRECT<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/50">YOUR VISION</span>
          </h1>
          <p className="text-base md:text-lg text-white/60 max-w-xl leading-relaxed font-light">
            The AI co-pilot for filmmakers. From synapse to cinema, generate scripts, storyboards, and production bibles in seconds.
          </p>
        </div>

        {/* Interactive Input */}
        <div className="w-full max-w-2xl mb-20 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-cinema-red/20 to-purple-500/20 blur-xl opacity-0 group-hover:opacity-100 transition duration-700 rounded-2xl"></div>
            <div className="relative flex flex-col md:flex-row items-center bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl transition-all duration-300 focus-within:border-white/30 focus-within:bg-black/60">
              <div className="hidden md:block pl-4 text-cinema-red">
                {isGenerating ? <Sparkles className="animate-spin w-6 h-6" /> : <Disc className="w-6 h-6 animate-spin-slow" />}
              </div>
              <input
                type="text"
                value={concept}
                onChange={(e) => setConcept(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isGenerating}
                placeholder="What masterpiece are we creating today?"
                className="w-full bg-transparent text-lg md:text-xl text-white px-4 py-4 focus:outline-none placeholder-white/20 font-light tracking-wide"
                autoFocus
              />
              <div className="flex items-center gap-3 pr-2 w-full md:w-auto justify-end mt-2 md:mt-0">
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="bg-white/5 text-xs text-white/60 border border-white/5 rounded px-2 py-1.5 focus:outline-none hover:bg-white/10 transition cursor-pointer"
                >
                  <option value="gemini-3.5-flash">FLASH 3.5</option>
                  <option value="gemini-3.1-pro-preview">PRO 3.1 (Deep Reasoning)</option>
                  <option value="gemini-3.1-flash-lite">FLASH-LITE 3.1</option>
                </select>
                <button
                  onClick={() => concept.trim() && onCreateProject(concept, selectedModel)}
                  disabled={!concept.trim() || isGenerating}
                  className="w-12 h-12 bg-white text-black rounded-xl flex items-center justify-center hover:scale-105 transition disabled:opacity-50 disabled:scale-100 flex-shrink-0"
                >
                  <ArrowRight size={24} />
                </button>
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-white/35">
            <button
              onClick={onOpenSampleProject}
              className="text-white/55 hover:text-white transition underline decoration-white/20 underline-offset-4"
            >
              Explore sample project
            </button>
            <span className="hidden sm:inline">/</span>
            <button
              onClick={() => onCreateProject('', selectedModel)}
              className="text-white/55 hover:text-white transition underline decoration-white/20 underline-offset-4"
            >
              Start blank script
            </button>
            <span className="text-white/25">No API key needed for either.</span>
          </div>
        </div>

        {/* Saved Projects Carousel */}
        <div className="w-full animate-slide-up pb-10" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-bold text-white/40 uppercase tracking-[0.2em] flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-cinema-red rounded-full"></span> Recent Drafts
            </h3>
          </div>

          <div className="flex gap-6 overflow-x-auto pb-12 scrollbar-hide mask-linear-fade">
            {/* Instant New Project Card */}
            <button
              onClick={() => onCreateProject("", selectedModel)}
              className="flex-shrink-0 w-64 aspect-[2/3] border border-dashed border-white/10 hover:border-white/30 rounded-xl flex flex-col items-center justify-center gap-4 group transition hover:bg-white/5"
            >
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-white/30 group-hover:text-white group-hover:scale-110 transition">
                <Plus size={24} />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-white/30 group-hover:text-white transition">Blank Script</span>
            </button>

            {savedProjects.map((p) => (
              <div
                key={p.id}
                onClick={() => onLoadProject(p.id)}
                className="flex-shrink-0 w-64 aspect-[2/3] relative group cursor-pointer rounded-xl overflow-hidden border border-white/5 shadow-2xl transition-transform duration-500 hover:-translate-y-2 hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.7)]"
              >
                {/* Poster Gradient Background */}
                <div className={`absolute inset-0 bg-gradient-to-br ${getGradient(p.id)} opacity-60 group-hover:opacity-80 transition duration-500`}></div>

                {/* Content */}
                <div className="absolute inset-0 p-6 flex flex-col justify-end bg-gradient-to-t from-black via-black/40 to-transparent">
                  <h3 className="text-2xl font-black text-white leading-tight mb-2 line-clamp-2 uppercase tracking-tight group-hover:text-cinema-red transition-colors">{p.title}</h3>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-1.5 py-0.5 bg-white/10 border border-white/10 rounded text-[10px] font-bold uppercase tracking-wider text-white/80">{p.genre}</span>
                  </div>
                  <p className="text-xs text-white/60 line-clamp-3 font-light mb-4 leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0">
                    {p.logline}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-white/30 pt-4 border-t border-white/10">
                    <Clock size={10} />
                    <span>{new Date(p.lastModified).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Play Icon Overlay */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition duration-300 scale-50 group-hover:scale-100">
                  <div className="w-16 h-16 bg-cinema-red/90 rounded-full flex items-center justify-center shadow-lg backdrop-blur-sm">
                    <Play size={24} fill="white" className="ml-1 text-white" />
                  </div>
                </div>
              </div>
            ))}

            {savedProjects.length === 0 && (
              <button
                onClick={onOpenSampleProject}
                className="flex-shrink-0 w-64 aspect-[2/3] rounded-xl border border-white/10 bg-white/[0.03] p-6 text-left hover:bg-white/[0.06] hover:border-white/20 transition"
              >
                <div className="h-full flex flex-col justify-between">
                  <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white/60">
                    <Play size={16} fill="currentColor" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white leading-tight mb-3 uppercase tracking-tight">Sample Draft</h3>
                    <p className="text-xs text-white/50 leading-relaxed font-light">
                      Open a ready-made thriller project and explore the workspace before connecting Gemini.
                    </p>
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Credit */}
        <div className="w-full flex flex-col justify-center items-center pb-8 animate-fade-in opacity-40 gap-2">
          <p className="text-[10px] text-white/30 uppercase tracking-[0.3em] font-medium">
            Credits: Wiqnnc_
          </p>
          <p className="text-[9px] text-white/20 font-mono">
            v{APP_VERSION}
          </p>
        </div>

        {/* Loading Overlay */}
        {isGenerating && (
          <div className="absolute inset-0 bg-black/90 backdrop-blur-3xl flex flex-col items-center justify-center z-50 animate-fade-in fixed">
            <div className="relative">
              <div className="w-20 h-20 rounded-full border-2 border-white/10 border-t-cinema-red animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles size={24} className="text-cinema-red animate-pulse" />
              </div>
            </div>
            <span className="mt-8 text-sm font-bold tracking-[0.3em] text-white/80 animate-pulse">CONSTRUCTING REALITY...</span>
            <span className="mt-2 text-xs text-white/40 max-w-xs text-center">Analyzing concept, generating beats, and casting archetypes. This may take up to 30 seconds.</span>
          </div>
        )}

      </div>
    </div>
  );
};
