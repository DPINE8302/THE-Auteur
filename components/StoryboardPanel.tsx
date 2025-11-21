
import React, { useState } from 'react';
import { Scene, StoryboardFrame } from '../types';
import { Loader, Trash2, Maximize2, Download, X, Monitor, Film, ZoomIn } from 'lucide-react';

interface StoryboardPanelProps {
  scene: Scene;
  isGenerating: boolean;
  onDeleteFrame: (id: string) => void;
}

export const StoryboardPanel: React.FC<StoryboardPanelProps> = ({ scene, isGenerating, onDeleteFrame }) => {
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const handleDownload = (url: string, filename: string) => {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  // Find the active frame object if preview is open
  const activeFrame = previewImage ? scene.frames.find(f => f.imageUrl === previewImage) : null;

  return (
    <div className="w-full h-full bg-cinema-900 flex flex-col px-8 pt-28 pb-8 overflow-y-auto relative">
      
      {/* Header Area - Added top margin clearance and max-width to avoid overlapping with center pill */}
      <div className="mb-8 flex flex-col md:flex-row md:items-start justify-between gap-4 relative z-10">
        <div className="flex-1 min-w-0 max-w-3xl">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-2 leading-tight break-words">
                Storyboard: {scene.header}
            </h2>
            <p className="text-gray-400 text-xs uppercase tracking-widest flex items-center gap-2">
                <Film size={12} /> Scene Visualizer
            </p>
        </div>
        <div className="flex-shrink-0">
            <span className="text-[10px] font-mono text-cinema-red border border-cinema-red/30 px-3 py-1.5 rounded bg-cinema-red/10 uppercase tracking-wider">
                {scene.frames.length} SHOTS
            </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-10">
        {scene.frames.map((frame, index) => (
          <div key={frame.id} className="bg-black border border-cinema-600 rounded-lg overflow-hidden group relative aspect-video shadow-lg transition hover:border-white/30 hover:shadow-2xl hover:-translate-y-1">
            {/* Image Number Tag */}
            <div className="absolute top-2 left-2 z-10 bg-black/60 backdrop-blur text-white/60 px-1.5 py-0.5 rounded text-[10px] font-mono border border-white/5">
                #{String(index + 1).padStart(2, '0')}
            </div>

            {frame.imageUrl ? (
              <img 
                src={frame.imageUrl} 
                alt={frame.description} 
                onClick={() => setPreviewImage(frame.imageUrl || null)}
                className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition cursor-pointer"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-cinema-800 text-gray-600 p-4 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10"></div>
                <span className="text-xs uppercase tracking-widest mb-2 border border-white/10 px-2 py-1 rounded">{frame.shotType || 'Shot'}</span>
                <p className="text-xs italic font-serif text-white/40 line-clamp-3">"{frame.description}"</p>
              </div>
            )}
            
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent p-4 pt-8 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
              <p className="text-white text-xs line-clamp-2 mb-3 font-medium">{frame.description}</p>
              <div className="flex justify-between items-center border-t border-white/10 pt-3">
                <span className="text-[9px] text-white/40 font-mono uppercase">{frame.shotType || 'AI GENERATED'}</span>
                <div className="flex space-x-2">
                    {frame.imageUrl && (
                        <button 
                            onClick={() => setPreviewImage(frame.imageUrl || null)}
                            className="p-1.5 bg-white/10 hover:bg-white text-white hover:text-black rounded-md transition"
                            title="Full Screen"
                        >
                            <Maximize2 size={12} />
                        </button>
                    )}
                    <button 
                        onClick={() => onDeleteFrame(frame.id)} 
                        className="p-1.5 bg-red-900/30 hover:bg-red-600 text-red-400 hover:text-white rounded-md transition"
                        title="Delete Frame"
                    >
                        <Trash2 size={12} />
                    </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {isGenerating && (
          <div className="aspect-video bg-cinema-800 border border-cinema-700 border-dashed rounded-lg flex flex-col items-center justify-center animate-pulse relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]"></div>
             <Loader className="w-8 h-8 text-cinema-red animate-spin mb-3" />
             <span className="text-xs text-cinema-red font-mono tracking-widest">RENDERING BEATS...</span>
          </div>
        )}
        
        {/* Add Frame Placeholder */}
        <div className="aspect-video bg-transparent border-2 border-dashed border-white/5 rounded-lg flex flex-col items-center justify-center text-gray-500 p-4 text-center select-none hover:border-white/20 transition group">
          <Monitor size={24} className="mb-2 opacity-30 group-hover:opacity-60 transition" />
          <span className="text-xs font-semibold mb-1 uppercase tracking-widest text-white/30 group-hover:text-white/60">Visualizer Ready</span>
          <span className="text-[10px] opacity-30 group-hover:opacity-50">Select script text to generate</span>
        </div>
      </div>

      {/* Cinematic Lightbox / Digital Dailies Viewer */}
      {previewImage && (
          <div className="fixed inset-0 z-[9999] bg-black flex flex-col animate-fade-in overflow-hidden cursor-zoom-out" onClick={() => setPreviewImage(null)}>
             
             {/* Ambient Background - Blurry version of current shot */}
             <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <img src={previewImage} className="w-full h-full object-cover blur-[80px] scale-125 opacity-50" />
                <div className="absolute inset-0 bg-black/60 mix-blend-multiply"></div>
                <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-transparent to-black/90"></div>
             </div>

             {/* HUD Header */}
             <div className="relative z-20 w-full px-8 py-6 flex justify-between items-start pointer-events-none" onClick={e => e.stopPropagation()}>
                <div className="flex flex-col items-start pointer-events-auto">
                    <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-white/40 text-[9px] font-mono uppercase tracking-[0.3em]">Script Context</h3>
                        <div className="h-[1px] w-12 bg-white/10"></div>
                    </div>
                    <p className="text-white font-bold text-lg tracking-wide max-w-xl shadow-black drop-shadow-lg">{scene.header}</p>
                </div>
                <div className="flex flex-col items-end pointer-events-auto">
                     <h3 className="text-white/40 text-[9px] font-mono uppercase tracking-[0.3em] mb-1 text-right">Shot Metadata</h3>
                     <div className="flex items-center gap-2">
                         <span className="text-cinema-red font-mono text-[10px] border border-cinema-red/30 px-2 py-1 rounded bg-cinema-red/5 backdrop-blur-md">
                            {activeFrame?.shotType || 'AI GENERATED'}
                         </span>
                         <span className="text-white/40 font-mono text-[10px] border border-white/10 px-2 py-1 rounded bg-white/5 backdrop-blur-md">
                            16:9
                         </span>
                     </div>
                </div>
             </div>

             {/* Main Canvas - Digital Monitor Style */}
             <div className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-12">
                 <div 
                    className="relative group max-h-[80vh] max-w-full aspect-video shadow-[0_0_100px_rgba(0,0,0,0.5)] cursor-default"
                    onClick={e => e.stopPropagation()} // Don't close when clicking image
                 >
                    <img 
                        src={previewImage} 
                        className="w-full h-full object-contain border border-white/10 bg-black shadow-2xl rounded-sm" 
                    />
                    
                    {/* Grain Overlay on Image */}
                    <div className="absolute inset-0 pointer-events-none opacity-20 mix-blend-overlay bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]"></div>
                 </div>
             </div>

             {/* Controls Footer */}
             <div className="relative z-20 w-full p-8 flex flex-col items-center gap-6 pointer-events-none" onClick={e => e.stopPropagation()}>
                 
                 {/* Narrative Caption */}
                 <div className="max-w-3xl text-center bg-black/40 backdrop-blur-xl border border-white/5 px-8 py-4 rounded-2xl shadow-2xl pointer-events-auto">
                    <p className="text-white/90 text-base md:text-lg font-script leading-relaxed text-shadow-lg">
                        "{activeFrame?.description}"
                    </p>
                 </div>

                 {/* Glass Control Bar */}
                 <div className="flex gap-2 items-center bg-white/5 backdrop-blur-2xl rounded-full p-1.5 border border-white/10 shadow-2xl ring-1 ring-white/5 hover:bg-white/10 transition duration-500 pointer-events-auto">
                     <button 
                        onClick={() => handleDownload(previewImage, `storyboard_${scene.id}_${Date.now()}.png`)}
                        className="flex items-center gap-2 text-white hover:text-black hover:bg-white px-6 py-2.5 rounded-full font-bold text-[10px] uppercase tracking-widest transition-all group"
                     >
                         <Download size={14} className="group-hover:translate-y-0.5 transition-transform"/> Download Asset
                     </button>
                     
                     <div className="w-[1px] h-4 bg-white/10 mx-1"></div>

                     <button 
                        onClick={() => setPreviewImage(null)}
                        className="flex items-center gap-2 text-white/60 hover:text-white px-6 py-2.5 rounded-full font-bold text-[10px] uppercase tracking-widest transition-all group hover:bg-white/5"
                     >
                         <X size={14} className="group-hover:rotate-90 transition-transform"/> Close Viewer
                     </button>
                 </div>
             </div>

          </div>
      )}
    </div>
  );
};
