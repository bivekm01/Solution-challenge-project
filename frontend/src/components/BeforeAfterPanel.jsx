import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';

export default function BeforeAfterPanel({ data, isSimulated }) {
  const getSeverity = (score) => {
    if (score > 70) return { color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', icon: ShieldAlert, label: 'Critical' };
    if (score > 30) return { color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', icon: AlertTriangle, label: 'Moderate' };
    return { color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20', icon: CheckCircle2, label: 'Fair' };
  };

  const beforeScore = data.bias_score;
  const beforeSeverity = getSeverity(beforeScore);
  const BeforeIcon = beforeSeverity.icon;

  // Simulate an improved score
  const afterScore = Math.max(10, Math.floor(beforeScore * 0.3));
  const afterSeverity = getSeverity(afterScore);
  const AfterIcon = afterSeverity.icon;

  return (
    <div className="flex flex-col md:flex-row gap-6 items-stretch w-full overflow-hidden mt-6">
      
      {/* Before Panel */}
      <motion.div 
        className={`flex-1 p-6 rounded-3xl border border-white/5 bg-white/5 relative`}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <div className="text-sm font-bold uppercase tracking-wider text-textMuted mb-4">Original Model</div>
        <div className="flex items-center gap-4">
          <div className="text-5xl font-black">{beforeScore}</div>
          <div className={`px-3 py-1 rounded-full flex items-center gap-1 text-sm font-medium ${beforeSeverity.bg} ${beforeSeverity.color} ${beforeSeverity.border} border`}>
            <BeforeIcon size={14} />
            {beforeSeverity.label}
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-textMuted">Demographic Parity</span>
            <span className="font-mono">{data.metrics.demographic_parity_difference.toFixed(3)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-textMuted">Equalized Odds</span>
            <span className="font-mono">{data.metrics.equalized_odds_difference.toFixed(3)}</span>
          </div>
        </div>
      </motion.div>

      {/* Arrow / Divider */}
      <div className="hidden md:flex items-center justify-center -mx-2 z-10">
        <div className="w-10 h-10 rounded-full bg-background border border-white/10 flex items-center justify-center text-primary shadow-lg shadow-black/50">
          <ArrowRight size={20} />
        </div>
      </div>

      {/* After Panel (Simulated) */}
      <motion.div 
        className={`flex-1 p-6 rounded-3xl border border-primary/20 bg-primary/5 relative overflow-hidden`}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        {!isSimulated && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center text-center p-6">
            <ShieldAlert size={32} className="text-primary mb-2 opacity-50" />
            <p className="text-sm text-textMuted font-medium">Click "Simulate Changes" to see the projected impact of fixing this model.</p>
          </div>
        )}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-accent" />
        <div className="text-sm font-bold uppercase tracking-wider text-primary mb-4 flex items-center gap-2">
          Fixed Model
          <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full border border-primary/20">Projected</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-5xl font-black text-white">{afterScore}</div>
          <div className={`px-3 py-1 rounded-full flex items-center gap-1 text-sm font-medium ${afterSeverity.bg} ${afterSeverity.color} ${afterSeverity.border} border`}>
            <AfterIcon size={14} />
            {afterSeverity.label}
          </div>
        </div>
        <div className="mt-4 space-y-2 opacity-80">
          <div className="flex justify-between text-sm">
            <span className="text-textMuted">Demographic Parity</span>
            <span className="font-mono">{(data.metrics.demographic_parity_difference * 0.2).toFixed(3)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-textMuted">Equalized Odds</span>
            <span className="font-mono">{(data.metrics.equalized_odds_difference * 0.15).toFixed(3)}</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
