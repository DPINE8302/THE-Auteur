import React, { useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';

interface BeatSheetModalProps {
  isOpen: boolean;
  initialPremise: string;
  isGenerating: boolean;
  onClose: () => void;
  onGenerate: (premise: string) => void;
}

export const BeatSheetModal: React.FC<BeatSheetModalProps> = ({
  isOpen,
  initialPremise,
  isGenerating,
  onClose,
  onGenerate
}) => {
  const [premise, setPremise] = useState(initialPremise);

  useEffect(() => {
    if (isOpen) setPremise(initialPremise);
  }, [initialPremise, isOpen]);

  if (!isOpen) return null;

  const trimmedPremise = premise.trim();

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-xl bg-[#0f0f0f] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-white/5 bg-white/[0.03] flex items-center justify-between">
          <div>
            <h2 className="text-white text-sm font-bold uppercase tracking-[0.18em]">Generate Beat Sheet</h2>
            <p className="text-white/40 text-xs mt-1">Replace the scene list with a structured sequence.</p>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white transition" disabled={isGenerating}>
            <X size={20} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <label className="block">
            <span className="text-[10px] text-white/50 uppercase tracking-widest font-bold">Premise</span>
            <textarea
              value={premise}
              onChange={(event) => setPremise(event.target.value)}
              rows={6}
              className="mt-2 w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white/80 focus:border-cinema-red focus:outline-none transition resize-none leading-relaxed"
              placeholder="Describe the story, twist, structure, or exact sequence you want..."
              disabled={isGenerating}
              autoFocus
            />
          </label>

          <div className="bg-white/[0.03] border border-white/5 rounded-xl p-3">
            <p className="text-[11px] text-white/40 leading-relaxed">
              This rewrites the scene outline but keeps your project title, cast, visual style, and AI persona.
            </p>
          </div>
        </div>

        <div className="p-5 border-t border-white/5 bg-black/30 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isGenerating}
            className="px-5 py-3 rounded-lg text-xs font-bold uppercase tracking-widest text-white/45 hover:text-white transition disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            onClick={() => trimmedPremise && onGenerate(trimmedPremise)}
            disabled={!trimmedPremise || isGenerating}
            className="px-6 py-3 rounded-lg bg-cinema-red text-white text-xs font-bold uppercase tracking-widest hover:bg-red-600 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Sparkles size={14} className={isGenerating ? 'animate-spin' : ''} />
            {isGenerating ? 'Generating' : 'Generate'}
          </button>
        </div>
      </div>
    </div>
  );
};
