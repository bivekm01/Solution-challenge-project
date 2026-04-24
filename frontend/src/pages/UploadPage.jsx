import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { UploadCloud, File, Loader2, Play } from 'lucide-react';
import axios from 'axios';

export default function UploadPage({ onComplete }) {
  const [file, setFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles?.length > 0) {
      setFile(acceptedFiles[0]);
      setError('');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
    },
    maxFiles: 1
  });

  const handleDemo = async () => {
    setIsAnalyzing(true);
    setError('');
    try {
      // Send a flag to the backend to use the demo dataset
      const response = await axios.post('/api/analyze-demo');
      onComplete(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to analyze demo dataset. Ensure backend is running.');
      setIsAnalyzing(false);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsAnalyzing(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      onComplete(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Ensure the CSV has headers and data.');
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-6">
      <motion.div 
        className="glass-panel max-w-2xl w-full p-8 rounded-3xl"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <h2 className="text-3xl font-bold mb-2">Upload Dataset</h2>
        <p className="text-textMuted mb-8">Upload your CSV to automatically detect bias and analyze fairness.</p>

        <div 
          {...getRootProps()} 
          className={`border-2 border-dashed rounded-3xl p-16 text-center cursor-pointer transition-all duration-300
            ${isDragActive ? 'border-primary bg-primary/20 scale-105 shadow-xl shadow-primary/20' : 'border-white/10 hover:border-primary/50 hover:bg-white/5 hover:shadow-lg hover:shadow-primary/10'}
            ${file ? 'border-secondary bg-secondary/10 shadow-lg shadow-secondary/20' : ''}
          `}
        >
          <input {...getInputProps()} />
          
          <div className="flex flex-col items-center gap-6 pointer-events-none">
            {file ? (
              <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-secondary/20 text-secondary flex items-center justify-center animate-pulse">
                  <File size={40} />
                </div>
                <div>
                  <p className="text-xl font-medium text-white">{file.name}</p>
                  <p className="text-md text-textMuted mt-1">{(file.size / 1024).toFixed(2)} KB</p>
                </div>
              </motion.div>
            ) : (
              <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex flex-col items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-primary/20 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                  <UploadCloud size={40} />
                </div>
                <div>
                  <p className="text-xl font-medium text-white">Drag & drop your CSV here</p>
                  <p className="text-md text-textMuted mt-2">or click to browse files</p>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="mt-8 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <button 
            onClick={handleDemo}
            disabled={isAnalyzing}
            className="group w-full sm:w-auto px-6 py-4 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-primary/50 font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-1"
          >
            <Play size={20} className="text-primary group-hover:scale-110 transition-transform" />
            Try Demo Dataset
          </button>
          
          <button 
            onClick={handleUpload}
            disabled={!file || isAnalyzing}
            className="relative w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/30 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-1"
          >
            {isAnalyzing ? (
              <>
                <Loader2 size={22} className="animate-spin" />
                Processing AI Analysis...
              </>
            ) : (
              'Analyze Dataset'
            )}
            {!isAnalyzing && <div className="absolute inset-0 bg-white/20 opacity-0 hover:opacity-100 rounded-2xl transition-opacity" />}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
