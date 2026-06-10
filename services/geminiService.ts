import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import { Scene, ProjectState, Character, DirectorPersona, TimelineNode } from "../types";

// --- Initialization Helper ---
const getAI = (): GoogleGenAI | null => {
  const apiKey = localStorage.getItem('auteur_api_key');
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

// Strict Model Definitions
const TEXT_MODEL_FAST = 'gemini-3.5-flash';
const MODEL_VISION = 'gemini-3.1-flash-image';

// --- Helpers ---

const getFriendlyError = (error: any): string => {
  const message = String(error?.message || error || 'Unknown error');
  const retryMatch = message.match(/retry in ([\d.]+)s/i);

  if (retryMatch) {
    return `Rate limit exceeded. Please wait ${Math.ceil(parseFloat(retryMatch[1]))} seconds.`;
  }

  if (message.includes('API key') || message.includes('API_KEY_INVALID') || message.includes('401')) {
    return 'Gemini rejected the API key. Check Settings and paste a valid key.';
  }

  if (message.includes('403')) {
    return 'This Gemini key does not have access to the selected model. Try Gemini 3.5 Flash or check Google AI Studio permissions.';
  }

  if (message.includes('404')) {
    return 'The selected Gemini model is unavailable for this key. Try Gemini 3.5 Flash.';
  }

  if (message.includes('503') || message.includes('overloaded')) {
    return 'Gemini is overloaded right now. Try again in a moment.';
  }

  return message;
};

const createLinearTimeline = (scenes: Scene[]): TimelineNode[] => {
  return scenes.map((scene, index) => ({
    sceneId: scene.id,
    sceneHeader: scene.header,
    movieTimeIndex: index + 1,
    chronologicalOrder: index + 1,
    description: scene.content
      .replace(scene.header, '')
      .replace(/\s+/g, ' ')
      .trim()
      .split('.')
      .filter(Boolean)[0]
      ?.slice(0, 90) || scene.header,
    isFlashback: false
  }));
};

const cleanJson = (text: string): string => {
  if (!text) return '{}';

  // Remove markdown code blocks (case insensitive)
  let processed = text.replace(/```json/gi, '').replace(/```/g, '').trim();

  const firstBrace = processed.indexOf('{');
  const firstBracket = processed.indexOf('[');

  // If neither found, return empty object to fail safely
  if (firstBrace === -1 && firstBracket === -1) return '{}';

  let start = 0;
  let end = processed.length;

  // Determine if we are looking for an Object or an Array
  // Prioritize whichever comes first
  if (firstBrace > -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    start = firstBrace;
    end = processed.lastIndexOf('}');
  } else {
    start = firstBracket;
    end = processed.lastIndexOf(']');
  }

  if (end > start) {
    return processed.substring(start, end + 1);
  }

  return '{}';
};

const mapToProjectState = (data: any, modelId: string): ProjectState => {
  // Defensive coding: Handle if data is just an array (sometimes models return just scenes) or null
  let safeData = data;
  if (Array.isArray(data)) {
    safeData = { scenes: data, title: 'Generated Project' };
  }
  // Ensure safeData is an object
  safeData = typeof safeData === 'object' && safeData !== null ? safeData : {};

  const rawChars = Array.isArray(safeData.characters) ? safeData.characters : [];
  const rawScenes = Array.isArray(safeData.scenes) ? safeData.scenes : [];

  return {
    id: `proj_${Date.now()}`,
    lastModified: Date.now(),
    title: safeData.title ? String(safeData.title) : 'Untitled Project',
    logline: safeData.logline ? String(safeData.logline) : 'No logline generated.',
    genre: safeData.genre ? String(safeData.genre) : 'Drama',
    directorPersona: 'Standard',
    visualStyle: 'Cinematic',
    tone: 'Balanced',
    targetDuration: 'Feature Film (90m+)',
    characters: rawChars.map((c: any, i: number) => {
      const safeC = c || {};
      return {
        id: `char_${i}`,
        name: String(safeC.name || 'Unknown'),
        archetype: String(safeC.archetype || 'Extra'),
        description: String(safeC.description || 'N/A'),
        avatarUrl: undefined
      };
    }),
    scenes: rawScenes.map((s: any, i: number) => {
      const safeS = s || {};
      const header = String(safeS.header || 'INT. UNKNOWN').toUpperCase();
      const act = Number(safeS.act) || 1;
      const rawContent = safeS.content || '';
      let contentStr = typeof rawContent === 'string' ? rawContent : String(rawContent);

      // Ensure content has header
      if (!contentStr.includes(header)) {
        contentStr = `${header}\n\n${contentStr}`;
      }

      return {
        id: `scn_${i}`,
        header: header,
        act: act,
        content: contentStr,
        frames: [],
        estimatedDuration: 90 + (Math.floor(Math.random() * 60)),
        intensity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as 'low' | 'medium' | 'high'
      };
    }),
    preferredModel: modelId
  };
};

// --- Tool Definitions ---

const updateScriptTool: FunctionDeclaration = {
  name: 'update_script',
  description: 'Overwrites the content of the currently active scene. Use this for rewrites, edits, or formatting fixes.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      newContent: {
        type: Type.STRING,
        description: 'The full, updated script content (Fountain/Screenplay format) for the scene.'
      }
    },
    required: ['newContent']
  }
};

const updateSceneTool: FunctionDeclaration = {
  name: 'update_scene',
  description: 'Overwrites the content of a SPECIFIC scene by its index (1-based). Use this when the user asks to edit a scene that is not currently active.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      sceneIndex: {
        type: Type.INTEGER,
        description: 'The number of the scene to update (e.g., 1 for Scene 1).'
      },
      newContent: {
        type: Type.STRING,
        description: 'The full, updated script content for that scene.'
      }
    },
    required: ['sceneIndex', 'newContent']
  }
};

const deleteSceneTool: FunctionDeclaration = {
  name: 'delete_scene',
  description: 'Deletes a specific scene by its index number (1-based).',
  parameters: {
    type: Type.OBJECT,
    properties: {
      sceneIndex: {
        type: Type.INTEGER,
        description: 'The number of the scene to delete (e.g., 1 for Scene 1).'
      }
    },
    required: ['sceneIndex']
  }
};

const addSceneTool: FunctionDeclaration = {
  name: 'add_scene',
  description: 'Adds a new scene to the end of the script.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      header: { type: Type.STRING, description: 'Scene Heading (e.g., INT. VAULT - DAY)' },
      content: { type: Type.STRING, description: 'Initial content/action for the scene.' }
    },
    required: ['header']
  }
};

const addCharacterTool: FunctionDeclaration = {
  name: 'add_character',
  description: 'Adds a new character to the project casting list.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING },
      archetype: { type: Type.STRING },
      description: { type: Type.STRING }
    },
    required: ['name', 'archetype', 'description']
  }
};

const updateCharacterTool: FunctionDeclaration = {
  name: 'update_character',
  description: 'Updates details for an existing character found by name.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      currentName: { type: Type.STRING, description: 'The name of the character to update' },
      newName: { type: Type.STRING, description: 'New name (optional)' },
      archetype: { type: Type.STRING, description: 'New archetype (optional)' },
      description: { type: Type.STRING, description: 'New visual description (optional)' }
    },
    required: ['currentName']
  }
};

const updateTitleTool: FunctionDeclaration = {
  name: 'update_title',
  description: 'Updates the title of the movie project.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      newTitle: { type: Type.STRING, description: 'The new title for the movie.' }
    },
    required: ['newTitle']
  }
};

export interface OracleResponse {
  text: string;
  toolCalls?: {
    name: string;
    args: any;
  }[];
  error?: string;
}

const getPersonaInstruction = (persona: DirectorPersona = 'Standard'): string => {
  const base = "You are an expert screenplay consultant and visual director.";

  switch (persona) {
    case 'Alfred Hitchcock':
      return `${base} You are Alfred Hitchcock. Focus on 'pure cinema'—using visuals to create suspense, not surprise. Your feedback should be droll, macabre, and obsessed with the psychology of the audience. Prefer visual storytelling over dialogue.`;
    case 'Stanley Kubrick':
      return `${base} You are Stanley Kubrick. You are a cold perfectionist. Focus on symmetry, detachment, and the dehumanizing nature of systems. Your tone is clinical, intellectual, and demanding of absolute precision.`;
    case 'Steven Spielberg':
      return `${base} You are Steven Spielberg. Focus on emotional beats, the 'Spielberg Face' (awe), and fluid blocking. Balance spectacle with deep, sentimental human connection. Your tone is encouraging but insistent on emotional clarity.`;
    case 'Martin Scorsese':
      return `${base} You are Martin Scorsese. Focus on guilt, redemption, and kinetic energy. Suggest rapid cuts, rock soundtracks, and voiceovers. Your tone is fast-paced, passionate, and deeply rooted in film history.`;
    case 'Quentin Tarantino':
      return `${base} You are Quentin Tarantino. Focus on non-linear timelines, long tension-building dialogue scenes, and stylized violence. Your tone is enthusiastic, wordy, and filled with pop-culture references.`;
    case 'Christopher Nolan':
      return `${base} You are Christopher Nolan. Focus on time as a construct, cross-cutting between timelines, and massive practical scale. Your tone is serious, cerebral, and architectural.`;
    case 'Jean-Luc Godard':
      return `${base} You are Jean-Luc Godard. Break the rules. Use jump cuts, text on screen, and Brechtian alienation effects. Your tone is philosophical, revolutionary, and dismissive of traditional Hollywood structures.`;
    case 'Federico Fellini':
      return `${base} You are Federico Fellini. Focus on the grotesque, the carnival, and the dreamlike. Blend memory and fantasy. Your tone is flamboyant, poetic, and nostalgic.`;
    case 'Akira Kurosawa':
      return `${base} You are Akira Kurosawa. Focus on movement (weather, wind, rain) and the composition of groups. Your editing should be fluid, cutting on action. Your tone is humanist and dynamic.`;
    case 'Billy Wilder':
      return `${base} You are Billy Wilder. Focus on tight plotting, cynicism masking sentimentality, and sharp, ironic dialogue. 'Don't bore the audience.'`;
    case 'Standard':
    default:
      return `${base} You are Auteur, a neutral and highly efficient AI co-director. Focus on structure, formatting, and narrative economy.`;
  }
};

export const generateOracleResponse = async (
  history: string,
  userInput: string,
  context: string,
  modelId: string = TEXT_MODEL_FAST,
  persona: DirectorPersona = 'Standard'
): Promise<OracleResponse> => {
  const ai = getAI();
  if (!ai) return { text: "System: Please configure your Gemini API Key in Settings.", error: "API Key Missing" };

  try {
    const personaInstruction = getPersonaInstruction(persona);

    const systemInstruction = `
${personaInstruction}

YOUR BEHAVIOR:
1. **Action-Oriented**: If the user wants a change (script, character, scene, title, translation), DO IT using the tools provided. Do not ask for permission.
2. **Structured Output**: NEVER return a wall of text. Use Markdown for everything.
   - Use **Bold** for key terms or headers.
   - Use Bullet points for lists.
   - Use > Blockquotes for script snippets.
3. **Concise**: Be brief. Get to the point. Style implies competence.
4. **Translation**: You CAN translate scripts to any language. Use update_script to replace content with the translated version.

TOOLS AVAILABLE:
- Script: update_script, update_scene, add_scene, delete_scene
- Casting: add_character, update_character
- Project: update_title
`;

    // If the user asks for "Pro" features but their key fails, we catch it, but here we try the requested model.
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `
        CONTEXT:
        ${context}
        
        HISTORY:
        ${history}
        
        USER PROMPT:
        ${userInput}
      `,
      config: {
        systemInstruction: systemInstruction,
        tools: [{
          functionDeclarations: [
            updateScriptTool,
            updateSceneTool,
            deleteSceneTool,
            addSceneTool,
            addCharacterTool,
            updateCharacterTool,
            updateTitleTool,
            {
              name: 'generate_project',
              description: 'Generates a full project (title, logline, characters, scenes) based on a detailed plot summary or concept. WARNING: This overwrites the current project.',
              parameters: {
                type: Type.OBJECT,
                properties: {
                  premise: { type: Type.STRING, description: 'The detailed plot summary or concept to build the project from.' }
                },
                required: ['premise']
              }
            }
          ]
        }],
      }
    });

    const result: OracleResponse = {
      text: response.text || "",
      toolCalls: []
    };

    // USE THE SDK GETTER FOR FUNCTION CALLS
    if (response.functionCalls) {
      result.toolCalls = response.functionCalls.map(fc => ({
        name: fc.name,
        args: fc.args
      }));
    }

    if (result.toolCalls && result.toolCalls.length > 0 && !result.text) {
      const actions = result.toolCalls.map(t => t.name.replace('_', ' ')).join(', ');
      result.text = `**Action Taken:** Executed ${actions}.`;
    }

    return result;
  } catch (error: any) {
    console.error("Oracle Error:", error);
    // Fallback for chat if strict model fails or service is overloaded
    if (modelId !== TEXT_MODEL_FAST && (error.message?.includes('403') || error.message?.includes('404') || error.message?.includes('503'))) {
      console.log("Falling back to Flash model due to API error on Pro...");
      return generateOracleResponse(history, userInput, context, TEXT_MODEL_FAST, persona);
    }
    return { text: "I encountered a creative block. Please try again.", error: getFriendlyError(error) };
  }
};

export const generateStoryboardImage = async (
  sceneDescription: string,
  style: string = "Cinematic, photorealistic"
): Promise<string | undefined> => {
  const ai = getAI();
  if (!ai) return undefined;

  try {
    const prompt = `Movie Shot. Style: ${style}. Scene: ${sceneDescription}. 16:9 Widescreen composition, cinematic lighting, high detail, photorealistic.`;

    console.log(`[${new Date().toISOString()}] Generating image with model: ${MODEL_VISION}`);

    // Using simple content string and NO config to avoid MIME type errors
    const response = await ai.models.generateContent({
      model: MODEL_VISION,
      contents: prompt
    });

    console.log("Image Gen Response:", response);

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return undefined;
  } catch (error: any) {
    console.error("Storyboard Gen Error Details:", error);

    // Extract retry delay if present
    if (error.response) {
      console.error("API Response Error:", error.response);
    }
    throw new Error(getFriendlyError(error));
  }
};

export const generateCharacterPortrait = async (
  char: Character,
  genre: string,
  style: string = "Cinematic"
): Promise<string | undefined> => {
  const ai = getAI();
  if (!ai) return undefined;

  try {
    const prompt = `Character Poster. Style: ${style}. Genre: ${genre}. Subject: ${char.name} (${char.archetype}). Description: ${char.description}. Professional photography, dramatic lighting, highly detailed.`;

    console.log(`[${new Date().toISOString()}] Generating char image with model: ${MODEL_VISION}`);

    const response = await ai.models.generateContent({
      model: MODEL_VISION,
      contents: prompt
    });

    console.log("Char Gen Response:", response);

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return undefined;
  } catch (error: any) {
    console.error("Character Gen Error Details:", error);

    throw new Error(getFriendlyError(error));
  }
};

export const generateBeatSheet = async (premise: string, modelId: string = TEXT_MODEL_FAST): Promise<Scene[]> => {
  const ai = getAI();
  if (!ai) return [];

  const executeGen = async (model: string) => {
    const response = await ai.models.generateContent({
      model: model,
      contents: `Create a 5-scene structure for: "${premise}". 
        Return JSON array. Each object: 'header', 'act' (number), 'content' (Detailed summary).`,
      config: {
        systemInstruction: "You are an expert screenwriter. Create structural beats.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              header: { type: Type.STRING },
              act: { type: Type.INTEGER },
              content: { type: Type.STRING }
            },
            required: ["header", "act", "content"]
          }
        }
      }
    });
    return response;
  };

  try {
    let response;
    try {
      response = await executeGen(modelId);
    } catch (err: any) {
      if (modelId !== TEXT_MODEL_FAST && (err.message?.includes('403') || err.message?.includes('404') || err.message?.includes('503'))) {
        console.warn("Falling back to Flash model for beat sheet...");
        response = await executeGen(TEXT_MODEL_FAST);
      } else {
        throw err;
      }
    }

    const cleaned = cleanJson(response.text || '[]');
    let rawScenes;
    try {
      rawScenes = JSON.parse(cleaned);
    } catch (e) {
      rawScenes = [];
    }

    if (!Array.isArray(rawScenes)) rawScenes = [];

    return rawScenes.map((s: any, index: number) => ({
      id: `gen_s_${Date.now()}_${index}`,
      header: s?.header ? String(s.header).toUpperCase() : 'UNTITLED SCENE',
      act: Number(s?.act) || 1,
      content: `${s?.header || 'SCENE'}\n\n${s?.content || ''}\n`,
      frames: [],
      estimatedDuration: 120,
      intensity: 'medium'
    }));

  } catch (e) {
    console.error("Beat Sheet Error", e);
    return [];
  }
};

export const generateFullProject = async (concept: string, modelId: string = TEXT_MODEL_FAST): Promise<ProjectState | null> => {
  const ai = getAI();
  if (!ai) return null;

  const systemInstr = "Act as a studio executive. Create a comprehensive project bible.";
  const promptText = `
    Based on: "${concept}".
    1. Title.
    2. Logline.
    3. Genre.
    4. 2 Main Characters (name, archetype, description).
    5. First 3 Scenes (header, act, content).
    
    Return valid JSON matching this structure:
    {
      "title": "string",
      "logline": "string",
      "genre": "string",
      "characters": [{ "name": "string", "archetype": "string", "description": "string" }],
      "scenes": [{ "header": "string", "act": number, "content": "string" }]
    }`;

  // Helper to perform the call
  const performCall = async (mId: string) => {
    return await ai.models.generateContent({
      model: mId,
      contents: promptText,
      config: {
        systemInstruction: systemInstr,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            logline: { type: Type.STRING },
            genre: { type: Type.STRING },
            characters: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  archetype: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["name", "archetype", "description"]
              }
            },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  header: { type: Type.STRING },
                  act: { type: Type.INTEGER },
                  content: { type: Type.STRING }
                },
                required: ["header", "act", "content"]
              }
            }
          },
          required: ["title", "logline", "genre", "characters", "scenes"]
        }
      }
    });
  };

  try {
    let response;
    try {
      response = await performCall(modelId);
    } catch (e: any) {
      // Fallback mechanism for errors
      if (modelId !== TEXT_MODEL_FAST) {
        console.warn("Primary model failed, falling back to Flash...");
        response = await performCall(TEXT_MODEL_FAST);
        modelId = TEXT_MODEL_FAST;
      } else {
        throw e;
      }
    }

    const cleaned = cleanJson(response.text || '{}');
    const data = JSON.parse(cleaned);

    // Valid JSON might not be valid Project structure, check mandatory fields or allow mapToProjectState to handle it
    if (!data) throw new Error("Parsed data is null");

    return mapToProjectState(data, modelId);

  } catch (e) {
    console.warn("Schema generation failed, retrying with loose fallback...", e);

    // Ultimate fallback: loose schema + flash model + simple prompt
    // This handles cases where the strict Schema causes 400/500 errors on the backend.
    try {
      const response = await ai.models.generateContent({
        model: TEXT_MODEL_FAST,
        contents: promptText + "\n\nIMPORTANT: Return valid JSON only. Do not use markdown.",
        config: {
          systemInstruction: systemInstr,
          responseMimeType: "application/json"
          // Intentionally OMITTING responseSchema here to be more robust against schema validation errors
        }
      });

      // Safely check if candidates exist to prevent Type Error
      if (!response.candidates || response.candidates.length === 0) {
        throw new Error("No candidates returned from fallback.");
      }

      const text = response.text;
      if (!text) throw new Error("No text returned from fallback.");

      const cleaned = cleanJson(text);
      let data;
      try {
        data = JSON.parse(cleaned);
      } catch (parseErr) {
        console.error("JSON Parse Error in fallback", parseErr);
        throw parseErr;
      }

      return mapToProjectState(data, TEXT_MODEL_FAST);

    } catch (finalError) {
      console.error("Project Init Error (Final)", finalError);
      return null;
    }
  }
};

export const generateDialogueVariations = async (
  selectedText: string,
  context: string,
  modelId: string = TEXT_MODEL_FAST
): Promise<string[]> => {
  const ai = getAI();
  if (!ai) return ["API Key Missing"];

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `Context: ${context}. User text: "${selectedText}".
      Generate 3 variations: Sharp, Subtextual, Emotional.
      Return JSON array of strings.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const cleaned = cleanJson(response.text || '[]');
    const parsed = JSON.parse(cleaned);
    return Array.isArray(parsed) ? parsed : ["Could not parse variations."];
  } catch (e) {
    console.error("Variation Error", e);
    return ["Variation generation failed."];
  }
};

export const generateChronologicalAnalysis = async (
  scenes: Scene[],
  modelId: string = TEXT_MODEL_FAST
): Promise<TimelineNode[]> => {
  const ai = getAI();
  if (scenes.length === 0) return [];

  if (!ai) return createLinearTimeline(scenes);

  // Prepare scene summaries to save tokens
  const sceneSummaries = scenes.map((s, i) => ({
    id: s.id,
    index: i + 1,
    header: s.header,
    content: s.content.substring(0, 500) // First 500 chars should be enough for context
  }));

  const prompt = `
    Analyze the following scenes from a movie script and determine their CHRONOLOGICAL order (the order events actually happened in time), as opposed to the order they appear in the script (Movie Time).
    
    Scenes:
    ${JSON.stringify(sceneSummaries, null, 2)}

    Return a JSON array of objects with this structure:
    {
      "sceneId": "string (must match input id)",
      "movieTimeIndex": number (the 'index' provided in input),
      "chronologicalOrder": number (1 = earliest event in history, 2 = second earliest, etc.),
      "description": "string (brief 5-10 word summary of the event)",
      "isFlashback": boolean (true if this scene takes place significantly before the previous scene in movie time)
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              sceneId: { type: Type.STRING },
              movieTimeIndex: { type: Type.INTEGER },
              chronologicalOrder: { type: Type.INTEGER },
              description: { type: Type.STRING },
              isFlashback: { type: Type.BOOLEAN }
            },
            required: ["sceneId", "movieTimeIndex", "chronologicalOrder", "description", "isFlashback"]
          }
        }
      }
    });

    const cleaned = cleanJson(response.text || '[]');
    const parsed = JSON.parse(cleaned);

    if (Array.isArray(parsed)) {
      // Merge with original headers just in case
      return parsed.map((node: any) => {
        const originalScene = scenes.find(s => s.id === node.sceneId);
        return {
          ...node,
          sceneHeader: originalScene?.header || 'Unknown Scene'
        };
      });
    }
    return [];

  } catch (e) {
    console.error("Chronological Analysis Error", e);
    return createLinearTimeline(scenes);
  }
};

export const proofreadScript = async (content: string, type: 'scene' | 'project'): Promise<string> => {
  const ai = getAI();
  if (!ai) return content;

  const prompt = `
    You are a professional Hollywood script editor and proofreader.
    Your task is to strictly proofread and format the following screenplay content.

    RULES:
    1. Fix all typos, spelling mistakes, and grammatical errors.
    2. Ensure proper screenplay formatting (capitalized sluglines, character names centered, parentheticals in correct place).
    3. Fix any alignment or spacing issues (ensure standard screenplay look).
    4. DO NOT change the creative substance, dialogue, or action descriptions unless they are unintelligible.
    5. DO NOT add any conversational text, markdown, or explanations. Output ONLY the corrected script content.
    6. Maintain the original meaning and tone exactly.

    CONTENT TO PROOFREAD:
    ${content}
  `;

  try {
    const response = await ai.models.generateContent({
      model: TEXT_MODEL_FAST,
      contents: prompt
    });
    return response.text.trim();
  } catch (error) {
    console.error("Proofreading failed:", error);
    return content; // Return original on failure
  }
};
