import React, { useRef, useEffect, useState } from 'react';
import { Scene } from '../types';
import { AlignLeft, GripVertical, Clock, Scissors } from 'lucide-react';

interface TimelineProps {
  scenes: Scene[];
  activeSceneId: string;
  onSelectScene: (id: string) => void;
  onReorder: (scenes: Scene[]) => void;
}

export const Timeline: React.FC<TimelineProps> = ({ scenes, activeSceneId, onSelectScene, onReorder }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  useEffect(() => {
    if (containerRef.current && !draggedId) {
      const activeEl = containerRef.current.querySelector(`[data-active="true"]`);
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [activeSceneId, draggedId]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const renderIntensity = (intensity?: string) => {
    const height = intensity === 'high' ? '80%' : intensity === 'medium' ? '50%' : '30%';
    const color = intensity === 'high' ? 'bg-cinema-red' : intensity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500';
    return (
      <div className="absolute bottom-2 right-2 w-1.5 bg-black/50 h-8 rounded-full overflow-hidden flex items-end border border-white/10">
        <div className={`w-full rounded-full ${color}`} style={{ height }}></div>
      </div>
    );
  };

  // -- Drag and Drop Handlers --

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Essential to allow dropping
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId) return;

    const fromIndex = scenes.findIndex(s => s.id === draggedId);
    const toIndex = scenes.findIndex(s => s.id === targetId);

    if (fromIndex === -1 || toIndex === -1) return;

    const newScenes = [...scenes];
    const [movedItem] = newScenes.splice(fromIndex, 1);
    newScenes.splice(toIndex, 0, movedItem);

    onReorder(newScenes);
    setDraggedId(null);
  };

  // Calculate total duration for the ruler display
  let cumulativeTime = 0;

  return (
    <div className="w-full h-full glass-panel border-t-0 rounded-t-2xl flex flex-col overflow-hidden">
      {/* Timeline Header */}
      <div className="h-8 bg-black/40 flex items-center px-4 justify-between border-b border-white/5 flex-shrink-0">
         <div className="flex items-center gap-2 text-[10px] font-bold text-white/40 uppercase tracking-widest">
            <AlignLeft size={12} /> Sequence Editor
         </div>
         <div className="flex items-center gap-4">
             <div className="text-[9px] font-mono text-white/20 flex items-center gap-1">
                <span className="w-2 h-2 bg-cinema-red rounded-full"></span> HIGH
             </div>
             <div className="text-[9px] font-mono text-white/20 flex items-center gap-1">
                <span className="w-2 h-2 bg-yellow-500 rounded-full"></span> MED
             </div>
             <div className="text-[9px] font-mono text-white/20 flex items-center gap-1">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span> LOW
             </div>
         </div>
      </div>

      {/* Track Area */}
      <div className="flex-1 bg-[#0a0a0a] relative flex items-center overflow-x-auto scrollbar-thin" ref={containerRef}>
        {/* Background Track Line */}
        <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-white/5 z-0 pointer-events-none"></div>

        <div className="flex items-center py-2 px-4 gap-0 z-10 h-full">
             {scenes.map((scene, idx) => {
                 const isActive = scene.id === activeSceneId;
                 const isDragged = scene.id === draggedId;
                 const duration = scene.estimatedDuration || 60;
                 const startTime = cumulativeTime;
                 cumulativeTime += duration;

                 // Width represents time: e.g. 2px per second, but clamped
                 const width = Math.max(duration * 1.5, 160);
                 
                 return (
                    <div key={scene.id} className="flex items-center relative group/scene">
                        <div
                            draggable
                            onDragStart={(e) => handleDragStart(e, scene.id)}
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, scene.id)}
                            onClick={() => onSelectScene(scene.id)}
                            data-active={isActive}
                            style={{ width: `${width}px` }}
                            className={`
                                relative h-20 rounded-md border transition-all duration-200 group flex-shrink-0 select-none flex flex-col overflow-hidden mx-0.5
                                ${isDragged ? 'opacity-40 scale-95 ring-2 ring-cinema-red' : 'opacity-100'}
                                ${isActive 
                                    ? 'bg-white/10 border-cinema-red/50 shadow-[0_0_15px_rgba(229,9,20,0.2)] z-20' 
                                    : 'bg-[#151515] border-white/5 hover:bg-white/5 hover:border-white/20'}
                            `}
                        >
                            {/* Header Strip */}
                            <div className="h-5 bg-black/20 flex items-center justify-between px-2 border-b border-white/5">
                                <span className={`text-[9px] font-mono ${isActive ? 'text-cinema-red' : 'text-white/30'}`}>
                                    {idx + 1}.
                                </span>
                                <GripVertical size={10} className="text-white/10 cursor-grab active:cursor-grabbing hover:text-white/40"/>
                            </div>

                            {/* Main Body */}
                            <div className="flex-1 p-2 relative">
                                <h4 className={`text-[10px] font-bold leading-tight truncate pr-2 mb-1 ${isActive ? 'text-white' : 'text-white/50'}`}>
                                    {scene.header}
                                </h4>
                                
                                {/* Duration Marker */}
                                <div className="absolute bottom-2 left-2 flex items-center gap-1 text-[8px] font-mono text-white/30 bg-black/40 px-1 rounded">
                                    <Clock size={8} />
                                    {formatTime(duration)}
                                </div>

                                {/* Start Time Label */}
                                <div className="absolute -bottom-6 left-0 text-[8px] font-mono text-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {formatTime(startTime)}
                                </div>

                                {renderIntensity(scene.intensity)}
                            </div>
                        </div>
                        
                        {/* Cut/Transition Marker (between scenes) */}
                        {idx < scenes.length - 1 && (
                            <div className="w-4 flex items-center justify-center relative z-0 opacity-20 group-hover/scene:opacity-100 transition">
                                <div className="h-full w-[1px] bg-white/10 absolute top-0 bottom-0 left-1/2 transform -translate-x-1/2"></div>
                                <Scissors size={10} className="text-white transform rotate-90 relative z-10" />
                            </div>
                        )}
                    </div>
                 );
             })}
             
             {/* Trailing Space */}
             <div className="w-[200px] flex-shrink-0 border-l border-dashed border-white/5 h-full flex items-center justify-center ml-4 opacity-50">
                <span className="text-[9px] text-white/10 font-mono">END {formatTime(cumulativeTime)}</span>
             </div>
        </div>
      </div>
    </div>
  );
};