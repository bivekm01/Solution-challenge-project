import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, BarChart3, Zap } from 'lucide-react';

export default function LandingPage({ onStart }) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 min-h-[80vh]">
      <motion.div 
        className="max-w-4xl w-full flex flex-col items-center text-center gap-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
          <Zap size={16} />
          <span>Next-Gen ML Fairness Diagnostics</span>
        </motion.div>
        
        <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-extrabold tracking-tight">
          <span className="text-gradient animate-pulse">Detect.</span> Explain. Fix AI Bias.
        </motion.h1>
        
        <motion.p variants={itemVariants} className="text-lg md:text-xl text-textMuted max-w-2xl leading-relaxed">
          Upload your dataset or model predictions and instantly uncover hidden biases. Get real-time fairness metrics and SHAP explainability to build unbiased decision systems.
        </motion.p>
        
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 mt-4 w-full sm:w-auto">
          <button 
            onClick={onStart}
            className="group relative px-8 py-4 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-2xl overflow-hidden shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all flex items-center justify-center gap-2 hover:-translate-y-1"
          >
            <span className="relative z-10">Upload Dataset</span>
            <ArrowRight size={20} className="relative z-10 group-hover:translate-x-1 transition-transform" />
            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
          <button 
            onClick={onStart}
            className="group relative px-8 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-2xl overflow-hidden hover:bg-white/10 transition-all flex items-center justify-center gap-2 hover:-translate-y-1"
          >
            <span className="relative z-10">Try Demo</span>
          </button>
        </motion.div>

        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-16 text-left">
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
              <ShieldCheck size={24} />
            </div>
            <h3 className="text-xl font-bold">Auto Detection</h3>
            <p className="text-textMuted">Automatically identifies sensitive attributes and target variables using smart heuristics.</p>
          </div>
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
            <div className="w-12 h-12 rounded-lg bg-secondary/20 flex items-center justify-center text-secondary">
              <BarChart3 size={24} />
            </div>
            <h3 className="text-xl font-bold">Fairness Metrics</h3>
            <p className="text-textMuted">Computes Demographic Parity, Equalized Odds, and Disparate Impact natively.</p>
          </div>
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
            <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center text-accent">
              <Zap size={24} />
            </div>
            <h3 className="text-xl font-bold">SHAP Explanations</h3>
            <p className="text-textMuted">Understand feature contributions and pinpoint exactly what is driving the bias.</p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
