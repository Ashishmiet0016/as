import React, { useState } from 'react';
import { Volume2, Play, Pause, RefreshCw, Layers } from 'lucide-react';

const QUESTION_PRESETS = {
  software_engineer: [
    "Tell me about a complex technical challenge you faced and how you resolved it.",
    "How do you ensure code quality and handle code reviews in your team?",
    "Explain the difference between optimistic and pessimistic locking.",
    "How would you design a rate limiter for a high-traffic API?",
    "Can you describe how React's virtual DOM works under the hood?"
  ],
  behavioral: [
    "Tell me about a time you had a conflict with a teammate and how you resolved it.",
    "Describe a time you failed to meet a deadline. What did you do?",
    "Why do you want to join our company, and what values do you align with?",
    "How do you prioritize your work when dealing with multiple urgent deadlines?",
    "Give an example of a time when you went above and beyond for a customer."
  ],
  product_manager: [
    "How do you prioritize features for a product roadmap with limited resources?",
    "Tell me about a product you love and how you would improve it.",
    "How do you handle disagreement between engineering and design teams?",
    "How would you measure the success of a new feature launch?",
    "Describe a time when you had to make a product decision with incomplete data."
  ]
};

export default function InterviewSimulator() {
  const [category, setCategory] = useState('software_engineer');
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeQuestion, setActiveQuestion] = useState('');
  const [speechSynthesisUtterance, setSpeechSynthesisUtterance] = useState(null);

  const speakQuestion = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95; // slightly slower for professional tone
      utterance.pitch = 1.0;
      
      utterance.onstart = () => {
        setIsPlaying(true);
        setActiveQuestion(text);
        
        // Dispatch the question event so LiveAssistant can transcribe it instantly
        const event = new CustomEvent('parakeet_interviewer_speech', { detail: text });
        window.dispatchEvent(event);
      };

      utterance.onend = () => {
        setIsPlaying(false);
      };

      utterance.onerror = () => {
        setIsPlaying(false);
      };

      window.speechSynthesis.speak(utterance);
      setSpeechSynthesisUtterance(utterance);
    } else {
      alert("Text-to-speech is not supported in this browser.");
    }
  };

  const handleStop = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    }
  };

  return (
    <div className="glass-panel p-6 w-full space-y-4">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
          <Volume2 size={22} />
        </div>
        <div>
          <h3 className="font-bold text-lg text-zinc-100">Interviewer Simulator</h3>
          <p className="text-xs text-zinc-400">Play mock questions. The assistant will transcribe and solve them instantly.</p>
        </div>
      </div>

      <div className="flex gap-2">
        {Object.keys(QUESTION_PRESETS).map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border capitalize transition ${
              category === cat
                ? 'bg-zinc-800 border-zinc-700 text-emerald-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {cat.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
        {QUESTION_PRESETS[category].map((question, index) => {
          const isActive = activeQuestion === question && isPlaying;
          return (
            <div
              key={index}
              className={`p-3 rounded-lg border text-sm flex items-center justify-between gap-4 transition ${
                isActive 
                  ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300' 
                  : 'bg-zinc-950/30 border-zinc-900 text-zinc-300 hover:border-zinc-800'
              }`}
            >
              <span className="line-clamp-2">{question}</span>
              <button
                onClick={() => isActive ? handleStop() : speakQuestion(question)}
                className={`p-2 rounded-full transition-all flex-shrink-0 ${
                  isActive
                    ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                    : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                }`}
              >
                {isActive ? <Pause size={14} /> : <Play size={14} />}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
