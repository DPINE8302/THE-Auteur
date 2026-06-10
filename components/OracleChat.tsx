import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, MessageSender } from '../types';
import { Send, Mic, Sparkles, MicOff, Bot, User, ChevronRight, Activity } from 'lucide-react';

interface OracleChatProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isProcessing: boolean;
  onClose: () => void;
  currentModel: string;
  onModelChange: (model: string) => void;
  personaName: string;
}

// Simple Markdown Renderer to avoid heavy libraries but support "style points"
const FormattedText: React.FC<{ text: string }> = ({ text }) => {
  const lines = text.split('\n');
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-2" />; // Spacer

        // Handle Bullet Points
        if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
          const content = line.replace(/^[-*]\s/, '');
          return (
            <div key={i} className="flex gap-2 pl-2">
              <span className="text-cinema-red mt-1.5 w-1.5 h-1.5 rounded-full bg-cinema-red flex-shrink-0"></span>
              <span className="text-sm leading-relaxed text-white/90">
                {parseBold(content)}
              </span>
            </div>
          );
        }

        // Handle Blockquotes
        if (line.trim().startsWith('> ')) {
          return (
            <div key={i} className="border-l-2 border-cinema-red/50 pl-3 py-1 my-1 italic text-white/70 bg-white/5 rounded-r">
              {parseBold(line.replace(/^>\s/, ''))}
            </div>
          );
        }

        // Regular Text
        return (
          <p key={i} className="text-sm leading-relaxed text-white/90">
            {parseBold(line)}
          </p>
        );
      })}
    </div>
  );
};

// Helper to parse **bold** text
const parseBold = (text: string) => {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx} className="font-bold text-white">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
};

export const OracleChat: React.FC<OracleChatProps> = ({
  messages,
  onSendMessage,
  isProcessing,
  onClose,
  currentModel,
  onModelChange,
  personaName
}) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isListening]);

  const handleSend = () => {
    if (!input.trim()) return;
    onSendMessage(input);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleListening = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => (prev ? prev + ' ' + transcript : transcript));
      };
      recognition.start();
    } else {
      alert("Voice input not supported.");
    }
  };

  return (
    <div className="h-full flex flex-col text-white">
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-white/5 bg-white/5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-cinema-red/20 flex items-center justify-center border border-cinema-red/50 shadow-[0_0_10px_rgba(229,9,20,0.3)]">
            <Bot size={16} className="text-cinema-red" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-white tracking-[0.15em] uppercase">{personaName}</h3>
            <div className="flex items-center gap-1 text-[8px] text-white/40 uppercase tracking-wider mt-0.5">
              {isProcessing ? (
                <span className="text-cinema-red flex items-center gap-1"><Activity size={8} className="animate-pulse" /> Thinking</span>
              ) : (
                <span className="text-green-500 flex items-center gap-1">● Ready</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={currentModel}
            onChange={(event) => onModelChange(event.target.value)}
            className="max-w-28 bg-black/40 border border-white/10 rounded-md px-2 py-1 text-[9px] text-white/50 focus:outline-none focus:border-cinema-red/60 hover:text-white transition"
            title="Oracle model"
          >
            <option value="gemini-3.5-flash">3.5 Flash</option>
            <option value="gemini-3.1-pro-preview">3.1 Pro</option>
            <option value="gemini-3.1-flash-lite">3.1 Lite</option>
          </select>
          <button onClick={onClose} className="text-white/40 hover:text-white p-2 rounded transition">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6 scrollbar-thin">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-white/20 gap-2">
            <Bot size={32} />
            <p className="text-xs uppercase tracking-widest">Awaiting Input</p>
          </div>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.sender === MessageSender.USER ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center mt-1 shadow-lg
                ${msg.sender === MessageSender.USER ? 'bg-white text-black' : 'bg-cinema-red text-white'}`}>
              {msg.sender === MessageSender.USER ? <User size={14} /> : <Sparkles size={14} />}
            </div>

            <div className={`max-w-[85%] flex flex-col ${msg.sender === MessageSender.USER ? 'items-end' : 'items-start'}`}>
              <div
                className={`px-5 py-4 shadow-xl backdrop-blur-md
                    ${msg.sender === MessageSender.USER
                    ? 'bg-white text-black rounded-2xl rounded-tr-sm'
                    : 'bg-white/10 text-white rounded-2xl rounded-tl-sm border border-white/10'}`}
              >
                {msg.sender === MessageSender.USER ? (
                  <p className="text-sm leading-relaxed font-medium">{msg.text}</p>
                ) : (
                  <FormattedText text={msg.text} />
                )}
              </div>
              <span className="text-[10px] text-white/20 mt-1.5 px-1 uppercase tracking-widest font-medium">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
        ))}

        {isProcessing && (
          <div className="flex gap-3 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-cinema-red/20 flex items-center justify-center mt-1">
              <Sparkles size={14} className="text-cinema-red" />
            </div>
            <div className="bg-white/5 px-5 py-4 rounded-2xl rounded-tl-none border border-white/5">
              <div className="flex gap-1.5">
                <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce delay-75"></div>
                <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce delay-150"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-white/5 bg-black/20 backdrop-blur-sm">
        <div className="relative flex items-center bg-white/5 rounded-xl border border-white/10 focus-within:border-cinema-red/50 focus-within:bg-black/60 transition-all duration-300 shadow-lg">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Direct your co-pilot..."
            className="w-full bg-transparent text-sm text-white px-4 py-3 focus:outline-none resize-none h-[48px] scrollbar-hide placeholder-white/20"
            rows={1}
          />
          <div className="flex items-center gap-1 pr-2">
            <button
              onClick={toggleListening}
              className={`p-2 rounded-lg transition ${isListening ? 'text-cinema-red animate-pulse' : 'text-white/30 hover:text-white'}`}
            >
              {isListening ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
            <button
              onClick={handleSend}
              disabled={!input.trim() || isProcessing}
              className="p-2 text-white bg-cinema-red rounded-lg hover:bg-red-600 transition disabled:opacity-30 disabled:bg-transparent disabled:text-white/20"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
