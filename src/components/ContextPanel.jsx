import React, { useState, useEffect } from 'react';
import { FileText, Briefcase, Sparkles, CheckCircle } from 'lucide-react';

export default function ContextPanel() {
  const [resume, setResume] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedResume = localStorage.getItem('parakeet_resume') || '';
    const savedJD = localStorage.getItem('parakeet_jd') || '';
    setResume(savedResume);
    setJobDescription(savedJD);
  }, []);

  const handleSave = () => {
    localStorage.setItem('parakeet_resume', resume);
    localStorage.setItem('parakeet_jd', jobDescription);

    // Notify other components
    window.dispatchEvent(new Event('parakeet_context_updated'));

    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="glass-panel p-6 w-full space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
            <Sparkles size={22} />
          </div>
          <div>
            <h3 className="font-bold text-lg text-zinc-100">Interview Context</h3>
            <p className="text-xs text-zinc-400">Add details to generate highly personalized, accurate responses.</p>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition"
        >
          {saved ? (
            <>
              <CheckCircle size={14} />
              Saved
            </>
          ) : (
            'Save Context'
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Resume Input */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <FileText size={14} className="text-indigo-400" />
            <span>Your Resume / Profile</span>
          </div>
          <textarea
            value={resume}
            onChange={(e) => setResume(e.target.value)}
            placeholder="Paste your resume content, experience, skills, and background here..."
            className="w-full h-48 bg-zinc-950/50 border border-zinc-800 rounded-lg p-3 text-sm text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 resize-none font-sans"
          />
        </div>

        {/* Job Description Input */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <Briefcase size={14} className="text-emerald-400" />
            <span>Target Job Description</span>
          </div>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description, key responsibilities, and qualifications here..."
            className="w-full h-48 bg-zinc-950/50 border border-zinc-800 rounded-lg p-3 text-sm text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 resize-none font-sans"
          />
        </div>
      </div>
    </div>
  );
}
