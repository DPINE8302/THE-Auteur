import React, { useCallback, useState, useRef, useEffect } from 'react';
import { Scene } from '../types';
import { Sparkles, X, MonitorPlay, Hash, Save, FileText, Maximize2, Minimize2, ChevronDown, Wand2 } from 'lucide-react';
import { generateDialogueVariations, proofreadScript } from '../services/geminiService';

interface ScriptEditorProps {
  scene: Scene;
  onUpdate: (newContent: string) => void;
  onGenerateVisual: (selection: string) => void;
  onSaveProject: () => void;
  onExportPDF: (scope: 'scene' | 'project') => void;
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
  onRequireApiKey: () => boolean;
}

export const ScriptEditor: React.FC<ScriptEditorProps> = ({
  scene,
  onUpdate,
  onGenerateVisual,
  onSaveProject,
  onExportPDF,
  isFocusMode,
  onToggleFocusMode,
  onRequireApiKey
}) => {
  const [improvLoading, setImprovLoading] = useState(false);
  const [improvOptions, setImprovOptions] = useState<string[]>([]);
  const [showImprov, setShowImprov] = useState(false);
  const [selectionRange, setSelectionRange] = useState<{ start: number, end: number } | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isProofreading, setIsProofreading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea logic
  useEffect(() => {
    if (textareaRef.current) {
      // Reset height to allow shrinking
      textareaRef.current.style.height = 'auto';
      // Set to scrollHeight to fit content
      textareaRef.current.style.height = `${Math.max(800, textareaRef.current.scrollHeight)}px`;
    }
  }, [scene.content]);

  const handleTextSelect = useCallback((e: React.SyntheticEvent<HTMLTextAreaElement>) => {
    const target = e.target as HTMLTextAreaElement;
    if (target.selectionStart !== target.selectionEnd) {
      setSelectionRange({ start: target.selectionStart, end: target.selectionEnd });
    } else {
      setSelectionRange(null);
    }
  }, []);

  const handleImprov = async () => {
    if (!onRequireApiKey()) return;
    if (!selectionRange) return;
    const text = scene.content.substring(selectionRange.start, selectionRange.end);
    if (!text.trim()) return;

    setImprovLoading(true);
    setShowImprov(true);

    const variations = await generateDialogueVariations(text, scene.header);
    setImprovOptions(variations);
    setImprovLoading(false);
  };

  const applyVariation = (variation: string) => {
    if (!selectionRange) return;
    const before = scene.content.substring(0, selectionRange.start);
    const after = scene.content.substring(selectionRange.end);
    onUpdate(before + variation + after);
    setShowImprov(false);
    setImprovOptions([]);
  };

  const handleProofread = async () => {
    if (!onRequireApiKey()) return;
    setIsProofreading(true);
    try {
      const correctedContent = await proofreadScript(scene.content, 'scene');
      onUpdate(correctedContent);
    } finally {
      setIsProofreading(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col relative bg-[#1a1a1a] overflow-hidden">

      {/* Info Bar */}
      <div className={`absolute left-6 flex items-center gap-3 z-10 pointer-events-none opacity-50 transition-all duration-500 ${isFocusMode ? 'top-6' : 'top-20'}`}>
        <div className="flex items-center gap-2 text-xs font-bold text-white/60 uppercase tracking-widest">
          <Hash size={12} /> Scene {scene.act}
        </div>
      </div>

      {/* Persistent Toolbar */}
      <div className={`absolute right-6 flex items-center gap-2 z-20 transition-all duration-500 ${isFocusMode ? 'top-6' : 'top-20'}`}>

        {/* Focus Mode Toggle */}
        <button
          onClick={onToggleFocusMode}
          className="flex items-center justify-center w-10 h-10 bg-black/40 hover:bg-white text-white/60 hover:text-black rounded-full backdrop-blur-md transition border border-white/5 hover:border-transparent group"
          title={isFocusMode ? "Exit Focus Mode" : "Enter Focus Mode"}
        >
          {isFocusMode ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>

        <div className="h-6 w-px bg-white/10 mx-2"></div>

        <button
          onClick={onSaveProject}
          className="flex items-center gap-2 bg-black/40 hover:bg-cinema-red text-white/60 hover:text-white px-6 py-3 rounded-full backdrop-blur-md transition border border-white/5 hover:border-transparent group"
          title="Save Project"
        >
          <Save size={14} />
          <span className="text-[10px] font-bold uppercase tracking-widest">Save</span>
        </button>

        <button
          onClick={handleProofread}
          disabled={isProofreading}
          className="flex items-center gap-2 bg-black/40 hover:bg-purple-600 text-white/60 hover:text-white px-6 py-3 rounded-full backdrop-blur-md transition border border-white/5 hover:border-transparent group disabled:opacity-50 disabled:cursor-not-allowed"
          title="Proofread & Format"
        >
          {isProofreading ? (
            <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
          ) : (
            <Wand2 size={14} />
          )}
          <span className="text-[10px] font-bold uppercase tracking-widest">Proofread</span>
        </button>

        <div className="relative">
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="flex items-center gap-2 bg-black/40 hover:bg-white text-white/60 hover:text-black px-6 py-3 rounded-full backdrop-blur-md transition border border-white/5 hover:border-transparent group"
            title="Export Options"
          >
            <FileText size={14} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Export</span>
            <ChevronDown size={12} />
          </button>

          {showExportMenu && (
            <div className="absolute top-full right-0 mt-2 w-48 glass-card rounded-xl overflow-hidden animate-fade-in z-50 border border-white/10 shadow-2xl">
              <button
                onClick={() => { onExportPDF('scene'); setShowExportMenu(false); }}
                className="w-full text-left px-4 py-3 text-xs text-white/70 hover:text-white hover:bg-white/10 transition flex items-center gap-2"
              >
                <FileText size={14} /> Current Scene
              </button>
              <button
                onClick={() => { onExportPDF('project'); setShowExportMenu(false); }}
                className="w-full text-left px-4 py-3 text-xs text-white/70 hover:text-white hover:bg-white/10 transition flex items-center gap-2 border-t border-white/5"
              >
                <FileText size={14} /> Full Script
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Action Toolbar */}
      {(selectionRange) && (
        <div className={`absolute right-10 z-30 animate-scale-in transition-all duration-500 ${isFocusMode ? 'top-24' : 'top-24'}`}>
          <div className="flex flex-col gap-2">
            <button
              onClick={handleImprov}
              className="bg-cinema-red text-white p-3 rounded-full shadow-lg hover:scale-110 transition shadow-red-900/40"
              title="AI Improve"
            >
              <Sparkles size={18} />
            </button>
            <button
              onClick={() => {
                const text = scene.content.substring(selectionRange.start, selectionRange.end);
                onGenerateVisual(text);
              }}
              className="bg-white text-black p-3 rounded-full shadow-lg hover:scale-110 transition"
              title="Visualize"
            >
              <MonitorPlay size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Improv Popover */}
      {showImprov && (
        <div className={`absolute right-24 w-80 glass-card rounded-xl z-30 overflow-hidden animate-fade-in border-none transition-all duration-500 ${isFocusMode ? 'top-20' : 'top-20'}`}>
          <div className="bg-black/60 p-3 flex justify-between items-center border-b border-white/5">
            <span className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <Sparkles size={12} className="text-cinema-red" /> Variations
            </span>
            <button onClick={() => setShowImprov(false)} className="text-white/40 hover:text-white">
              <X size={14} />
            </button>
          </div>
          <div className="p-2 max-h-80 overflow-y-auto">
            {improvLoading ? (
              <div className="p-8 text-center">
                <div className="inline-block w-4 h-4 border-2 border-white/10 border-t-cinema-red rounded-full animate-spin mb-2"></div>
              </div>
            ) : (
              improvOptions.map((opt, idx) => (
                <div
                  key={idx}
                  onClick={() => applyVariation(opt)}
                  className="p-3 mb-2 bg-white/5 hover:bg-white/10 rounded-lg cursor-pointer transition group"
                >
                  <p className="text-xs text-gray-300 font-script leading-relaxed group-hover:text-white">{opt}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Editor Canvas - Main Scroll Container */}
      <div className={`flex-1 overflow-y-auto flex justify-center relative bg-[#111] transition-all duration-500 ${isFocusMode ? 'pt-24 pb-32' : 'pt-36 pb-32'}`}>
        <div className={`w-full max-w-3xl px-8 transition-all duration-500 ${isFocusMode ? 'scale-105' : 'scale-100'}`}>
          {/* Paper Container - Height grows with textarea */}
          <div className="min-h-[900px] h-auto bg-[#f5f5f5] text-[#111] p-[1in] relative font-script text-[12pt] leading-normal rounded-sm shadow-2xl">
            <textarea
              ref={textareaRef}
              className="w-full overflow-hidden resize-none focus:outline-none bg-transparent selection:bg-[#ffb3b3] selection:text-black block"
              value={scene.content}
              onChange={(e) => onUpdate(e.target.value)}
              onSelect={handleTextSelect}
              placeholder="SCENE HEADER..."
              spellCheck={false}
              style={{ minHeight: '800px' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
