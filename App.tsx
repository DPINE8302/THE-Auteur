
import React, { useState, useEffect } from 'react';
import {
  ProjectState,
  ViewMode,
  ChatMessage,
  MessageSender,
  Scene,
  StoryboardFrame,
  SavedProject,
  Character
} from './types';
import { NavPanel } from './components/NavPanel';
import { ScriptEditor } from './components/ScriptEditor';
import { FullScriptEditor } from './components/FullScriptEditor';
import { StoryboardPanel } from './components/StoryboardPanel';
import { OracleChat } from './components/OracleChat';
import { LandingPage } from './components/LandingPage';
import { Timeline } from './components/Timeline';
import { SettingsModal } from './components/SettingsModal';
import { ProjectSettingsModal } from './components/ProjectSettingsModal';

import { ChronologicalMap } from './components/ChronologicalMap';
import { generateOracleResponse, generateStoryboardImage, generateBeatSheet, generateFullProject, generateCharacterPortrait } from './services/geminiService';
import { PanelLeft, PanelRight, Clock } from 'lucide-react';

const App: React.FC = () => {
  // View State
  const [currentView, setCurrentView] = useState<'LANDING' | 'WORKSPACE'>('LANDING');

  // Workspace Layout State
  const [isNavOpen, setIsNavOpen] = useState(true);
  const [isOracleOpen, setIsOracleOpen] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProjectSettingsOpen, setIsProjectSettingsOpen] = useState(false);

  // Project Data State
  const [project, setProject] = useState<ProjectState | null>(null);
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>([]);
  const [activeSceneId, setActiveSceneId] = useState<string>('');
  const [preferredModel, setPreferredModel] = useState<string>('gemini-2.5-flash');

  // Workspace UI State
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.SCRIPT);
  const [isGeneratingStructure, setIsGeneratingStructure] = useState(false);
  const [isProjectInitializing, setIsProjectInitializing] = useState(false);

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatProcessing, setIsChatProcessing] = useState(false);

  // Visual Generation State
  const [isImageGenerating, setIsImageGenerating] = useState(false);
  const [isCharImageGenerating, setIsCharImageGenerating] = useState(false);

  const activeScene = project?.scenes.find(s => s.id === activeSceneId) || project?.scenes[0];

  // Focus Mode State
  const [isFocusMode, setIsFocusMode] = useState(false);

  // --- Persistence ---

  // 1. Check for API Key on mount
  useEffect(() => {
    const key = localStorage.getItem('auteur_api_key');
    if (!key) {
      // Small delay to allow animation
      setTimeout(() => setIsSettingsOpen(true), 500);
    }
  }, []);

  // 2. Load Recents Metadata
  useEffect(() => {
    const storedRecents = localStorage.getItem('auteur_recents');
    if (storedRecents) {
      try {
        const parsed = JSON.parse(storedRecents);
        if (Array.isArray(parsed)) {
          setSavedProjects(parsed);
        }
      } catch (e) {
        console.error("Failed to load recent projects", e);
      }
    }
  }, []);

  // 3. Save Recents Metadata
  useEffect(() => {
    localStorage.setItem('auteur_recents', JSON.stringify(savedProjects));
  }, [savedProjects]);

  // 4. Auto-Save Active Project Content to LocalStorage (Enhanced)
  useEffect(() => {
    if (project) {
      // Save as the "active" project (for quick resume)
      localStorage.setItem('auteur_active_project', JSON.stringify(project));

      // ALSO save to a unique slot so we can switch back to it later
      localStorage.setItem(`auteur_project_${project.id}`, JSON.stringify(project));
    }
  }, [project]);

  // --- Helper: Add System Message ---
  const addSystemMessage = (text: string, isError: boolean = false) => {
    setMessages(prev => [{
      id: Date.now().toString(),
      sender: MessageSender.SYSTEM,
      text: isError ? `⚠️ ${text}` : text,
      timestamp: Date.now()
    }, ...prev]);
  };

  // --- File I/O ---

  const handleSaveToFile = () => {
    if (!project) return;

    const now = Date.now();
    // Update the project object with new timestamp
    const updatedProject = { ...project, lastModified: now, preferredModel };
    setProject(updatedProject);

    // Update the recents list
    const savedItem: SavedProject = {
      id: updatedProject.id,
      title: updatedProject.title,
      logline: updatedProject.logline,
      genre: updatedProject.genre,
      lastModified: now
    };

    setSavedProjects(prev => {
      const filtered = prev.filter(p => p.id !== savedItem.id);
      return [savedItem, ...filtered];
    });

    // Trigger Download
    const json = JSON.stringify(updatedProject, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `${updatedProject.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.auteur.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = (scope: 'scene' | 'project') => {
    if (!project) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    let contentHtml = '';
    let title = project.title;

    if (scope === 'scene') {
      if (!activeScene) return;
      title = activeScene.header;
      contentHtml = `<div class="scene">${activeScene.content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>`;
    } else {
      // Title Page
      contentHtml += `
        <div class="title-page">
          <div class="title">${project.title.toUpperCase()}</div>
          <div class="meta">
            <p>Written by</p>
            <p>Auteur AI & You</p>
            <br/>
            <p>${project.logline}</p>
          </div>
          <div class="contact">
            <p>Draft: ${new Date().toLocaleDateString()}</p>
          </div>
        </div>
        <div class="page-break"></div>
      `;

      // All Scenes
      project.scenes.forEach(scene => {
        contentHtml += `<div class="scene">${scene.content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>`;
      });
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>${title} - PDF Export</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Courier+Prime&display=swap');
            @page { margin: 1in; size: letter; }
            body {
              font-family: 'Courier Prime', 'Courier New', Courier, monospace;
              font-size: 12pt;
              line-height: 1.0;
              white-space: pre-wrap;
              max-width: 8.5in;
              margin: 0 auto;
              color: black;
            }
            .title-page {
              height: 9in;
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: center;
              text-align: center;
              margin-top: 2in;
            }
            .title {
              font-size: 24pt;
              text-decoration: underline;
              margin-bottom: 2in;
            }
            .meta {
              margin-bottom: 2in;
            }
            .contact {
              position: absolute;
              bottom: 1in;
              right: 1in;
              text-align: right;
              font-size: 10pt;
            }
            .page-break {
              page-break-after: always;
            }
            .scene {
              margin-bottom: 1.5em;
            }
          </style>
        </head>
        <body>
          ${contentHtml}
        </body>
        <script>
            window.onload = function() {
                window.print();
            }
        </script>
      </html>
    `);
    printWindow.document.close();
  };

  const handleOpenFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = e.target?.result as string;
        const loadedProject = JSON.parse(json) as ProjectState;

        if (loadedProject && Array.isArray(loadedProject.scenes)) {
          setProject(loadedProject);
          setActiveSceneId(loadedProject.scenes[0]?.id || '');
          if (loadedProject.preferredModel) setPreferredModel(loadedProject.preferredModel);

          // Add to recents on import
          const savedItem: SavedProject = {
            id: loadedProject.id,
            title: loadedProject.title,
            logline: loadedProject.logline,
            genre: loadedProject.genre,
            lastModified: loadedProject.lastModified || Date.now()
          };
          setSavedProjects(prev => {
            const filtered = prev.filter(p => p.id !== savedItem.id);
            return [savedItem, ...filtered];
          });

          setCurrentView('WORKSPACE');
          setMessages([{
            id: 'init',
            sender: MessageSender.AI,
            text: `**Project Imported**: ${loadedProject.title}`,
            timestamp: Date.now()
          }]);
        } else {
          throw new Error("Invalid project structure");
        }
      } catch (err) {
        console.error(err);
        alert("Error parsing project file. Please ensure it is a valid .auteur.json file.");
      }
    };
    reader.readAsText(file);
  };

  // --- Handlers ---

  const checkApiKey = (): boolean => {
    const key = localStorage.getItem('auteur_api_key');
    if (!key) {
      setIsSettingsOpen(true);
      return false;
    }
    return true;
  };

  const handleCreateProject = async (concept: string, model: string) => {
    // If concept is empty, create a BLANK project instantly (no API needed for blank)
    if (!concept || concept.trim() === '') {
      const blankProject: ProjectState = {
        id: `proj_${Date.now()}`,
        title: 'Untitled Project',
        logline: 'Logline pending...',
        genre: 'Drama',
        directorPersona: 'Standard',
        visualStyle: 'Cinematic',
        targetDuration: 'Feature Film',
        characters: [],
        scenes: [{
          id: `s_${Date.now()}`,
          act: 1,
          header: 'INT. SCENE 1 - DAY',
          content: 'INT. SCENE 1 - DAY\n\n',
          frames: [],
          estimatedDuration: 60,
          intensity: 'low'
        }],
        lastModified: Date.now(),
        preferredModel: model
      };
      setProject(blankProject);
      setActiveSceneId(blankProject.scenes[0].id);
      setCurrentView('WORKSPACE');
      setMessages([{
        id: 'init',
        sender: MessageSender.AI,
        text: "Created **Blank Project**. I'm ready to assist.",
        timestamp: Date.now()
      }]);
      return;
    }

    if (!checkApiKey()) return;

    // Otherwise, use AI to generate structure (takes time)
    setIsProjectInitializing(true);
    setPreferredModel(model);
    try {
      const newProject = await generateFullProject(concept, model);

      if (newProject) {
        setProject(newProject);
        setActiveSceneId(newProject.scenes[0]?.id || '');

        const savedItem: SavedProject = {
          id: newProject.id,
          title: newProject.title,
          logline: newProject.logline,
          genre: newProject.genre,
          lastModified: Date.now()
        };
        // Add new project to top of list
        setSavedProjects(prev => [savedItem, ...prev]);

        setMessages([{
          id: 'init',
          sender: MessageSender.AI,
          text: `**Project Initialized**\n\nWelcome to *${newProject.title}*.\n\nI have established the core structure based on: "${concept}".`,
          timestamp: Date.now()
        }]);

        setCurrentView('WORKSPACE');
      } else {
        alert("Could not initialize project. Please check API configuration.");
      }
    } catch (e) {
      console.error(e);
      alert("An error occurred while generating the project.");
    } finally {
      setIsProjectInitializing(false);
    }
  };

  const handleLoadRecentProject = (projectId: string) => {
    // 1. Try loading from specific project slot
    const storedProject = localStorage.getItem(`auteur_project_${projectId}`);
    if (storedProject) {
      try {
        const parsed = JSON.parse(storedProject) as ProjectState;
        setProject(parsed);
        setActiveSceneId(parsed.scenes[0]?.id || '');
        setCurrentView('WORKSPACE');
        return;
      } catch (e) {
        console.error("Failed to parse stored project", e);
      }
    }

    // 2. Fallback: Check if it's the "active" one (legacy support)
    const savedActive = localStorage.getItem('auteur_active_project');
    if (savedActive) {
      const parsed = JSON.parse(savedActive) as ProjectState;
      if (parsed.id === projectId) {
        setProject(parsed);
        setActiveSceneId(parsed.scenes[0]?.id || '');
        setCurrentView('WORKSPACE');
        return;
      }
    }

    const meta = savedProjects.find(p => p.id === projectId);
    const msg = meta
      ? `Could not auto-load "${meta.title}".`
      : "Project data not found.";

    alert(`${msg}\n\nData for this project is missing from local storage. Please use 'OPEN LOCAL' if you have the file.`);
  };

  const handleExitProject = () => {
    setCurrentView('LANDING');
  };

  const handleScriptUpdate = (newContent: string) => {
    if (!project) return;
    setProject(prev => prev ? ({
      ...prev,
      scenes: prev.scenes.map(s => s.id === activeSceneId ? { ...s, content: newContent } : s)
    }) : null);
  };

  const handleDeleteScene = (idToDelete: string) => {
    if (!project) return;

    setProject(prev => {
      if (!prev) return null;
      const newScenes = prev.scenes.filter(s => s.id !== idToDelete);
      return { ...prev, scenes: newScenes };
    });

    if (activeSceneId === idToDelete) {
      const remaining = project.scenes.filter(s => s.id !== idToDelete);
      setActiveSceneId(remaining.length > 0 ? remaining[0].id : '');
    }
  };

  const handleReorderScenes = (reorderedScenes: Scene[]) => {
    if (!project) return;
    setProject(prev => prev ? ({ ...prev, scenes: reorderedScenes }) : null);
  };

  // --- Character Management ---
  const handleAddCharacter = () => {
    if (!project) return;
    const newChar: Character = {
      id: `c_${Date.now()}`,
      name: 'New Character',
      archetype: 'Archetype',
      description: 'Visual description...'
    };
    setProject(prev => prev ? ({ ...prev, characters: [...prev.characters, newChar] }) : null);
  };

  const handleUpdateCharacter = (updatedChar: Character) => {
    setProject(prev => prev ? ({
      ...prev,
      characters: prev.characters.map(c => c.id === updatedChar.id ? updatedChar : c)
    }) : null);
  };

  const handleDeleteCharacter = (id: string) => {
    setProject(prev => prev ? ({
      ...prev,
      characters: prev.characters.filter(c => c.id !== id)
    }) : null);
  };

  const handleGenerateCharImage = async (char: Character) => {
    if (!project) return;
    if (!checkApiKey()) return;

    setIsCharImageGenerating(true);
    try {
      const imageUrl = await generateCharacterPortrait(
        char,
        project.genre,
        project.visualStyle || 'Cinematic'
      );
      if (imageUrl) {
        handleUpdateCharacter({ ...char, avatarUrl: imageUrl });
      } else {
        addSystemMessage(`Failed to generate image for ${char.name}.`, true);
      }
    } catch (e: any) {
      const msg = e.message || "Unknown error";
      addSystemMessage(`Error generating character image: ${msg}`, true);
    } finally {
      setIsCharImageGenerating(false);
    }
  };

  // --- AI Autopilot Logic ---
  const handleSendMessage = async (text: string) => {
    if (!project) return;
    if (!checkApiKey()) return;

    const newUserMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: MessageSender.USER,
      text,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, newUserMsg]);
    setIsChatProcessing(true);

    const context = `
      Title: ${project.title}
      Logline: ${project.logline}
      Genre: ${project.genre}
      Director Persona: ${project.directorPersona}
      Visual Style: ${project.visualStyle || 'Cinematic'}
      Target Duration: ${project.targetDuration}
      Existing Characters: ${project.characters.map(c => c.name).join(', ')}
      Scene List: ${project.scenes.map((s, i) => `${i + 1}. ${s.header}`).join(', ')}
      Active Scene: ${activeScene?.header || 'None'}
      Active Content: ${activeScene?.content || 'None'}
    `;

    const historyText = messages.slice(-5).map(m => `${m.sender}: ${m.text}`).join('\n');

    try {
      const response = await generateOracleResponse(
        historyText,
        text,
        context,
        preferredModel,
        project.directorPersona
      );

      if (response.error) {
        addSystemMessage(response.error, true);
      }

      let systemMessage = "";
      if (response.toolCalls && response.toolCalls.length > 0) {
        for (const tool of response.toolCalls) {
          if (tool.name === 'update_script' && tool.args.newContent) {
            handleScriptUpdate(tool.args.newContent);
            systemMessage = "Updated script content.";
          }
          else if (tool.name === 'update_scene' && tool.args.sceneIndex && tool.args.newContent) {
            const idx = tool.args.sceneIndex - 1;
            if (project.scenes[idx]) {
              setProject(prev => prev ? ({
                ...prev,
                scenes: prev.scenes.map((s, i) => i === idx ? { ...s, content: tool.args.newContent } : s)
              }) : null);
              systemMessage = `Updated Scene ${tool.args.sceneIndex}.`;
            }
          }
          else if (tool.name === 'delete_scene' && tool.args.sceneIndex) {
            const idx = tool.args.sceneIndex - 1;
            if (project.scenes[idx]) {
              handleDeleteScene(project.scenes[idx].id);
              systemMessage = `Deleted scene ${tool.args.sceneIndex}.`;
            }
          }
          else if (tool.name === 'add_scene' && tool.args.header) {
            const newScene: Scene = {
              id: `gen_${Date.now()}`,
              act: 1,
              header: tool.args.header,
              content: tool.args.header + "\n\n" + (tool.args.content || ""),
              frames: [],
              estimatedDuration: 90,
              intensity: 'medium'
            };
            setProject(prev => prev ? ({ ...prev, scenes: [...prev.scenes, newScene] }) : null);
            if (project.scenes.length === 0) {
              setActiveSceneId(newScene.id);
            }
            systemMessage = "Added new scene.";
          }
          else if (tool.name === 'add_character' && tool.args.name) {
            const newChar: Character = {
              id: `gen_c_${Date.now()}`,
              name: tool.args.name,
              archetype: tool.args.archetype || 'Unknown',
              description: tool.args.description || 'No description'
            };
            setProject(prev => prev ? ({ ...prev, characters: [...prev.characters, newChar] }) : null);
            systemMessage = `Added character: ${tool.args.name}`;
          }
          else if (tool.name === 'update_character' && tool.args.currentName) {
            const charIndex = project.characters.findIndex(c => c.name.toLowerCase().includes(tool.args.currentName.toLowerCase()));
            if (charIndex >= 0) {
              const existing = project.characters[charIndex];
              const updated: Character = {
                ...existing,
                name: tool.args.newName || existing.name,
                archetype: tool.args.archetype || existing.archetype,
                description: tool.args.description || existing.description
              };
              handleUpdateCharacter(updated);
              systemMessage = `Updated character: ${existing.name}`;
            }
          }
          else if (tool.name === 'update_title' && tool.args.newTitle) {
            setProject(prev => prev ? ({ ...prev, title: tool.args.newTitle }) : null);
            systemMessage = `Updated title to: ${tool.args.newTitle}`;
          }
          else if (tool.name === 'generate_project' && tool.args.premise) {
            const newProjectState = await generateFullProject(tool.args.premise, preferredModel);
            if (newProjectState) {
              setProject(prev => prev ? { ...newProjectState, id: prev.id, preferredModel: prev.preferredModel } : newProjectState);
              if (newProjectState.scenes.length > 0) {
                setActiveSceneId(newProjectState.scenes[0].id);
              }
              systemMessage = "Generated full project structure from your summary.";
            }
          }
        }
      }

      // Only append AI response if we have text, otherwise use the system action description
      const finalText = response.text || (systemMessage ? `**System:** ${systemMessage}` : "Action completed.");

      const newAiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: MessageSender.AI,
        text: finalText,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, newAiMsg]);
    } catch (err) {
      addSystemMessage("Connection error with the Oracle.", true);
    } finally {
      setIsChatProcessing(false);
    }
  };

  const handleGenerateVisual = async (selection: string) => {
    if (!project) return;
    if (!checkApiKey()) return;

    if (!selection.trim()) {
      addSystemMessage("Please select text to visualize.", true);
      return;
    }

    setViewMode(ViewMode.STORYBOARD);
    setIsImageGenerating(true);

    const tempId = Date.now().toString();
    const newFrame: StoryboardFrame = {
      id: tempId,
      sceneId: activeSceneId,
      description: selection,
      shotType: 'AI Generated'
    };

    setProject(prev => prev ? ({
      ...prev,
      scenes: prev.scenes.map(s => s.id === activeSceneId ? { ...s, frames: [...s.frames, newFrame] } : s)
    }) : null);

    try {
      const base64Image = await generateStoryboardImage(
        selection,
        project.visualStyle || 'Cinematic'
      );

      if (base64Image) {
        setProject(prev => prev ? ({
          ...prev,
          scenes: prev.scenes.map(s => {
            if (s.id !== activeSceneId) return s;
            return {
              ...s,
              frames: s.frames.map(f => f.id === tempId ? { ...f, imageUrl: base64Image } : f)
            };
          })
        }) : null);
      } else {
        addSystemMessage("Visual generation returned no data.", true);
      }
    } catch (e: any) {
      console.error("Visual Gen Error:", e);
      const msg = e.message || "Visual generation failed.";
      addSystemMessage(`Error: ${msg}`, true);
    } finally {
      setIsImageGenerating(false);
    }
  };

  const handleDeleteFrame = (frameId: string) => {
    if (!project) return;
    setProject(prev => prev ? ({
      ...prev,
      scenes: prev.scenes.map(s => s.id === activeSceneId ? { ...s, frames: s.frames.filter(f => f.id !== frameId) } : s)
    }) : null);
  };

  const handleAddScene = () => {
    if (!project) return;
    const newScene: Scene = {
      id: `s${Date.now()}`,
      act: 1,
      header: 'INT. NEW SCENE - DAY',
      content: 'INT. NEW SCENE - DAY\n\n',
      frames: [],
      estimatedDuration: 60,
      intensity: 'low'
    };
    setProject(prev => prev ? ({ ...prev, scenes: [...prev.scenes, newScene] }) : null);
    setActiveSceneId(newScene.id);
  };

  const handleGenerateStructure = async () => {
    if (!project) return;
    if (!checkApiKey()) return;

    const premise = prompt("Enter a premise for the structure generation:", project.logline);
    if (!premise) return;

    setIsGeneratingStructure(true);
    try {
      const newScenes = await generateBeatSheet(premise, preferredModel);
      if (newScenes.length > 0) {
        setProject(prev => prev ? ({
          ...prev,
          logline: premise,
          scenes: newScenes
        }) : null);
        setActiveSceneId(newScenes[0].id);
      } else {
        addSystemMessage("Beat sheet generation failed to produce scenes.", true);
      }
    } catch (e) {
      addSystemMessage("Error generating structure.", true);
    } finally {
      setIsGeneratingStructure(false);
    }
  };

  const handleUpdateProjectMeta = (updates: Partial<ProjectState>) => {
    setProject(prev => prev ? ({ ...prev, ...updates }) : null);
  };

  const handleUpdateTimeline = (data: any[]) => {
    setProject(prev => prev ? ({ ...prev, timelineAnalysis: data }) : null);
  };

  const handleNavigateToScene = (sceneId: string) => {
    setActiveSceneId(sceneId);
    setViewMode(ViewMode.SCRIPT);
  };

  // --- Render Views ---

  if (currentView === 'LANDING') {
    return (
      <>
        <LandingPage
          savedProjects={savedProjects}
          onCreateProject={handleCreateProject}
          onLoadProject={handleLoadRecentProject}
          onOpenFile={handleOpenFile}
          isGenerating={isProjectInitializing}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
        <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      </>
    );
  }

  // WORKSPACE VIEW
  return (
    <div className="w-full h-screen bg-cinema-950 text-white font-ui overflow-auto relative">

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />

      {project && (
        <ProjectSettingsModal
          isOpen={isProjectSettingsOpen}
          onClose={() => setIsProjectSettingsOpen(false)}
          project={project}
          onUpdateProject={handleUpdateProjectMeta}
        />
      )}

      {/* Atmospheric Background */}
      <div className="absolute inset-0 bg-cinema-gradient z-0 fixed"></div>
      <div className="absolute top-[-20%] left-[-10%] w-[1000px] h-[1000px] bg-blue-900/5 blur-[150px] rounded-full pointer-events-none mix-blend-screen fixed"></div>

      {/* RIGID CONTENT CONTAINER */}
      <div className={`flex flex-col min-w-[1024px] min-h-[700px] h-full relative z-10 ${isFocusMode ? 'p-0' : 'p-8 gap-8'}`}>
        <div className="flex-1 flex gap-8 min-h-0 relative z-10">
          {/* Left Panel (Nav) */}
          {isNavOpen && !isFocusMode && (
            <div className="w-72 flex-shrink-0 animate-scale-in h-full">
              <NavPanel
                scenes={project?.scenes || []}
                characters={project?.characters || []}
                activeSceneId={activeSceneId}
                onSelectScene={setActiveSceneId}
                onAddScene={handleAddScene}
                onDeleteScene={handleDeleteScene}
                onGenerateStructure={handleGenerateStructure}
                onClose={() => setIsNavOpen(false)}
                onExitProject={handleExitProject}
                onAddCharacter={handleAddCharacter}
                onUpdateCharacter={handleUpdateCharacter}
                onDeleteCharacter={handleDeleteCharacter}
                onGenerateCharImage={handleGenerateCharImage}
                onSaveProject={handleSaveToFile}
                isGeneratingImage={isCharImageGenerating}
                onOpenSettings={() => setIsSettingsOpen(true)}
                onOpenProjectSettings={() => setIsProjectSettingsOpen(true)}
              />
            </div>
          )}

          {/* Center (Editor) */}
          <div className="flex-1 flex flex-col min-w-0 relative">
            {/* View Mode Switcher */}
            {!isFocusMode && (
              <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-30">
                <div className="glass-card rounded-full p-1 flex gap-1 shadow-2xl border border-white/10 bg-black/60 backdrop-blur-md">
                  <button
                    onClick={() => setViewMode(ViewMode.SCRIPT)}
                    className={`px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${viewMode === ViewMode.SCRIPT ? 'bg-cinema-red text-white shadow-lg' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                  >
                    Scene
                  </button>
                  <button
                    onClick={() => setViewMode(ViewMode.FULL_SCRIPT)}
                    className={`px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${viewMode === ViewMode.FULL_SCRIPT ? 'bg-cinema-red text-white shadow-lg' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                  >
                    Full Script
                  </button>
                  <button
                    onClick={() => setViewMode(ViewMode.STORYBOARD)}
                    className={`px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${viewMode === ViewMode.STORYBOARD ? 'bg-cinema-red text-white shadow-lg' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                  >
                    Visuals
                  </button>
                  <button
                    onClick={() => setViewMode(ViewMode.TIMELINE)}
                    className={`px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${viewMode === ViewMode.TIMELINE ? 'bg-cinema-red text-white shadow-lg' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                  >
                    <Clock size={12} /> Map
                  </button>
                </div>
              </div>
            )}

            {activeScene ? (
              <div className={`flex-1 overflow-hidden shadow-2xl border border-white/5 relative animate-fade-in ${isFocusMode ? 'rounded-none border-none' : 'rounded-2xl'}`}>
                {viewMode === ViewMode.SCRIPT ? (
                  <ScriptEditor
                    scene={activeScene}
                    onUpdate={handleScriptUpdate}
                    onGenerateVisual={handleGenerateVisual}
                    onSaveProject={handleSaveToFile}
                    onExportPDF={handleExportPDF}
                    isFocusMode={isFocusMode}
                    onToggleFocusMode={() => setIsFocusMode(!isFocusMode)}
                  />
                ) : viewMode === ViewMode.FULL_SCRIPT ? (
                  <FullScriptEditor
                    scenes={project.scenes}
                    onUpdateScene={(sceneId, content) => {
                      setProject(prev => prev ? ({
                        ...prev,
                        scenes: prev.scenes.map(s => s.id === sceneId ? { ...s, content } : s)
                      }) : null);
                    }}
                    onSaveProject={handleSaveToFile}
                    onExportPDF={handleExportPDF}
                  />
                ) : viewMode === ViewMode.STORYBOARD ? (
                  <div className="w-full h-full bg-cinema-900">
                    <StoryboardPanel
                      scene={activeScene}
                      isGenerating={isImageGenerating}
                      onDeleteFrame={handleDeleteFrame}
                    />
                  </div>
                ) : (
                  <ChronologicalMap
                    scenes={project.scenes}
                    timelineData={project.timelineAnalysis}
                    onUpdateTimeline={handleUpdateTimeline}
                    onNavigateToScene={handleNavigateToScene}
                    preferredModel={preferredModel}
                  />
                )}
              </div>
            ) : (
              <div className="flex-1 rounded-2xl border border-white/5 bg-white/5 backdrop-blur-md flex items-center justify-center text-white/30 uppercase tracking-widest text-xs">
                {project?.scenes.length === 0 ? "No scenes. Add one to start." : "Select a scene"}
              </div>
            )}
          </div>

          {/* Right Panel (Chat) */}
          {isOracleOpen && !isFocusMode && (
            <div className="w-96 flex-shrink-0 animate-scale-in h-full">
              <div className="h-full rounded-2xl overflow-hidden shadow-2xl border border-white/5 bg-black/20 backdrop-blur-xl">
                <OracleChat
                  messages={messages}
                  onSendMessage={handleSendMessage}
                  isProcessing={isChatProcessing}
                  onClose={() => setIsOracleOpen(false)}
                  currentModel={preferredModel}
                  onModelChange={setPreferredModel}
                  personaName={project?.directorPersona || 'Co-Director'}
                />
              </div>
            </div>
          )}
        </div>

        {/* Bottom Timeline */}
        {!isFocusMode && (
          <div className="h-32 flex-shrink-0 z-20 relative animate-slide-up">
            <Timeline
              scenes={project?.scenes || []}
              activeSceneId={activeSceneId}
              onSelectScene={setActiveSceneId}
              onReorder={handleReorderScenes}
            />
          </div>
        )}

        {/* Toggle Buttons */}
        {!isNavOpen && !isFocusMode && (
          <button onClick={() => setIsNavOpen(true)} className="fixed left-4 top-1/2 z-40 p-3 bg-cinema-red rounded-full text-white shadow-[0_0_20px_rgba(229,9,20,0.5)] hover:scale-110 transition">
            <PanelLeft size={20} />
          </button>
        )}
        {!isOracleOpen && !isFocusMode && (
          <button onClick={() => setIsOracleOpen(true)} className="fixed right-4 top-1/2 z-40 p-3 bg-cinema-red rounded-full text-white shadow-[0_0_20px_rgba(229,9,20,0.5)] hover:scale-110 transition">
            <PanelRight size={20} />
          </button>
        )}
      </div>
    </div>
  );
};

export default App;
