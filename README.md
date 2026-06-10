# Auteur.ai - The AI Co-Director

Auteur.ai is an intelligent filmmaking companion that bridges the gap between synapse and cinema. Powered by Google's Gemini 3 model family, it assists filmmakers in writing scripts, visualizing shots, managing production metadata, and analyzing narrative structure in a unified, cinematic interface.

## Key Features

### 1. **Intelligent Scriptwriting**
   - **AI Co-Director**: A context-aware chat assistant that understands your characters, plot, and tone.
   - **Beat Sheet Generation**: Instantly structure a logline into a playable scene sequence.
   - **Dialogue Improvisation**: Select text in the script editor and ask the AI to generate "Sharp", "Subtextual", or "Emotional" variations.
   - **Proofread & Tune**: AI-powered script correction that fixes typos, grammar, and formatting while preserving creative intent.
   - **Full Script Editing**: Work on individual scenes or view and edit your entire screenplay in a continuous view.

### 2. **Visual Realization (Storyboards & Casting)**
   - **Text-to-Image**: Highlight any line of action in your script to generate a cinematic storyboard frame.
   - **Character Portraits**: Generate casting reference images based on archetype and description.
   - **Digital Dailies**: View your generated shots in a high-fidelity lightbox mode.

### 3. **Dynamic Project Management**
   - **Director Personas**: Switch the AI's personality (e.g., "Hitchcock", "Tarantino", "Kubrick") to get feedback tailored to specific cinematic styles.
   - **Timeline Editor**: Drag-and-drop scenes to restructure your narrative flow.
   - **Chronological Map**: Visualize non-linear storytelling by plotting Movie Time vs. Chronological Time.
   - **Local Persistence**: Projects are saved to your browser's local storage, with option to export `.auteur.json` files.
   - **No-Key Exploration**: Open a sample project or start a blank script before connecting Gemini.

### 4. **Advanced Editing Tools**
   - **Focus Mode**: Distraction-free writing environment that hides all UI elements.
   - **PDF Export**: Export individual scenes or entire scripts to professionally formatted PDFs with title pages.
   - **Scene-Specific AI Tools**: Oracle can now update any scene by index, not just the active one.

## Setup & Configuration

### Prerequisites
- Node.js 20+
- Optional: a Google Gemini API key for AI generation. Free tier keys are available at [Google AI Studio](https://aistudio.google.com/app/apikey).

### Getting Started
```bash
npm install
npm run dev
```

Then open the local Vite URL shown in your terminal.

You can explore the sample project or start a blank script without an API key. Add a Gemini key from Settings when you want AI project generation, chat rewrites, proofreading, beat sheets, storyboards, or cast portraits.

## Usage Tips

- **View Modes**: Use the switcher at the top to navigate between:
  - **Scene**: Edit individual scenes with full AI assistance
  - **Full Script**: View and edit your entire screenplay continuously
  - **Visuals**: Browse storyboard frames and character portraits
  - **Map**: Analyze non-linear storytelling with the chronological timeline
- **Context Awareness**: The Chat Assistant knows which scene you are currently editing. You can say "Rewrite this scene to be more intense" without copying the text.
- **Proofread**: Click the purple wand icon to instantly fix typos, grammar, and formatting issues in your script.
- **Beat Sheets**: Use the scene panel's structure generator to replace the scene list with a new AI-generated sequence.
- **Casting**: Use the Cast tab to manage characters and generate portrait references.
- **Models**:
    - **Gemini 3.5 Flash**: Fast, production-friendly default for structure, chat, dialogue, and proofreading.
    - **Gemini 3.1 Pro Preview**: Deep reasoning for complex story logic and high-thinking work (requires appropriate API permissions).
    - **Gemini 3.1 Flash-Lite**: Lower-cost option for lightweight drafting and high-volume workflows.
    - **Gemini 3.1 Flash Image**: Used automatically for storyboard frames and character portraits.

## Technical Stack
- **Frontend**: React 19, Tailwind CSS
- **AI**: Google GenAI SDK (`@google/genai`)
- **Icons**: Lucide React
- **PDF Export**: Browser print/PDF flow with screenplay formatting
- **Deployment**: Static SPA (Single Page Application)
- **Repository Hygiene**: Dependencies are installed from `package-lock.json`; `node_modules` and build output are ignored.

## Quality Commands

```bash
npm run typecheck
npm run build
```

## Version
Current Version: **0.2.0**

---
*Directed by You. Co-Directed by AI.*
