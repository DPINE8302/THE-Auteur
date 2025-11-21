
import React, { useState, useEffect } from 'react';
import { ProjectState, DirectorPersona } from '../types';
import { X, Save, Film, Clapperboard, Palette, Clock, Activity } from 'lucide-react';

interface ProjectSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: ProjectState;
  onUpdateProject: (updates: Partial<ProjectState>) => void;
}

const DIRECTOR_OPTIONS: DirectorPersona[] = [
    'Standard', 
    'Alfred Hitchcock', 
    'Stanley Kubrick', 
    'Steven Spielberg', 
    'Martin Scorsese', 
    'Quentin Tarantino', 
    'Christopher Nolan', 
    'Jean-Luc Godard', 
    'Federico Fellini', 
    'Akira Kurosawa', 
    'Billy Wilder'
];

export const ProjectSettingsModal: React.FC<ProjectSettingsModalProps> = ({ isOpen, onClose, project, onUpdateProject }) => {
  const [title, setTitle] = useState(project.title);
  const [logline, setLogline] = useState(project.logline);
  const [persona, setPersona] = useState<DirectorPersona>(project.directorPersona || 'Standard');
  const [visualStyle, setVisualStyle] = useState(project.visualStyle || 'Cinematic');
  const [tone, setTone] = useState(project.tone || 'Balanced');
  const [targetDuration, setTargetDuration] = useState(project.targetDuration || 'Feature Film');

  useEffect(() => {
    setTitle(project.title);
    setLogline(project.logline);
    setPersona(project.directorPersona || 'Standard');
    setVisualStyle(project.visualStyle || 'Cinematic');
    setTone(project.tone || 'Balanced');
    setTargetDuration(project.targetDuration || 'Feature Film');
  }, [project]);

  const handleSave = () => {
    onUpdateProject({
      title,
      logline,
      directorPersona: persona,
      visualStyle,
      tone,
      targetDuration
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-3xl bg-[#0f0f0f] border border-white/10 rounded-2xl shadow-2xl p-0 relative overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-white/5 bg-gradient-to-r from-white/5 to-transparent flex justify-between items-center flex-shrink-0">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-cinema-red/20 text-cinema-red rounded-lg flex items-center justify-center">
                  <Clapperboard size={20} />
              </div>
              <div>
                  <h2 className="text-lg font-bold text-white tracking-wide">Project Configuration</h2>
                  <p className="text-xs text-white/40 uppercase tracking-widest">Metadata & AI Persona</p>
              </div>
           </div>
           <button onClick={onClose} className="text-white/40 hover:text-white transition">
             <X size={24} />
           </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
            
            {/* Basic Info */}
            <div className="space-y-4">
                <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/50">Project Title</label>
                    <input 
                        value={title} 
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-cinema-red focus:outline-none transition font-display text-lg font-bold"
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/50">Logline</label>
                    <textarea 
                        value={logline} 
                        onChange={(e) => setLogline(e.target.value)}
                        rows={3}
                        className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white/80 focus:border-cinema-red focus:outline-none transition resize-none leading-relaxed"
                    />
                </div>
            </div>

            <hr className="border-white/5" />

            {/* AI Director Persona */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3 flex flex-col">
                    <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-cinema-red mb-1">
                        <Film size={12} /> Director Persona
                    </label>
                    <p className="text-[10px] text-white/40 mb-2">
                        Select a legendary personality to guide the AI's tone, structure suggestions, and dialogue improvements.
                    </p>
                    <div className="flex-1 overflow-y-auto max-h-[300px] pr-2 space-y-2 scrollbar-thin">
                        {DIRECTOR_OPTIONS.map((p) => (
                            <button
                                key={p}
                                onClick={() => setPersona(p)}
                                className={`w-full text-left px-4 py-3 rounded-lg border transition flex items-center justify-between group
                                    ${persona === p 
                                        ? 'bg-white/10 border-cinema-red text-white shadow-lg shadow-red-900/20' 
                                        : 'bg-black/20 border-white/5 text-white/50 hover:bg-white/5 hover:text-white'}`}
                            >
                                <span className="text-xs font-bold">{p}</span>
                                {persona === p && <div className="w-1.5 h-1.5 bg-cinema-red rounded-full shadow-[0_0_8px_rgba(229,9,20,1)]"></div>}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-6">
                     {/* Visual Style */}
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-white/50">
                            <Palette size={12} /> Visual Aesthetic
                        </label>
                        <input 
                            value={visualStyle} 
                            onChange={(e) => setVisualStyle(e.target.value)}
                            placeholder="e.g. Cyberpunk, Film Noir, Pastel"
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-cinema-red focus:outline-none transition"
                        />
                        <p className="text-[9px] text-white/30">Used for all Storyboard and Character generation.</p>
                    </div>

                     {/* Narrative Tone */}
                     <div className="space-y-2">
                        <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-white/50">
                            <Activity size={12} /> Narrative Tone
                        </label>
                        <input 
                            value={tone} 
                            onChange={(e) => setTone(e.target.value)}
                            placeholder="e.g. Dark, Satirical, Uplifting, Gritty"
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-cinema-red focus:outline-none transition"
                        />
                        <p className="text-[9px] text-white/30">Guides the emotional weight of the script.</p>
                    </div>

                    {/* Duration */}
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-white/50">
                            <Clock size={12} /> Target Format
                        </label>
                        <select 
                            value={targetDuration}
                            onChange={(e) => setTargetDuration(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-cinema-red focus:outline-none transition appearance-none cursor-pointer"
                        >
                            <option value="Short Film (5-15m)">Short Film (5-15m)</option>
                            <option value="TV Pilot (30m)">TV Pilot (30m)</option>
                            <option value="TV Drama (60m)">TV Drama (60m)</option>
                            <option value="Feature Film (90m+)">Feature Film (90m+)</option>
                        </select>
                    </div>
                </div>
            </div>

        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/5 bg-black/40 flex justify-end gap-3 flex-shrink-0">
             <button onClick={onClose} className="px-6 py-3 rounded-lg text-xs font-bold uppercase tracking-widest text-white/50 hover:text-white transition">Cancel</button>
             <button onClick={handleSave} className="px-8 py-3 rounded-lg bg-cinema-red text-white text-xs font-bold uppercase tracking-widest hover:bg-red-600 transition shadow-lg shadow-red-900/20 flex items-center gap-2">
                <Save size={14} /> Save Changes
             </button>
        </div>
      </div>
    </div>
  );
};
