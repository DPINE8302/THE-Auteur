
export enum ViewMode {
  SCRIPT = 'SCRIPT',
  STORYBOARD = 'STORYBOARD',
  WHITEBOARD = 'WHITEBOARD',
  TIMELINE = 'TIMELINE',
  FULL_SCRIPT = 'FULL_SCRIPT'
}

export enum MessageSender {
  USER = 'USER',
  AI = 'AI',
  SYSTEM = 'SYSTEM'
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: MessageSender;
  timestamp: number;
  attachments?: string[]; // base64 images
}

export interface Character {
  id: string;
  name: string;
  archetype: string;
  description: string;
  avatarUrl?: string; // URL or base64
}

export interface StoryboardFrame {
  id: string;
  sceneId: string;
  description: string;
  imageUrl?: string;
  shotType?: string; // ECU, MCU, Wide, etc.
}

export interface Scene {
  id: string;
  header: string; // e.g. INT. OFFICE - DAY
  content: string; // Raw text
  act: number;
  frames: StoryboardFrame[];
  // Timeline props
  estimatedDuration?: number; // seconds, default 60 per page approx
  intensity?: 'low' | 'medium' | 'high';
}

export interface TimelineNode {
  sceneId: string;
  sceneHeader: string;
  movieTimeIndex: number; // 1-based index in the script
  chronologicalOrder: number; // 1-based index in chronological time
  description: string; // Brief event description
  isFlashback: boolean;
}

export type DirectorPersona =
  | 'Standard'
  | 'Alfred Hitchcock'
  | 'Stanley Kubrick'
  | 'Steven Spielberg'
  | 'Martin Scorsese'
  | 'Quentin Tarantino'
  | 'Christopher Nolan'
  | 'Jean-Luc Godard'
  | 'Federico Fellini'
  | 'Akira Kurosawa'
  | 'Billy Wilder';

export interface ProjectState {
  id: string;
  title: string;
  logline: string;
  genre: string;
  scenes: Scene[];
  characters: Character[];
  lastModified: number;
  preferredModel?: string;
  // New Customization Fields
  directorPersona?: DirectorPersona;
  visualStyle?: string; // e.g. "Noir", "Cyberpunk", "Wes Anderson symmetry"
  tone?: string; // e.g. "Dark", "Hopeful", "Satirical"
  targetDuration?: string; // e.g. "Feature (120m)", "Short (15m)"
  timelineAnalysis?: TimelineNode[];
}

export interface SavedProject {
  id: string;
  title: string;
  logline: string;
  genre: string;
  lastModified: number;
}

export interface GeminiConfig {
  temperature: number;
  topK: number;
  topP: number;
}
