import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Camera, RefreshCw, Layout, Cpu, FileText, Compass, ListTodo, AlertTriangle, Eye, EyeOff } from 'lucide-react';

export default function LiveAssistant() {
  const [isListening, setIsListening] = useState(false);
  const [transcriptions, setTranscriptions] = useState([
    { role: 'Interviewer', text: 'Welcome to your interview. Can you start by telling me about a challenge you faced?' }
  ]);
  const [suggestions, setSuggestions] = useState({
    bulletPoints: [
      "Use STAR method (Situation, Task, Action, Result)",
      "Focus on a technical architecture challenge, not personal conflict",
      "Mention cross-team collaboration and data-driven decisions"
    ],
    fullAnswer: "In my last role, we experienced a major performance bottleneck where database writes were failing during peak traffic. I led the migration of our transaction system to an asynchronous queue model using Redis and Node.js. This reduced write latency by 45% and resolved our scale bottlenecks.",
    tips: "Keep your tone calm, highlight your individual contribution, and describe the measurable business impact.",
    followUps: [
      "How does this team balance tech debt with new feature velocity?",
      "What are the most common scale challenges your engineers currently face?"
    ]
  });
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [useCamera, setUseCamera] = useState(false);
  
  const videoRef = useRef(null);
  const transcriptEndRef = useRef(null);
  const recognitionRef = useRef(null);
  
  // Audio recording refs for Ringglabs STT backend
  const mediaRecorderRef = useRef(null);
  const audioStreamRef = useRef(null);
  const chunksRef = useRef([]);
  const recordingIntervalRef = useRef(null);

  // Load configuration from localStorage or Vite environment variables
  const getConfig = () => {
    const envProvider = import.meta.env.VITE_LLM_PROVIDER;
    const envModel = import.meta.env.VITE_LLM_MODEL;
    const envKey = import.meta.env.VITE_LLM_API_KEY;

    return {
      llmProvider: envProvider || localStorage.getItem('parakeet_llm_provider') || 'mock',
      llmModel: envModel || localStorage.getItem('parakeet_llm_model') || 'gemini-3.1-flash-lite-preview',
      llmKey: envKey || localStorage.getItem('parakeet_llm_key') || '',
      asrProvider: localStorage.getItem('parakeet_asr_provider') || 'webspeech',
      asrKey: localStorage.getItem('parakeet_asr_key') || '',
      resume: localStorage.getItem('parakeet_resume') || '',
      jd: localStorage.getItem('parakeet_jd') || ''
    };
  };

  // Watch for custom events to refresh keys/context
  useEffect(() => {
    const handleConfigChange = () => {
      // Config updated, restart speech recognition if needed
    };
    window.addEventListener('parakeet_config_updated', handleConfigChange);
    return () => {
      window.removeEventListener('parakeet_config_updated', handleConfigChange);
      // Clean up recording if unmounted
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
    };
  }, []);

  // Listen to the interview simulator
  useEffect(() => {
    const handleSimulatorSpeech = (e) => {
      const questionText = e.detail;
      setTranscriptions(prev => [...prev, { role: 'Interviewer', text: questionText }]);
      generateAiResponse(questionText);
    };

    window.addEventListener('parakeet_interviewer_speech', handleSimulatorSpeech);
    return () => window.removeEventListener('parakeet_interviewer_speech', handleSimulatorSpeech);
  }, []);

  // Scroll to bottom of transcript
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcriptions]);

  // Handle Camera access
  useEffect(() => {
    let stream = null;
    if (useCamera && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } })
        .then(s => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
        })
        .catch(err => {
          console.error("Camera access error:", err);
          setUseCamera(false);
        });
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [useCamera]);

  // Setup Browser Web Speech recognition
  useEffect(() => {
    const config = getConfig();
    if (config.asrProvider === 'webspeech' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechGen = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SpeechGen();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        const text = event.results[event.results.length - 1][0].transcript;
        if (text.trim()) {
          setTranscriptions(prev => [...prev, { role: 'Interviewer', text: text.trim() }]);
          generateAiResponse(text.trim());
        }
      };

      rec.onerror = (e) => {
        console.error("Speech recognition error", e);
      };

      rec.onend = () => {
        if (isListening && config.asrProvider === 'webspeech') {
          try {
            rec.start(); // Keep listening
          } catch(err) {}
        }
      };

      recognitionRef.current = rec;
    }
  }, [isListening]);

  const sendAudioToBackend = async (audioBlob, apiKey) => {
    try {
      const formData = new FormData();
      formData.append('file', audioBlob, 'audio.wav');
      const headers = {};
      if (apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`;
      }
      
      const response = await fetch('/api/transcribe', {
        method: 'POST',
        headers: headers,
        body: formData
      });
      const data = await response.json();
      if (data.transcription && data.transcription.trim()) {
        setTranscriptions(prev => [...prev, { role: 'Interviewer', text: data.transcription.trim() }]);
        generateAiResponse(data.transcription.trim());
      }
    } catch (err) {
      console.error("Ringglabs Backend STT error:", err);
    }
  };

  const startRingglabsRecording = async (config) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;
      
      const startNewSegment = () => {
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        chunksRef.current = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            chunksRef.current.push(e.data);
          }
        };

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(chunksRef.current, { type: 'audio/wav' });
          if (audioBlob.size > 0) {
            sendAudioToBackend(audioBlob, config.asrKey);
          }
        };

        mediaRecorder.start();

        // Slice every 5 seconds
        recordingIntervalRef.current = setTimeout(() => {
          if (mediaRecorder.state !== 'inactive') {
            mediaRecorder.stop();
            if (isListening) startNewSegment();
          }
        }, 5000);
      };

      startNewSegment();
    } catch (err) {
      console.error("Failed to access microphone for Ringglabs:", err);
      setIsListening(false);
    }
  };

  const stopRingglabsRecording = () => {
    if (recordingIntervalRef.current) {
      clearTimeout(recordingIntervalRef.current);
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach(track => track.stop());
    }
  };

  const toggleListening = () => {
    const config = getConfig();
    if (isListening) {
      if (config.asrProvider === 'webspeech' && recognitionRef.current) {
        recognitionRef.current.stop();
      } else if (config.asrProvider === 'ringglabs') {
        stopRingglabsRecording();
      }
      setIsListening(false);
    } else {
      setIsListening(true);
      if (config.asrProvider === 'webspeech' && recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.log("Already started recognition");
        }
      } else if (config.asrProvider === 'ringglabs') {
        startRingglabsRecording(config);
      }
    }
  };

  // Main LLM AI response generation
  const generateAiResponse = async (questionText) => {
    setIsGenerating(true);
    const config = getConfig();

    // Context preparation
    const contextPrompt = `
      You are an interview cheat sheet assistant. Generate helpful real-time suggestions based on:
      Resume Context: ${config.resume || 'None provided'}
      Job Description: ${config.jd || 'None provided'}
      
      Interviewer Question: "${questionText}"
      
      Format the response in pure JSON matching this exact structure:
      {
        "bulletPoints": ["point 1", "point 2", "point 3"],
        "fullAnswer": "Detailed paragraph of a professional response.",
        "tips": "Brief tactical tips for delivery.",
        "followUps": ["follow up question 1", "follow up question 2"]
      }
    `;

    // 1. Mock API implementation
    if (config.llmProvider === 'mock' || !config.llmKey) {
      setTimeout(() => {
        setSuggestions({
          bulletPoints: [
            `Demonstrate your domain expertise regarding: "${questionText.slice(0, 30)}..."`,
            "Tie your answer to key metrics like latency, delivery speed, or customer satisfaction",
            "Be structured: highlight the problem, your solution, and the direct business output"
          ],
          fullAnswer: `A great response regarding "${questionText}" should detail your specific involvement. "In my previous experience, I encountered a similar scenario where we had to align teams under tight deadlines. I initiated a series of daily syncs and established clear metrics, which improved release frequency by 30%."`,
          tips: "Maintain eye contact with the camera, speak at a steady pace, and don't rush into technical details immediately.",
          followUps: [
            "How does this role interface with other product divisions?",
            "What would success look like in the first 90 days?"
          ]
        });
        setIsGenerating(false);
      }, 1500);
      return;
    }

    // 2. Real API implementation
    try {
      let responseText = '';
      if (config.llmProvider === 'gemini') {
        const modelName = config.llmModel || 'gemini-3.1-flash-lite-preview';
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${config.llmKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: contextPrompt }] }],
            generationConfig: { responseMimeType: "application/json" }
          })
        });
        const data = await res.json();
        responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      } else if (config.llmProvider === 'openai') {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.llmKey}`
          },
          body: JSON.stringify({
            model: 'gpt-4o',
            response_format: { type: "json_object" },
            messages: [{ role: 'user', content: contextPrompt }]
          })
        });
        const data = await res.json();
        responseText = data.choices?.[0]?.message?.content || '';
      } else if (config.llmProvider === 'claude') {
        // Simple proxy / direct request
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': config.llmKey,
            'anthropic-version': '2023-06-01'
          },
          body: JSON.stringify({
            model: 'claude-3-sonnet-20240229',
            max_tokens: 1024,
            messages: [{ role: 'user', content: contextPrompt }]
          })
        });
        const data = await res.json();
        responseText = data.content?.[0]?.text || '';
      }

      // Try parsing the json output
      const parsed = JSON.parse(responseText.replace(/```json|```/g, '').trim());
      if (parsed.bulletPoints && parsed.fullAnswer) {
        setSuggestions(parsed);
      }
    } catch (e) {
      console.error("LLM Generation Error:", e);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Left panel - Video & Live Transcription */}
      <div className="lg:col-span-1 flex flex-col gap-6">
        
        {/* Live Camera Feed Panel */}
        <div className="glass-panel overflow-hidden relative aspect-video bg-zinc-950 flex flex-col justify-end group">
          {useCamera ? (
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 text-zinc-600">
              <Camera size={48} className="mb-2 text-zinc-800 animate-pulse" />
              <span className="text-xs">Camera Feed Offline</span>
            </div>
          )}
          
          {/* Overlay tags */}
          <div className="absolute top-4 left-4 flex gap-2">
            <span className="bg-red-500/80 backdrop-blur-md text-[10px] text-white px-2 py-0.5 rounded font-bold uppercase tracking-wider flex items-center gap-1.5 live-pulse">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              Live Interview
            </span>
            <span className="bg-zinc-900/80 backdrop-blur-md border border-zinc-800 text-[10px] text-zinc-300 px-2 py-0.5 rounded font-semibold">
              Invisible to Zoom/Meet
            </span>
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between z-10">
            <button
              onClick={() => setUseCamera(!useCamera)}
              className="p-2 bg-zinc-900/80 hover:bg-zinc-800 backdrop-blur-md border border-zinc-800 text-zinc-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Camera size={14} />
              {useCamera ? 'Stop Camera' : 'Start Camera'}
            </button>

            {isListening && (
              <div className="flex gap-1 items-end h-6 px-2 bg-emerald-500/10 border border-emerald-500/20 rounded-md">
                <span className="sound-wave-bar" />
                <span className="sound-wave-bar" />
                <span className="sound-wave-bar" />
                <span className="sound-wave-bar" />
                <span className="sound-wave-bar" />
              </div>
            )}
          </div>
        </div>

        {/* Live Audio Assistant transcription window */}
        <div className="glass-panel p-4 flex-1 flex flex-col h-[320px]">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-zinc-400">Live Transcript</h4>
            <button
              onClick={toggleListening}
              className={`p-2 rounded-lg flex items-center gap-2 text-xs font-bold transition duration-200 ${
                isListening 
                  ? 'bg-red-500/10 text-red-400 border border-red-500/30' 
                  : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              }`}
            >
              {isListening ? <MicOff size={14} /> : <Mic size={14} />}
              {isListening ? 'Stop Listening' : 'Start Mic'}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
            {transcriptions.map((t, i) => (
              <div key={i} className={`p-2.5 rounded-lg ${t.role === 'Interviewer' ? 'bg-zinc-900/60 border border-zinc-900' : 'bg-emerald-950/15 border border-emerald-500/10'}`}>
                <div className="font-bold text-[10px] uppercase text-zinc-500 mb-1">{t.role}</div>
                <div className="text-zinc-200">{t.text}</div>
              </div>
            ))}
            <div ref={transcriptEndRef} />
          </div>
        </div>

      </div>

      {/* Right panel - Real-Time AI Cheat Sheet Suggestions */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        <div className="glass-panel p-6 flex-1 flex flex-col relative min-h-[500px]">
          
          {/* Glowing loading overlay */}
          {isGenerating && (
            <div className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm rounded-16 z-20 flex flex-col items-center justify-center gap-3">
              <RefreshCw className="animate-spin text-emerald-400" size={32} />
              <span className="text-sm font-semibold text-zinc-300">Generating Cheat Sheet suggestions...</span>
            </div>
          )}

          <div className="flex items-center gap-2 mb-6 border-b border-zinc-800 pb-4 justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                <Cpu size={20} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-zinc-100">AI Co-Pilot Cheatsheet</h3>
                <p className="text-xs text-zinc-400">Dynamically generated answers based on current conversation context</p>
              </div>
            </div>
            {isGenerating && <span className="text-[10px] bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded animate-pulse font-semibold">Processing...</span>}
          </div>

          <div className="space-y-6 flex-1">
            {/* 1. Bullet Points / Cheat Sheet */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <ListTodo size={14} />
                <span>Cheat Sheet Bullet Points</span>
              </div>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {suggestions.bulletPoints.map((bp, i) => (
                  <li key={i} className="p-3 bg-zinc-900/40 border border-zinc-800/80 rounded-lg text-sm text-zinc-200 flex items-start gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 mt-2 flex-shrink-0" />
                    <span>{bp}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 2. Suggested Answer Text */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-400">
                <FileText size={14} />
                <span>Suggested Response</span>
              </div>
              <div className="p-4 bg-zinc-900/60 border border-indigo-500/10 rounded-lg text-sm leading-relaxed text-zinc-300 font-sans">
                {suggestions.fullAnswer}
              </div>
            </div>

            {/* 3. Behavioral Guidance */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                <Compass size={14} />
                <span>Delivery & Behavioral Advice</span>
              </div>
              <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-lg text-xs text-amber-200/80 flex items-start gap-2">
                <AlertTriangle size={16} className="text-amber-400 flex-shrink-0 mt-0.5" />
                <span>{suggestions.tips}</span>
              </div>
            </div>

            {/* 4. Smart Follow-Ups */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
                <Compass size={14} />
                <span>Questions for Interviewer</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {suggestions.followUps.map((f, i) => (
                  <div key={i} className="p-3 bg-zinc-900/30 border border-zinc-800/50 rounded-lg text-xs text-zinc-300">
                    "{f}"
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
}
