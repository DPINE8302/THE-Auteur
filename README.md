# Auteur.ai - The AI Co-Director

Auteur.ai is an intelligent filmmaking companion that bridges the gap between synapse and cinema. Powered by Google's Gemini 2.5 and 3.0 models, it assists filmmakers in writing scripts, visualizing shots, managing production metadata, and analyzing narrative structure in a unified, cinematic interface.

## 🌟 Key Features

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

### 4. **Advanced Editing Tools**
   - **Focus Mode**: Distraction-free writing environment that hides all UI elements.
   - **PDF Export**: Export individual scenes or entire scripts to professionally formatted PDFs with title pages.
   - **Scene-Specific AI Tools**: Oracle can now update any scene by index, not just the active one.

## 🛠️ Setup & Configuration

### Prerequisites
- A **Google Gemini API Key** (Free tier available at [Google AI Studio](https://aistudio.google.com/app/apikey)).

### Getting Started
1. Launch the application.
2. Click the **Settings (Gear Icon)** in the top right corner.
3. Paste your Gemini API Key.
4. Enter a concept in the landing page input (e.g., "A cyberpunk noir about a robot detective") and hit Enter.

## 🎥 Usage Tips

- **View Modes**: Use the switcher at the top to navigate between:
  - **Scene**: Edit individual scenes with full AI assistance
  - **Full Script**: View and edit your entire screenplay continuously
  - **Visuals**: Browse storyboard frames and character portraits
  - **Map**: Analyze non-linear storytelling with the chronological timeline
- **Context Awareness**: The Chat Assistant knows which scene you are currently editing. You can say "Rewrite this scene to be more intense" without copying the text.
- **Proofread**: Click the purple wand icon to instantly fix typos, grammar, and formatting issues in your script.
- **Models**:
    - **Flash 2.5**: Fast, efficient, good for structure and dialogue.
    - **Pro 3.0**: Deep reasoning, complex logic (requires appropriate API permissions).
    - **Flash Image**: Used automatically for all visual generation tasks to ensure stability.

## 🔧 Technical Stack
- **Frontend**: React 19, Tailwind CSS
- **AI**: Google GenAI SDK (`@google/genai`)
- **Icons**: Lucide React
- **PDF Export**: jsPDF with custom screenplay formatting
- **Deployment**: Static SPA (Single Page Application)

## 📝 Version
Current Version: **0.1.20**

---
*Directed by You. Co-Directed by AI.*