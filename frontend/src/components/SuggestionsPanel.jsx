import { useState } from 'react';
import { Lightbulb, CheckCircle2, Circle, Wand2 } from 'lucide-react';

export default function SuggestionsPanel({ suggestions }) {
  const [completed, setCompleted] = useState({});

  if (!suggestions || suggestions.length === 0) return null;

  const toggleComplete = (idx) => {
    setCompleted(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-2 mb-2">
        <Lightbulb className="text-yellow-400" size={24} />
        <h3 className="text-lg font-bold">Recommended Fixes</h3>
      </div>
      <p className="text-sm text-textMuted mb-6">
        Actionable steps to mitigate bias in this dataset.
      </p>

      <div className="flex flex-col gap-3">
        {suggestions.map((suggestion, index) => {
          const isDone = completed[index];
          return (
            <div 
              key={index} 
              className={`flex items-start gap-3 p-4 rounded-xl border transition-all duration-300 ${isDone ? 'bg-green-500/5 border-green-500/20' : 'bg-white/5 hover:bg-white/10 border-white/5'}`}
            >
              <button 
                onClick={() => toggleComplete(index)}
                className="mt-0.5 shrink-0 focus:outline-none"
              >
                {isDone ? (
                  <CheckCircle2 className="text-green-500" size={20} />
                ) : (
                  <Circle className="text-textMuted hover:text-white transition-colors" size={20} />
                )}
              </button>
              <div className="flex-1">
                <p className={`text-sm transition-all ${isDone ? 'text-textMuted line-through opacity-70' : 'text-white'}`}>
                  {suggestion}
                </p>
                {!isDone && (
                  <button 
                    onClick={() => toggleComplete(index)}
                    className="mt-3 flex items-center gap-1.5 text-xs font-bold text-primary hover:text-accent transition-colors px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20 hover:bg-primary/20"
                  >
                    <Wand2 size={12} />
                    Apply Fix
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
