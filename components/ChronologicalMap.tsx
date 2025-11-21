import React, { useState, useEffect, useRef } from 'react';
import { Scene, TimelineNode } from '../types';
import { generateChronologicalAnalysis } from '../services/geminiService';
import { Sparkles, RefreshCw, Info } from 'lucide-react';

interface ChronologicalMapProps {
    scenes: Scene[];
    timelineData?: TimelineNode[];
    onUpdateTimeline: (data: TimelineNode[]) => void;
    onNavigateToScene: (sceneId: string) => void;
    preferredModel: string;
}

export const ChronologicalMap: React.FC<ChronologicalMapProps> = ({
    scenes,
    timelineData,
    onUpdateTimeline,
    onNavigateToScene,
    preferredModel
}) => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [hoveredNode, setHoveredNode] = useState<TimelineNode | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

    useEffect(() => {
        const updateSize = () => {
            if (containerRef.current) {
                setDimensions({
                    width: containerRef.current.offsetWidth,
                    height: containerRef.current.offsetHeight
                });
            }
        };

        window.addEventListener('resize', updateSize);
        updateSize();
        return () => window.removeEventListener('resize', updateSize);
    }, []);

    const handleGenerate = async () => {
        setIsGenerating(true);
        try {
            const data = await generateChronologicalAnalysis(scenes, preferredModel);
            if (data && data.length > 0) {
                onUpdateTimeline(data);
            }
        } catch (e) {
            console.error("Failed to generate timeline", e);
        } finally {
            setIsGenerating(false);
        }
    };

    // --- Rendering Logic ---
    const padding = 80; // Increased padding for labels
    const graphWidth = dimensions.width - padding * 2;
    const graphHeight = dimensions.height - padding * 2;

    const maxIndex = Math.max(scenes.length, 1);

    // Helper to map coordinates
    const getX = (movieIndex: number) => {
        if (scenes.length <= 1) return dimensions.width / 2;
        return padding + ((movieIndex - 1) / (maxIndex - 1)) * graphWidth;
    };

    const getY = (chronoOrder: number) => {
        if (scenes.length <= 1) return dimensions.height / 2;
        return (dimensions.height - padding) - ((chronoOrder - 1) / (maxIndex - 1)) * graphHeight;
    };

    return (
        <div className="w-full h-full bg-[#0a0a0a] relative overflow-hidden flex flex-col font-sans">

            {/* Background Grid Pattern */}
            <div className="absolute inset-0 opacity-10 pointer-events-none"
                style={{ backgroundImage: 'radial-gradient(#333 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
            </div>

            {/* Header / Controls */}
            <div className="absolute top-20 left-8 z-20 flex items-center gap-6">
                <div className="flex flex-col">
                    <h2 className="text-white font-bold text-2xl tracking-widest uppercase flex items-center gap-2">
                        <span className="text-cinema-red text-3xl">///</span> Chrono-Map
                    </h2>
                    <p className="text-white/30 text-[10px] uppercase tracking-[0.2em] ml-8">Non-Linear Narrative Visualizer</p>
                </div>

                {!timelineData || timelineData.length === 0 ? (
                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating}
                        className="flex items-center gap-2 bg-cinema-red text-white px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-red-600 transition shadow-[0_0_30px_rgba(229,9,20,0.4)] hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isGenerating ? <RefreshCw className="animate-spin" size={14} /> : <Sparkles size={14} />}
                        {isGenerating ? "Analyzing Script..." : "Generate Timeline"}
                    </button>
                ) : (
                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating}
                        className="flex items-center gap-2 bg-white/5 text-white/40 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 hover:text-white transition border border-white/5 hover:border-white/20"
                    >
                        <RefreshCw size={10} className={isGenerating ? "animate-spin" : ""} /> Re-Analyze
                    </button>
                )}
            </div>

            {/* Legend */}
            <div className="absolute bottom-8 right-8 z-20 flex flex-col gap-3 text-[10px] text-white/40 font-mono text-right pointer-events-none bg-black/40 p-4 rounded-xl backdrop-blur-sm border border-white/5">
                <div className="flex items-center justify-end gap-3">
                    <span className="uppercase tracking-wider">Linear Flow</span> <div className="w-12 h-0.5 bg-white/20"></div>
                </div>
                <div className="flex items-center justify-end gap-3">
                    <span className="uppercase tracking-wider text-cinema-red">Flashback / Jump</span> <div className="w-12 h-0.5 bg-cinema-red border-b border-dashed border-cinema-red"></div>
                </div>
            </div>

            {/* Graph Container */}
            <div ref={containerRef} className="flex-1 relative">
                {(!timelineData || timelineData.length === 0) && !isGenerating && (
                    <div className="absolute inset-0 flex items-center justify-center text-white/20 flex-col gap-6 animate-fade-in">
                        <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-2 border border-white/5">
                            <Info size={48} className="opacity-50" />
                        </div>
                        <div className="text-center">
                            <h3 className="text-white font-bold text-lg uppercase tracking-widest mb-2">Timeline Not Generated</h3>
                            <p className="text-white/40 text-sm max-w-md leading-relaxed">
                                Use AI to analyze your script's chronological structure vs. narrative order.
                                Perfect for visualizing flashbacks, non-linear storytelling, and pacing.
                            </p>
                        </div>
                    </div>
                )}

                {timelineData && timelineData.length > 0 && (
                    <svg width="100%" height="100%" className="absolute inset-0 pointer-events-auto">
                        <defs>
                            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                                <polygon points="0 0, 10 3.5, 0 7" fill="#666" />
                            </marker>
                        </defs>

                        {/* Grid Lines */}
                        <line x1={padding} y1={dimensions.height - padding} x2={dimensions.width - padding} y2={dimensions.height - padding} stroke="#333" strokeWidth="1" markerEnd="url(#arrowhead)" />
                        <line x1={padding} y1={padding} x2={padding} y2={dimensions.height - padding} stroke="#333" strokeWidth="1" />

                        {/* Axis Labels */}
                        <text x={dimensions.width - padding} y={dimensions.height - padding + 30} fill="#666" fontSize="10" textAnchor="end" className="uppercase tracking-widest font-bold font-mono">Movie Time (Screenplay) &rarr;</text>
                        <text x={padding - 30} y={padding} fill="#666" fontSize="10" textAnchor="end" transform={`rotate(-90, ${padding - 30}, ${padding})`} className="uppercase tracking-widest font-bold font-mono">Chronological Time (Story) &rarr;</text>

                        {/* Connection Lines */}
                        {timelineData.map((node, i) => {
                            if (i === 0) return null;
                            const prev = timelineData[i - 1];
                            const x1 = getX(prev.movieTimeIndex);
                            const y1 = getY(prev.chronologicalOrder);
                            const x2 = getX(node.movieTimeIndex);
                            const y2 = getY(node.chronologicalOrder);

                            // Detect non-linear jumps
                            const isJump = Math.abs(node.chronologicalOrder - prev.chronologicalOrder) > 1;

                            return (
                                <line
                                    key={`line-${i}`}
                                    x1={x1} y1={y1} x2={x2} y2={y2}
                                    stroke={isJump ? "#E50914" : "#444"}
                                    strokeWidth={isJump ? 1.5 : 2}
                                    strokeDasharray={isJump ? "4 4" : "0"}
                                    opacity={0.6}
                                    className="transition-all duration-500"
                                />
                            );
                        })}

                        {/* Nodes */}
                        {timelineData.map((node, i) => {
                            const x = getX(node.movieTimeIndex);
                            const y = getY(node.chronologicalOrder);
                            const isHovered = hoveredNode?.sceneId === node.sceneId;

                            return (
                                <g
                                    key={node.sceneId}
                                    onMouseEnter={() => setHoveredNode(node)}
                                    onMouseLeave={() => setHoveredNode(null)}
                                    onClick={() => onNavigateToScene(node.sceneId)}
                                    className="cursor-pointer transition-all duration-300 group"
                                >
                                    {/* Hit area */}
                                    <circle cx={x} cy={y} r={20} fill="transparent" />

                                    {/* Visible Node */}
                                    <circle
                                        cx={x} cy={y}
                                        r={isHovered ? 8 : 5}
                                        fill={node.isFlashback ? "#E50914" : "#FFF"}
                                        className="transition-all duration-300 drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]"
                                    />

                                    {/* Glow effect */}
                                    {isHovered && (
                                        <circle cx={x} cy={y} r={20} fill={node.isFlashback ? "rgba(229,9,20,0.2)" : "rgba(255,255,255,0.15)"} filter="blur(8px)" className="animate-pulse" />
                                    )}
                                </g>
                            );
                        })}
                    </svg>
                )}

                {/* Tooltip Overlay */}
                {hoveredNode && (
                    <div
                        className="absolute z-30 bg-black/90 backdrop-blur-xl border border-white/10 p-5 rounded-xl shadow-[0_0_30px_rgba(0,0,0,0.8)] max-w-xs pointer-events-none animate-fade-in"
                        style={{
                            left: Math.min(getX(hoveredNode.movieTimeIndex) + 20, dimensions.width - 320), // Prevent overflow right
                            top: Math.max(getY(hoveredNode.chronologicalOrder) - 20, 20) // Prevent overflow top
                        }}
                    >
                        <div className="flex items-center justify-between gap-2 mb-3 border-b border-white/10 pb-2">
                            <span className="text-[10px] font-bold bg-white/10 px-2 py-0.5 rounded text-white/80 font-mono">SCENE {hoveredNode.movieTimeIndex}</span>
                            {hoveredNode.isFlashback && <span className="text-[10px] font-bold bg-red-900/40 text-red-400 px-2 py-0.5 rounded border border-red-500/20 animate-pulse">FLASHBACK</span>}
                        </div>
                        <h4 className="text-white font-bold text-sm mb-2 leading-tight">{hoveredNode.sceneHeader}</h4>
                        <p className="text-white/60 text-xs leading-relaxed mb-3">{hoveredNode.description}</p>
                        <div className="flex justify-between text-[9px] text-white/30 font-mono uppercase tracking-wider">
                            <span>Movie Idx: {hoveredNode.movieTimeIndex}</span>
                            <span>Chrono Order: {hoveredNode.chronologicalOrder}</span>
                        </div>
                        <div className="mt-3 pt-2 border-t border-white/5 text-center">
                            <span className="text-[9px] text-cinema-red font-bold uppercase tracking-widest">Click to Edit Scene</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
