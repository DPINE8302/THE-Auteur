import React, { useState, useEffect } from 'react';
import { Key, X, Check, ExternalLink } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const storedKey = localStorage.getItem('auteur_api_key');
    if (storedKey) setApiKey(storedKey);
  }, []);

  const handleSave = () => {
    if (apiKey.trim()) {
      localStorage.setItem('auteur_api_key', apiKey.trim());
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        onClose();
      }, 800);
    }
  };

  const handleClear = () => {
    localStorage.removeItem('auteur_api_key');
    setApiKey('');
    setSaved(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md bg-[#0f0f0f] border border-white/10 rounded-2xl shadow-2xl p-6 relative overflow-hidden">
        
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cinema-red to-transparent"></div>

        <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white transition">
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-cinema-red/10 flex items-center justify-center text-cinema-red border border-cinema-red/20">
            <Key size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-wide">API Configuration</h2>
            <p className="text-xs text-white/40">Connect your Intelligence</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/50 mb-2 block">
              Google Gemini API Key
            </label>
            <input 
              type="password" 
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-cinema-red focus:outline-none transition placeholder-white/10 font-mono"
            />
            <a 
              href="https://aistudio.google.com/app/apikey" 
              target="_blank" 
              rel="noreferrer"
              className="inline-flex items-center gap-1 mt-2 text-[10px] text-cinema-red hover:underline opacity-80 hover:opacity-100"
            >
              <ExternalLink size={10} /> Get API Key from Google AI Studio
            </a>
          </div>

          <div className="bg-white/5 rounded-lg p-3 border border-white/5">
             <p className="text-[10px] text-white/40 leading-relaxed">
                Your key is stored locally in your browser. It is never sent to our servers, only directly to Google's API for generation.
             </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleClear}
              disabled={!apiKey.trim()}
              className="px-4 py-3 rounded-lg text-xs font-bold uppercase tracking-widest text-white/45 hover:text-white border border-white/10 hover:border-white/20 transition disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Clear
            </button>
            <button
              onClick={handleSave}
              disabled={!apiKey.trim()}
              className={`flex-1 py-3 rounded-lg text-xs font-bold uppercase tracking-widest transition flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed
                ${saved ? 'bg-green-500 text-black' : 'bg-white text-black hover:bg-gray-200'}`}
            >
              {saved ? <><Check size={14}/> Saved</> : 'Save Configuration'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
