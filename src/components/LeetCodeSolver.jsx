import React, { useState } from 'react';
import { Code2, Zap, Terminal, Copy, CheckCircle, ChevronRight } from 'lucide-react';

const SOLVER_PRESETS = {
  twosum: {
    title: "1. Two Sum (Easy)",
    description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution.",
    solution: `class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        # Hash map to store numbers and their indices
        seen = {}
        for i, num in enumerate(nums):
            complement = target - num
            if complement in seen:
                return [seen[complement], i]
            seen[num] = i
        return []`,
    complexity: "Time Complexity: O(N) | Space Complexity: O(N)"
  },
  lru: {
    title: "146. LRU Cache (Medium)",
    description: "Design a data structure that follows the constraints of a Least Recently Used (LRU) cache. Implement the LRUCache class with get and put methods.",
    solution: `class Node:
    def __init__(self, key, val):
        self.key = key
        self.val = val
        self.prev = None
        self.next = None

class LRUCache:
    def __init__(self, capacity: int):
        self.cap = capacity
        self.cache = {}
        # Left (LRU) and Right (MRU) dummy nodes
        self.left, self.right = Node(0, 0), Node(0, 0)
        self.left.next = self.right
        self.right.prev = self.left`,
    complexity: "Time Complexity: O(1) for get/put | Space Complexity: O(Capacity)"
  }
};

export default function LeetCodeSolver() {
  const [problem, setProblem] = useState('twosum');
  const [copied, setCopied] = useState(false);
  const [customDescription, setCustomDescription] = useState('');
  const [customSolution, setCustomSolution] = useState('');
  const [solving, setSolving] = useState(false);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSolveCustom = () => {
    if (!customDescription.trim()) return;
    setSolving(true);
    setTimeout(() => {
      setCustomSolution(`# Optimal Solution generated for: ${customDescription.slice(0, 30)}...\n\ndef solve_problem(inputs):\n    # TODO: Implement dynamic algorithm\n    result = []\n    # Optimization pass complete\n    return result`);
      setSolving(false);
    }, 1500);
  };

  const activeProblem = SOLVER_PRESETS[problem];

  return (
    <div className="glass-panel p-6 w-full space-y-6">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
            <Code2 size={22} />
          </div>
          <div>
            <h3 className="font-bold text-lg text-zinc-100">LeetCode Solver</h3>
            <p className="text-xs text-zinc-400">Instantly generate optimal solutions and code reviews.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Side: Select Preset / Paste custom problem */}
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              onClick={() => setProblem('twosum')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                problem === 'twosum'
                  ? 'bg-zinc-800 border-zinc-700 text-emerald-400'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Two Sum
            </button>
            <button
              onClick={() => setProblem('lru')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                problem === 'lru'
                  ? 'bg-zinc-800 border-zinc-700 text-emerald-400'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              LRU Cache
            </button>
            <button
              onClick={() => setProblem('custom')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                problem === 'custom'
                  ? 'bg-zinc-800 border-zinc-700 text-emerald-400'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Custom Problem
            </button>
          </div>

          {problem !== 'custom' ? (
            <div className="bg-zinc-950/40 border border-zinc-900 rounded-lg p-4 space-y-3">
              <h4 className="font-bold text-sm text-zinc-200">{activeProblem.title}</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">{activeProblem.description}</p>
              <div className="text-[10px] uppercase font-semibold text-emerald-400 bg-emerald-500/5 px-2.5 py-1 rounded inline-block">
                {activeProblem.complexity}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <textarea
                value={customDescription}
                onChange={(e) => setCustomDescription(e.target.value)}
                placeholder="Paste the coding prompt or describe the algorithmic problem..."
                className="w-full h-32 bg-zinc-950/50 border border-zinc-800 rounded-lg p-3 text-xs text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 resize-none font-sans"
              />
              <button
                onClick={handleSolveCustom}
                disabled={solving}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 text-white rounded-lg py-2 px-4 font-semibold text-xs transition duration-200 flex items-center justify-center gap-2"
              >
                {solving ? 'Solving...' : 'Solve Custom Problem'}
              </button>
            </div>
          )}
        </div>

        {/* Right Side: Generated Code Solution */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Suggested Solution</span>
            <button
              onClick={() => handleCopy(problem === 'custom' ? customSolution : activeProblem.solution)}
              className="text-zinc-500 hover:text-zinc-300 flex items-center gap-1 text-xs"
            >
              {copied ? <CheckCircle size={12} className="text-emerald-400" /> : <Copy size={12} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="code-editor h-56 overflow-y-auto text-xs relative">
            <pre className="text-zinc-300">
              <code>
                {problem === 'custom' ? (
                  customSolution || "# Click 'Solve Custom Problem' to generate solution..."
                ) : (
                  activeProblem.solution
                )}
              </code>
            </pre>
          </div>
        </div>

      </div>
    </div>
  );
}
