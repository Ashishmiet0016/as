import React, { useState, useEffect } from 'react';
import { Key, Shield, Eye, EyeOff, Save, CheckCircle } from 'lucide-react';

export default function ApiKeySettings() {
  const [llmProvider, setLlmProvider] = useState('mock');
  const [llmKey, setLlmKey] = useState('');
  const [asrProvider, setAsrProvider] = useState('webspeech');
  const [asrKey, setAsrKey] = useState('');
  const [showLlmKey, setShowLlmKey] = useState(false);
  const [showAsrKey, setShowAsrKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedLlmProvider = localStorage.getItem('parakeet_llm_provider') || 'mock';
    const savedLlmKey = localStorage.getItem('parakeet_llm_key') || '';
    const savedAsrProvider = localStorage.getItem('parakeet_asr_provider') || 'webspeech';
    const savedAsrKey = localStorage.getItem('parakeet_asr_key') || '';

    setLlmProvider(savedLlmProvider);
    setLlmKey(savedLlmKey);
    setAsrProvider(savedAsrProvider);
    setAsrKey(savedAsrKey);
  }, []);

  const handleSave = () => {
    localStorage.setItem('parakeet_llm_provider', llmProvider);
    localStorage.setItem('parakeet_llm_key', llmKey);
    localStorage.setItem('parakeet_asr_provider', asrProvider);
    localStorage.setItem('parakeet_asr_key', asrKey);

    // Dispatch a custom event to notify other components of config changes
    window.dispatchEvent(new Event('parakeet_config_updated'));

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="glass-panel p-6 max-w-xl mx-auto w-full">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
          <Shield size={22} />
        </div>
        <div>
          <h3 className="font-bold text-lg text-zinc-100">API Key Configuration</h3>
          <p className="text-xs text-zinc-400">Configure your LLM and ASR API keys. By default, mock mode is enabled.</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* LLM Section */}
        <div className="space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
            LLM Provider (For suggestions / answers)
          </label>
          <select
            value={llmProvider}
            onChange={(e) => setLlmProvider(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="mock">Mock / Demo Mode (No Key Required)</option>
            <option value="gemini">Google Gemini API</option>
            <option value="openai">OpenAI GPT-4o / GPT-3.5</option>
            <option value="claude">Anthropic Claude</option>
          </select>

          {llmProvider !== 'mock' && (
            <div className="relative">
              <input
                type={showLlmKey ? 'text' : 'password'}
                placeholder={`Enter ${llmProvider.toUpperCase()} API Key`}
                value={llmKey}
                onChange={(e) => setLlmKey(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-10 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500"
              />
              <Key className="absolute left-3.5 top-3 text-zinc-500" size={16} />
              <button
                type="button"
                onClick={() => setShowLlmKey(!showLlmKey)}
                className="absolute right-3.5 top-3 text-zinc-500 hover:text-zinc-300"
              >
                {showLlmKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          )}
        </div>

        {/* ASR Section */}
        <div className="space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
            ASR Provider (For real-time transcribing)
          </label>
          <select
            value={asrProvider}
            onChange={(e) => setAsrProvider(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="webspeech">Web Speech API (Built-in Browser, Free)</option>
            <option value="ringglabs">Ringglabs STT (Python Backend service)</option>
            <option value="whisper">OpenAI Whisper API</option>
            <option value="mock">Mock Speech Input (Auto-simulates Speech)</option>
          </select>

          {(asrProvider === 'whisper' || asrProvider === 'ringglabs') && (
            <div className="relative">
              <input
                type={showAsrKey ? 'text' : 'password'}
                placeholder={`Enter API Key for ${asrProvider === 'ringglabs' ? 'Ringglabs STT' : 'OpenAI Whisper'}`}
                value={asrKey}
                onChange={(e) => setAsrKey(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-10 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500"
              />
              <Key className="absolute left-3.5 top-3 text-zinc-500" size={16} />
              <button
                type="button"
                onClick={() => setShowAsrKey(!showAsrKey)}
                className="absolute right-3.5 top-3 text-zinc-500 hover:text-zinc-300"
              >
                {showAsrKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          )}
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg py-2.5 px-4 font-semibold text-sm transition duration-200 flex items-center justify-center gap-2"
        >
          {saved ? (
            <>
              <CheckCircle size={18} />
              Config Saved Successfully!
            </>
          ) : (
            <>
              <Save size={18} />
              Save Configuration
            </>
          )}
        </button>
      </div>
    </div>
  );
}
