import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, AlertTriangle, ShieldAlert, CheckCircle2, Download, Wand2, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import ExplanationPanel from '../components/ExplanationPanel';
import SuggestionsPanel from '../components/SuggestionsPanel';
import BeforeAfterPanel from '../components/BeforeAfterPanel';

export default function Dashboard({ data, onBack }) {
  const [isSimulated, setIsSimulated] = useState(false);

  if (!data) return null;

  const scoreColor = data.bias_score > 70 ? 'text-red-500' : data.bias_score > 30 ? 'text-yellow-500' : 'text-green-500';
  const scoreBg = data.bias_score > 70 ? 'bg-red-500' : data.bias_score > 30 ? 'bg-yellow-500' : 'bg-green-500';

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto p-6 overflow-y-auto pb-32 md:pb-24">
      {/* Top Header & Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-textMuted hover:text-white transition-colors no-print"
        >
          <ArrowLeft size={20} />
          Back to Upload
        </button>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto no-print">
          <button 
            onClick={() => setIsSimulated(true)}
            disabled={isSimulated}
            className="flex-1 md:flex-none px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 font-medium flex items-center justify-center gap-2 transition-all hover:border-primary/50 disabled:opacity-50"
          >
            <Activity size={18} className="text-primary" />
            Simulate Changes
          </button>
          
          <button 
            onClick={() => setIsSimulated(true)}
            className="flex-1 md:flex-none px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-90 text-white font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20"
          >
            <Wand2 size={18} />
            Auto Fix Bias
          </button>
          
          <button 
            onClick={handlePrint}
            className="flex-1 md:flex-none px-5 py-2.5 rounded-xl bg-white text-background hover:bg-gray-200 font-bold flex items-center justify-center gap-2 transition-all"
          >
            <Download size={18} />
            Export Report
          </button>
        </div>
      </div>

      {/* Risk Badge */}
      <div className="mb-6 flex justify-center no-print">
        <div className={`px-6 py-2 rounded-full border flex items-center gap-2 font-bold uppercase tracking-wider text-sm shadow-lg backdrop-blur-md
          ${data.bias_score > 70 ? 'bg-red-500/10 border-red-500/30 text-red-400 shadow-red-500/10' : 
            data.bias_score > 30 ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400 shadow-yellow-500/10' : 
            'bg-green-500/10 border-green-500/30 text-green-400 shadow-green-500/10'}
        `}>
          {data.bias_score > 70 && <ShieldAlert size={18} />}
          {data.bias_score > 30 && data.bias_score <= 70 && <AlertTriangle size={18} />}
          {data.bias_score <= 30 && <CheckCircle2 size={18} />}
          {data.bias_score > 70 ? 'High Risk' : data.bias_score > 30 ? 'Medium Risk' : 'Low Risk'}
        </div>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Top Row: Bias Score & High Level Metrics */}
        <motion.div variants={itemVariants} className="lg:col-span-1 glass-panel p-8 rounded-3xl flex flex-col items-center justify-center text-center relative overflow-hidden group">
          <div className={`absolute top-0 left-0 w-full h-1 ${scoreBg}`} />
          <h3 className="text-xl font-bold mb-6 text-textMuted group-hover:text-white transition-colors">Overall Bias Score</h3>
          <div className="relative w-48 h-48 flex items-center justify-center">
            {/* Animated SVG Circular Progress */}
            <motion.svg 
              className="w-full h-full transform -rotate-90" 
              viewBox="0 0 100 100"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" className="text-white/5" />
              <motion.circle 
                cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" 
                strokeDasharray={`${2 * Math.PI * 45}`}
                initial={{ strokeDashoffset: 2 * Math.PI * 45 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 45 * (1 - data.bias_score / 100) }}
                transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                className={`${scoreColor}`} 
                strokeLinecap="round"
              />
            </motion.svg>
            <div className="absolute flex flex-col items-center justify-center">
              <motion.span 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className={`text-6xl font-black ${scoreColor}`}
              >
                {data.bias_score}
              </motion.span>
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="text-sm font-medium text-textMuted uppercase tracking-wider mt-1"
              >
                out of 100
              </motion.span>
            </div>
          </div>
          
          <div className="mt-8 flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm">
            {data.bias_score > 70 ? (
              <><ShieldAlert size={16} className="text-red-500 animate-pulse" /> Critical bias detected</>
            ) : data.bias_score > 30 ? (
              <><AlertTriangle size={16} className="text-yellow-500" /> Moderate bias present</>
            ) : (
              <><CheckCircle2 size={16} className="text-green-500" /> Dataset appears fair</>
            )}
          </div>
        </motion.div>

        {/* Top Row: Outcome Distribution by Sensitive Group */}
        <motion.div variants={itemVariants} className="lg:col-span-2 glass-panel p-8 rounded-3xl flex flex-col">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-xl font-bold">Positive Outcomes by {data.sensitive_feature}</h3>
              <p className="text-sm text-textMuted mt-1">Comparing "{data.target_feature}" across groups</p>
            </div>
          </div>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.groups} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#94A3B8" tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" tickLine={false} axisLine={false} tickFormatter={(value) => `${(value * 100).toFixed(0)}%`} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#151C2C', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }}
                  formatter={(value) => [`${(value * 100).toFixed(1)}%`, 'Positive Rate']}
                />
                <Bar dataKey="positive_rate" radius={[6, 6, 0, 0]} animationDuration={1500}>
                  {data.groups.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#6366F1' : '#A855F7'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Before vs After Simulation */}
        <motion.div variants={itemVariants} className="lg:col-span-3">
           <BeforeAfterPanel data={data} isSimulated={isSimulated} />
        </motion.div>

        {/* Bottom Row: Metrics, Explainability, Suggestions */}
        <motion.div variants={itemVariants} className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6 mt-2">
          
          <div className="glass-panel p-6 rounded-3xl md:col-span-1">
             <ExplanationPanel 
               featureImportance={data.feature_importance} 
               sensitiveFeature={data.sensitive_feature} 
               message={data.message} 
             />
          </div>

          <div className="glass-panel p-6 rounded-3xl md:col-span-1">
             <SuggestionsPanel suggestions={data.suggestions} />
          </div>

          <div className="glass-panel p-6 rounded-3xl flex flex-col md:col-span-1">
            <h3 className="text-lg font-bold mb-4">Raw Fairness Metrics</h3>
            <div className="flex flex-col gap-4 flex-1 justify-center">
              <div className="bg-white/5 p-4 rounded-2xl border border-white/5 hover:border-white/10 transition-colors">
                <div className="text-sm text-textMuted mb-1 flex justify-between">
                  <span>Demographic Parity Diff</span>
                  <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-white/70">Target: 0</span>
                </div>
                <div className="text-2xl font-mono text-white">{data.metrics.demographic_parity_difference.toFixed(3)}</div>
              </div>
              <div className="bg-white/5 p-4 rounded-2xl border border-white/5 hover:border-white/10 transition-colors">
                <div className="text-sm text-textMuted mb-1 flex justify-between">
                  <span>Equalized Odds Diff</span>
                  <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-white/70">Target: 0</span>
                </div>
                <div className="text-2xl font-mono text-white">{data.metrics.equalized_odds_difference.toFixed(3)}</div>
              </div>
              <div className="bg-white/5 p-4 rounded-2xl border border-white/5 hover:border-white/10 transition-colors">
                <div className="text-sm text-textMuted mb-1 flex justify-between">
                  <span>Disparate Impact</span>
                  <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-white/70">Target: 1.0</span>
                </div>
                <div className="text-2xl font-mono text-white">{data.metrics.disparate_impact.toFixed(3)}</div>
              </div>
            </div>
          </div>

        </motion.div>
      </motion.div>

      {/* Mobile Sticky Bottom Bar (Only visible on small screens) */}
      <div className="md:hidden fixed bottom-0 left-0 w-full p-4 bg-background/80 backdrop-blur-xl border-t border-white/10 z-50 no-print">
        <button 
          onClick={() => setIsSimulated(true)}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/30"
        >
          <Wand2 size={20} />
          Auto Fix Bias
        </button>
      </div>
    </div>
  );
}
