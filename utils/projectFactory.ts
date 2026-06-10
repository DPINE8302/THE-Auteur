import { ProjectState, SavedProject, Scene } from '../types';

const now = () => Date.now();

export const createSavedProject = (project: ProjectState, lastModified: number = project.lastModified): SavedProject => ({
  id: project.id,
  title: project.title,
  logline: project.logline,
  genre: project.genre,
  lastModified
});

export const createBlankProject = (model: string): ProjectState => {
  const timestamp = now();
  const firstScene: Scene = {
    id: `s_${timestamp}`,
    act: 1,
    header: 'INT. SCENE 1 - DAY',
    content: 'INT. SCENE 1 - DAY\n\n',
    frames: [],
    estimatedDuration: 60,
    intensity: 'low'
  };

  return {
    id: `proj_${timestamp}`,
    title: 'Untitled Project',
    logline: 'Logline pending...',
    genre: 'Drama',
    directorPersona: 'Standard',
    visualStyle: 'Cinematic',
    tone: 'Balanced',
    targetDuration: 'Feature Film (90m+)',
    characters: [],
    scenes: [firstScene],
    lastModified: timestamp,
    preferredModel: model
  };
};

export const createDemoProject = (): ProjectState => {
  const timestamp = now();

  return {
    id: 'demo_midnight_cut',
    title: 'The Midnight Cut',
    logline: 'A sleep-deprived film editor discovers that deleting frames from a cursed reel erases moments from real life.',
    genre: 'Supernatural Thriller',
    directorPersona: 'Standard',
    visualStyle: 'Neo-noir, practical light, rain-slick city streets',
    tone: 'Paranoid',
    targetDuration: 'Short Film (15m)',
    characters: [
      {
        id: 'demo_char_mara',
        name: 'Mara Vale',
        archetype: 'Obsessive editor',
        description: 'A brilliant late-night editor with ink-smudged hands, tired eyes, and a habit of counting frames under her breath.'
      },
      {
        id: 'demo_char_eli',
        name: 'Eli Cross',
        archetype: 'Archivist',
        description: 'A gentle preservationist who knows too much about lost reels and the people who handled them.'
      }
    ],
    scenes: [
      {
        id: 'demo_scene_1',
        act: 1,
        header: 'INT. EDITING BAY - NIGHT',
        content: 'INT. EDITING BAY - NIGHT\n\nRain ticks against a blacked-out window. MARA VALE scrubs through a damaged 16mm reel, frame by frame.\n\nOn screen: a woman crosses an empty street. Mara blinks. The woman is suddenly gone.\n\nMARA\nThat was not a splice.\n\nThe power flickers. Somewhere in the room, a film can rolls by itself and taps her shoe.',
        frames: [],
        estimatedDuration: 120,
        intensity: 'medium'
      },
      {
        id: 'demo_scene_2',
        act: 1,
        header: 'INT. ARCHIVE BASEMENT - LATER',
        content: 'INT. ARCHIVE BASEMENT - LATER\n\nELI CROSS unlocks a cage of nitrate film. He watches Mara hold up the reel like evidence.\n\nELI\nSome films preserve history. Some keep editing it.\n\nMara laughs once, dry and humorless. Then she notices a missing-person flyer on the wall. The woman from the frame smiles back at her.',
        frames: [],
        estimatedDuration: 150,
        intensity: 'high'
      },
      {
        id: 'demo_scene_3',
        act: 2,
        header: 'EXT. RAIN-SLICK STREET - DAWN',
        content: 'EXT. RAIN-SLICK STREET - DAWN\n\nMara steps into the exact street from the reel. The city is waking, but every pedestrian moves a half-second out of sync.\n\nShe raises her phone to record. The screen shows a different version of the street: empty, waiting, already cut.',
        frames: [],
        estimatedDuration: 110,
        intensity: 'medium'
      }
    ],
    timelineAnalysis: [
      {
        sceneId: 'demo_scene_1',
        sceneHeader: 'INT. EDITING BAY - NIGHT',
        movieTimeIndex: 1,
        chronologicalOrder: 2,
        description: 'Mara discovers the reel can remove people from reality.',
        isFlashback: false
      },
      {
        sceneId: 'demo_scene_2',
        sceneHeader: 'INT. ARCHIVE BASEMENT - LATER',
        movieTimeIndex: 2,
        chronologicalOrder: 1,
        description: 'Eli reveals the archive has seen the reel before.',
        isFlashback: true
      },
      {
        sceneId: 'demo_scene_3',
        sceneHeader: 'EXT. RAIN-SLICK STREET - DAWN',
        movieTimeIndex: 3,
        chronologicalOrder: 3,
        description: 'Mara enters the location from the cursed footage.',
        isFlashback: false
      }
    ],
    lastModified: timestamp,
    preferredModel: 'gemini-3.5-flash'
  };
};
