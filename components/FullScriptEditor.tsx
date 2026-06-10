import React, { useState, useRef, useEffect } from 'react';
import { Scene } from '../types';
import { Save, FileText, Maximize2, Minimize2, ChevronDown, Wand2 } from 'lucide-react';
import { proofreadScript } from '../services/geminiService';

interface FullScriptEditorProps {
    scenes: Scene[];
    onUpdateScene: (sceneId: string, newContent: string) => void;
    onSaveProject: () => void;
    onExportPDF: (scope: 'scene' | 'project') => void;
    onRequireApiKey: () => boolean;
}

interface AutoResizeTextareaProps {
    scene: Scene;
    sceneNumber: number;
    onUpdate: (id: string, content: string) => void;
}

const AutoResizeTextarea: React.FC<AutoResizeTextareaProps> = ({ scene, sceneNumber, onUpdate }) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.max(100, textareaRef.current.scrollHeight)}px`;
        }
    }, [scene.content]);

    return (
        <div className="mb-20 relative group">
            <div className="absolute -left-16 top-0 text-xs text-white/20 font-mono select-none group-hover:text-white/50 transition">
                SCENE {sceneNumber}
            </div>
            <textarea
                ref={textareaRef}
                className="w-full overflow-hidden resize-none focus:outline-none bg-transparent selection:bg-[#ffb3b3] selection:text-black block font-script text-[12pt] leading-normal text-[#111]"
                value={scene.content}
                onChange={(e) => onUpdate(scene.id, e.target.value)}
                placeholder="SCENE HEADER..."
                spellCheck={false}
            />
        </div>
    );
};

export const FullScriptEditor: React.FC<FullScriptEditorProps> = ({
    scenes,
    onUpdateScene,
    onSaveProject,
    onExportPDF,
    onRequireApiKey
}) => {
    const [showExportMenu, setShowExportMenu] = useState(false);
    const [isProofreading, setIsProofreading] = useState(false);

    const handleProofreadAll = async () => {
        if (!onRequireApiKey()) return;
        setIsProofreading(true);
        try {
            for (const scene of scenes) {
                const correctedContent = await proofreadScript(scene.content, 'project');
                onUpdateScene(scene.id, correctedContent);
            }
        } finally {
            setIsProofreading(false);
        }
    };

    return (
        <div className="w-full h-full flex flex-col relative bg-[#1a1a1a] overflow-hidden">

            {/* Persistent Toolbar */}
            <div className="absolute top-20 right-6 flex items-center gap-2 z-20">
                <button
                    onClick={onSaveProject}
                    className="flex items-center gap-2 bg-black/40 hover:bg-cinema-red text-white/60 hover:text-white px-6 py-3 rounded-full backdrop-blur-md transition border border-white/5 hover:border-transparent group"
                    title="Save Project"
                >
                    <Save size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Save</span>
                </button>

                <button
                    onClick={handleProofreadAll}
                    disabled={isProofreading}
                    className="flex items-center gap-2 bg-black/40 hover:bg-purple-600 text-white/60 hover:text-white px-6 py-3 rounded-full backdrop-blur-md transition border border-white/5 hover:border-transparent group disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Tune Full Script"
                >
                    {isProofreading ? (
                        <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                    ) : (
                        <Wand2 size={14} />
                    )}
                    <span className="text-[10px] font-bold uppercase tracking-widest">Tune All</span>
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
                                onClick={() => { onExportPDF('project'); setShowExportMenu(false); }}
                                className="w-full text-left px-4 py-3 text-xs text-white/70 hover:text-white hover:bg-white/10 transition flex items-center gap-2"
                            >
                                <FileText size={14} /> Full Script
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Editor Canvas - Main Scroll Container */}
            <div className="flex-1 overflow-y-auto flex justify-center relative pt-36 pb-32 bg-[#111]">
                <div className="w-full max-w-3xl px-8">
                    {/* Continuous Paper Container */}
                    <div className="min-h-[900px] h-auto bg-[#f5f5f5] text-[#111] p-[1in] relative shadow-2xl">
                        {/* Title Page Placeholder (Visual Only) */}
                        <div className="mb-[2in] text-center opacity-50 hover:opacity-100 transition border-b border-dashed border-black/10 pb-12 select-none">
                            <h1 className="font-script text-4xl mb-4 uppercase tracking-widest">Full Script View</h1>
                            <p className="font-script text-sm text-gray-500">Scroll to edit any scene</p>
                        </div>

                        {scenes.map((scene, index) => (
                            <AutoResizeTextarea key={scene.id} scene={scene} sceneNumber={index + 1} onUpdate={onUpdateScene} />
                        ))}

                        <div className="mt-12 pt-12 border-t border-black/10 text-center text-gray-400 font-script text-sm">
                            [ END OF SCRIPT ]
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
