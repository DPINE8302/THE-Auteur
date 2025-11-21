
import React, { useState } from 'react';
import { Scene, Character } from '../types';
import { Film, Plus, Trash2, User, Download, X, Sparkles, Grid, List, Settings, SlidersHorizontal } from 'lucide-react';
import { APP_VERSION } from '../version';

interface NavPanelProps {
    scenes: Scene[];
    characters: Character[];
    activeSceneId: string | null;
    onSelectScene: (id: string) => void;
    onAddScene: () => void;
    onDeleteScene: (id: string) => void;
    onGenerateStructure: () => void;
    onClose: () => void;
    onExitProject: () => void;
    onUpdateCharacter: (char: Character) => void;
    onAddCharacter: () => void;
    onDeleteCharacter: (id: string) => void;
    onGenerateCharImage: (char: Character) => void;
    onSaveProject: () => void;
    isGeneratingImage: boolean;
    onOpenSettings: () => void;
    onOpenProjectSettings: () => void;
}

export const NavPanel: React.FC<NavPanelProps> = ({
    scenes,
    characters,
    activeSceneId,
    onSelectScene,
    onAddScene,
    onDeleteScene,
    onGenerateStructure,
    onExitProject,
    onUpdateCharacter,
    onAddCharacter,
    onDeleteCharacter,
    onGenerateCharImage,
    onSaveProject,
    isGeneratingImage,
    onOpenSettings,
    onOpenProjectSettings
}) => {
    const [editingChar, setEditingChar] = useState<Character | null>(null);
    const [tab, setTab] = useState<'SCENES' | 'CAST'>('SCENES');

    const handleSaveChar = () => {
        if (editingChar) {
            onUpdateCharacter(editingChar);
            setEditingChar(null);
        }
    };

    return (
        <div className="h-full flex flex-col glass-panel rounded-2xl overflow-hidden shadow-2xl relative">

            {/* Header */}
            <div className="h-16 flex items-center justify-between px-5 bg-gradient-to-b from-white/5 to-transparent border-b border-white/5">
                <div className="flex items-center gap-3 text-white group cursor-pointer" onClick={onExitProject}>
                    <div className="w-8 h-8 bg-cinema-red rounded flex items-center justify-center shadow-lg shadow-red-900/20 group-hover:scale-105 transition">
                        <Film size={16} className="text-white" />
                    </div>
                    <div className="flex flex-col">
                        <span className="font-bold text-xs tracking-widest">PROJECT</span>
                        <span className="text-[8px] text-white/40 uppercase tracking-widest group-hover:text-white/80">Back to Home</span>
                    </div>
                </div>
            </div>

            {/* Tab Switcher - Pill Style */}
            <div className="px-4 mt-4 mb-2">
                <div className="flex p-1 bg-black/40 rounded-lg border border-white/5">
                    <button
                        onClick={() => setTab('SCENES')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md transition-all text-[10px] font-bold uppercase tracking-widest
                    ${tab === 'SCENES' ? 'bg-white/10 text-white shadow-sm' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                    >
                        <List size={12} /> Scenes
                    </button>
                    <button
                        onClick={() => setTab('CAST')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md transition-all text-[10px] font-bold uppercase tracking-widest
                    ${tab === 'CAST' ? 'bg-white/10 text-white shadow-sm' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                    >
                        <Grid size={12} /> Cast
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto py-2 px-3 scrollbar-thin">

                {tab === 'SCENES' && (
                    <div className="space-y-1">
                        {scenes.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-40 text-center px-4">
                                <Sparkles className="text-white/20 mb-3" size={24} />
                                <p className="text-[10px] text-white/40 mb-3 uppercase tracking-widest">Script Empty</p>
                                <button onClick={onGenerateStructure} className="text-[10px] font-bold bg-cinema-red text-white px-4 py-2 rounded hover:bg-red-600 transition">
                                    GENERATE BEATS
                                </button>
                            </div>
                        ) : (
                            scenes.map((scene, index) => (
                                <div
                                    key={scene.id}
                                    onClick={() => onSelectScene(scene.id)}
                                    className={`group flex items-start p-3 rounded-lg cursor-pointer border transition-all duration-200
                                ${activeSceneId === scene.id
                                            ? 'bg-white/10 border-cinema-red/40 shadow-lg'
                                            : 'bg-transparent border-transparent hover:bg-white/5 hover:border-white/5'}`}
                                >
                                    <div className={`text-xs font-bold font-mono mr-3 mt-0.5 w-6 flex-shrink-0 ${activeSceneId === scene.id ? 'text-cinema-red' : 'text-white/30'}`}>
                                        {String(index + 1).padStart(2, '0')}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className={`text-sm font-bold leading-tight truncate ${activeSceneId === scene.id ? 'text-white' : 'text-white/60 group-hover:text-white'}`}>
                                            {scene.header || 'UNTITLED SCENE'}
                                        </h4>
                                        <p className="text-[10px] text-white/30 truncate mt-1 font-light tracking-wide">
                                            ACT {scene.act} • {scene.intensity?.toUpperCase()}
                                        </p>
                                    </div>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onDeleteScene(scene.id); }}
                                        className="opacity-0 group-hover:opacity-100 p-2 text-white/40 hover:text-red-500 transition"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))
                        )}
                        <button
                            onClick={onAddScene}
                            className="w-full mt-4 py-4 border border-dashed border-white/10 rounded-xl text-[10px] uppercase tracking-widest font-bold text-white/40 hover:text-white hover:border-white/30 hover:bg-white/5 transition flex items-center justify-center gap-2 group"
                        >
                            <Plus size={14} className="group-hover:scale-110 transition" /> Add Scene
                        </button>
                    </div>
                )}

                {tab === 'CAST' && (
                    <div className="grid grid-cols-2 gap-3 pb-4">
                        {characters.map((char) => (
                            <div
                                key={char.id}
                                onClick={() => setEditingChar(char)}
                                className="aspect-[3/4] relative rounded-lg overflow-hidden group cursor-pointer border border-white/5 bg-black/40 hover:border-white/30 transition shadow-lg"
                            >
                                {char.avatarUrl ? (
                                    <img src={char.avatarUrl} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition duration-500 group-hover:scale-105" />
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center text-white/20 gap-2">
                                        <User size={20} />
                                        <span className="text-[8px] uppercase tracking-widest">No Image</span>
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent p-3 flex flex-col justify-end">
                                    <p className="text-[10px] font-bold text-white truncate leading-none mb-0.5">{char.name}</p>
                                    <p className="text-[8px] text-white/50 truncate font-light">{char.archetype}</p>
                                </div>
                            </div>
                        ))}
                        <button
                            onClick={onAddCharacter}
                            className="aspect-[3/4] rounded-lg border border-dashed border-white/10 flex flex-col items-center justify-center text-white/30 hover:text-white hover:border-white/30 hover:bg-white/5 transition gap-2 group"
                        >
                            <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-black transition">
                                <Plus size={14} />
                            </div>
                            <span className="text-[8px] font-bold uppercase tracking-widest">Add Cast</span>
                        </button>
                    </div>
                )}
            </div>

            <div className="p-4 border-t border-white/5 bg-black/20 backdrop-blur-sm space-y-2">
                <button onClick={onOpenProjectSettings} className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-[0.15em] transition border border-white/5 hover:border-white/20 group">
                    <SlidersHorizontal size={12} className="group-hover:rotate-180 transition duration-500" /> Project Config
                </button>
                <div className="grid grid-cols-2 gap-2">
                    <button onClick={onSaveProject} className="flex items-center justify-center gap-2 text-white/30 hover:text-white py-2 rounded-lg text-[9px] font-bold uppercase tracking-widest transition group border border-white/5 hover:bg-white/5">
                        <Download size={10} /> Export
                    </button>
                    <button onClick={onOpenSettings} className="flex items-center justify-center gap-2 text-white/30 hover:text-white py-2 rounded-lg text-[9px] font-bold uppercase tracking-widest transition group border border-white/5 hover:bg-white/5">
                        <Settings size={10} className="group-hover:rotate-45 transition" /> API Key
                    </button>
                </div>
                <div className="flex justify-center pt-1">
                    <span className="text-[8px] text-white/10 font-mono">v{APP_VERSION}</span>
                </div>
            </div>

            {/* Character Modal */}
            {editingChar && (
                <div className="absolute inset-0 z-50 bg-cinema-900/95 backdrop-blur-xl flex flex-col animate-fade-in">
                    <div className="flex justify-between items-center p-5 border-b border-white/5">
                        <h3 className="text-xs font-bold text-white uppercase tracking-[0.2em] border-l-2 border-cinema-red pl-3">Casting</h3>
                        <button onClick={() => setEditingChar(null)} className="text-white/40 hover:text-white transition">
                            <X size={18} />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-5 scrollbar-hide">
                        <div className="flex flex-col items-center mb-8">
                            <div className="w-32 h-32 rounded-full overflow-hidden relative group ring-2 ring-white/10 shadow-2xl mb-4">
                                {editingChar.avatarUrl ? (
                                    <img src={editingChar.avatarUrl} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-white/5 flex items-center justify-center text-white/20">
                                        <User size={40} />
                                    </div>
                                )}
                                <button
                                    onClick={() => onGenerateCharImage(editingChar)}
                                    disabled={isGeneratingImage}
                                    className="absolute inset-0 bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition text-white gap-2"
                                >
                                    {isGeneratingImage ? <Sparkles size={20} className="animate-spin text-cinema-red" /> : <Sparkles size={20} />}
                                    <span className="text-[8px] font-bold uppercase tracking-widest">Generate AI</span>
                                </button>
                            </div>
                            <p className="text-[10px] text-white/40 uppercase tracking-widest">Click image to generate</p>
                        </div>

                        <div className="space-y-5">
                            <div className="space-y-2">
                                <label className="text-[9px] uppercase tracking-widest text-white/50 font-bold">Name</label>
                                <input
                                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-3 text-sm text-white focus:border-cinema-red focus:outline-none transition placeholder-white/20"
                                    value={editingChar.name}
                                    onChange={(e) => setEditingChar({ ...editingChar, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[9px] uppercase tracking-widest text-white/50 font-bold">Archetype</label>
                                <input
                                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-3 text-sm text-white focus:border-cinema-red focus:outline-none transition placeholder-white/20"
                                    value={editingChar.archetype}
                                    onChange={(e) => setEditingChar({ ...editingChar, archetype: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[9px] uppercase tracking-widest text-white/50 font-bold">Visuals</label>
                                <textarea
                                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-3 text-sm text-white focus:border-cinema-red focus:outline-none transition resize-none placeholder-white/20 leading-relaxed"
                                    rows={4}
                                    value={editingChar.description}
                                    onChange={(e) => setEditingChar({ ...editingChar, description: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="p-5 border-t border-white/5 flex gap-3 bg-black/20">
                        <button
                            onClick={() => {
                                if (confirm('Delete character?')) {
                                    onDeleteCharacter(editingChar.id);
                                    setEditingChar(null);
                                }
                            }}
                            className="p-3 bg-red-900/20 text-red-500 hover:bg-red-900/40 rounded-lg transition border border-transparent hover:border-red-900/50"
                        >
                            <Trash2 size={18} />
                        </button>
                        <button
                            onClick={handleSaveChar}
                            className="flex-1 py-3 bg-cinema-red text-white font-bold text-xs uppercase tracking-widest rounded-lg hover:bg-red-600 transition shadow-[0_0_20px_rgba(229,9,20,0.3)]"
                        >
                            Save Changes
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
