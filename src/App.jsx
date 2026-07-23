import React, { useState } from 'react';
import { Terminal, Shield, MessageSquareCode, Settings, FileSpreadsheet, Eye, EyeOff, LayoutGrid, Monitor, PlayCircle } from 'lucide-react';
import LiveAssistant from './components/LiveAssistant';
import LeetCodeSolver from './components/LeetCodeSolver';
import ContextPanel from './components/ContextPanel';
import ApiKeySettings from './components/ApiKeySettings';
import InterviewSimulator from './components/InterviewSimulator';

export default function App() {
  const [activeTab, setActiveTab] = useState('assistant');
  const [isOverlayMode, setIsOverlayMode] = useState(false);

  const navigationItems = [
    { id: 'assistant', label: 'Live Assistant', icon: PlayCircle },
    { id: 'leetcode', label: 'LeetCode Helper', icon: MessageSquareCode },
    { id: 'context', label: 'Resume & JD Context', icon: FileSpreadsheet },
    { id: 'settings', label: 'API & Key Settings', icon: Settings },
  ];

  return (
    <div className={`min-h-screen bg-zinc-950 text-zinc-100 flex flex-col transition-all duration-300 ${isOverlayMode ? 'p-2 justify-center items-center' : 'p-6'}`}>
      
      {/* Top Banner / Navigation Header */}
      {!isOverlayMode && (
        <header className="max-w-7xl mx-auto w-full flex flex-col md:flex-row justify-between items-center gap-4 mb-8 border-b border-zinc-900 pb-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/30">
              <span className="text-2xl">🦜</span>
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 to-indigo-400 bg-clip-text text-transparent">
                PARAKEET AI
              </h1>
              <p className="text-xs text-zinc-500 font-semibold">Real-Time Interview Co-Pilot & Cheat Sheet</p>
            </div>
          </div>

          {/* Controls and Tabs */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 p-1 rounded-xl">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      activeTab === item.id
                        ? 'bg-zinc-800 text-emerald-400 border border-zinc-700/50'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Icon size={14} />
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Overlay toggle */}
            <div className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 px-4 py-1.5 rounded-xl">
              <span className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
                <Monitor size={14} />
                Overlay Mode
              </span>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={isOverlayMode}
                  onChange={() => setIsOverlayMode(true)}
                />
                <span className="toggle-slider" />
              </label>
            </div>
          </div>
        </header>
      )}

      {/* Main Content Area */}
      <main className={`max-w-7xl mx-auto w-full flex-grow ${isOverlayMode ? 'max-w-md w-full' : ''}`}>
        {isOverlayMode ? (
          /* Discreet Overlay Mode Card */
          <div className="glass-panel p-4 flex flex-col gap-4 relative shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🦜</span>
                <div>
                  <h4 className="font-extrabold text-sm text-emerald-400">Parakeet Overlay</h4>
                  <p className="text-[9px] text-zinc-500">Completely invisible to screen capture</p>
                </div>
              </div>
              <button
                onClick={() => setIsOverlayMode(false)}
                className="px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-md text-[10px] font-semibold text-zinc-400"
              >
                Exit Overlay
              </button>
            </div>

            <div className="max-h-[500px] overflow-y-auto pr-1 space-y-4">
              <LiveAssistant />
              <div className="border-t border-zinc-900 pt-4">
                <h5 className="font-bold text-[10px] text-zinc-500 uppercase mb-2">Interview Simulator Helper</h5>
                <InterviewSimulator />
              </div>
            </div>
          </div>
        ) : (
          /* Standard Full Dashboard Layout */
          <div className="space-y-8">
            {activeTab === 'assistant' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
                  <div className="xl:col-span-3">
                    <LiveAssistant />
                  </div>
                  <div className="xl:col-span-1 flex flex-col gap-6">
                    <InterviewSimulator />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'leetcode' && (
              <div className="max-w-5xl mx-auto w-full">
                <LeetCodeSolver />
              </div>
            )}

            {activeTab === 'context' && (
              <div className="max-w-4xl mx-auto w-full">
                <ContextPanel />
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="max-w-lg mx-auto w-full">
                <ApiKeySettings />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      {!isOverlayMode && (
        <footer className="max-w-7xl mx-auto w-full border-t border-zinc-900 mt-12 pt-6 pb-6 text-center text-xs text-zinc-600">
          <p>© {new Date().getFullYear()} Parakeet AI Co-Pilot Simulator. All tools operate entirely client-side. Invisible Mode active.</p>
        </footer>
      )}
    </div>
  );
}
