import { Sparkles, BrainCircuit } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function ExplanationPanel({ featureImportance, sensitiveFeature, message }) {
  if (!featureImportance || featureImportance.length === 0) return null;

  // Check if sensitive feature is among top drivers
  const isSensitiveImportant = featureImportance.some(
    s => s.feature.toLowerCase().includes(sensitiveFeature.toLowerCase()) && s.importance > 0.05
  );

  return (
    <div className="h-full flex flex-col">
      <h3 className="text-lg font-bold mb-2">Why did the model decide this?</h3>
      <p className="text-sm text-textMuted mb-6">
        Feature importance (SHAP) shows which attributes drive the model's predictions.
      </p>

      <div className="flex-1 min-h-[200px] mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={featureImportance} layout="vertical" margin={{ top: 0, right: 0, left: 30, bottom: 0 }}>
            <XAxis type="number" hide />
            <YAxis 
              dataKey="feature" 
              type="category" 
              axisLine={false} 
              tickLine={false} 
              stroke="#F8FAFC"
              fontSize={12}
            />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              contentStyle={{ backgroundColor: '#151C2C', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }}
              formatter={(val) => [(val * 100).toFixed(1) + '%', 'Impact']}
            />
            <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
              {featureImportance.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.feature.toLowerCase().includes(sensitiveFeature.toLowerCase()) ? '#EC4899' : '#3B82F6'} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="p-5 rounded-2xl bg-gradient-to-br from-accent/20 to-primary/10 border border-accent/30 shadow-inner relative overflow-hidden">
        <div className="absolute -right-4 -top-4 text-accent/10">
          <BrainCircuit size={80} />
        </div>
        <h4 className="font-bold text-accent mb-2 flex items-center gap-2 relative z-10">
          <Sparkles size={18} />
          Explain in Simple Language
        </h4>
        <p className="text-sm text-white/90 leading-relaxed relative z-10 font-medium">
          {message || (isSensitiveImportant 
            ? `The sensitive attribute "${sensitiveFeature}" is directly impacting the model's decisions, which strongly indicates direct bias. The model relies heavily on this feature instead of merit-based attributes.`
            : `While the sensitive attribute isn't the primary driver, other features may be acting as proxies (e.g., zip code correlating with race), leading to disparate outcomes.`)}
        </p>
      </div>
    </div>
  );
}
