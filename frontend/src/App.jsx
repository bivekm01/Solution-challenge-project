import { useState } from 'react';
import LandingPage from './pages/LandingPage';
import UploadPage from './pages/UploadPage';
import Dashboard from './pages/Dashboard';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [analysisData, setAnalysisData] = useState(null);

  const navigateTo = (page) => setCurrentPage(page);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col">
      {/* Global Background Glow with Blob Animation */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/20 blur-[120px] rounded-full pointer-events-none animate-blob" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-accent/20 blur-[120px] rounded-full pointer-events-none animate-blob animation-delay-2000" />

      {/* Navigation */}
      <nav className="relative z-50 w-full px-6 py-4 flex items-center justify-between border-b border-white/5 bg-background/70 backdrop-blur-xl sticky top-0 no-print">
        <div 
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => navigateTo('landing')}
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center font-bold text-white shadow-lg shadow-primary/20">
            FL
          </div>
          <span className="text-xl font-bold tracking-tight">FairLens <span className="font-light opacity-70">AI</span></span>
        </div>
        <div className="flex gap-4">
          <button 
            className="text-sm font-medium text-textMuted hover:text-white transition-colors"
            onClick={() => navigateTo('upload')}
          >
            New Analysis
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 relative z-10 w-full flex flex-col">
        <AnimatePresence mode="wait">
          {currentPage === 'landing' && (
            <LandingPage key="landing" onStart={() => navigateTo('upload')} />
          )}
          {currentPage === 'upload' && (
            <UploadPage 
              key="upload" 
              onComplete={(data) => {
                setAnalysisData(data);
                navigateTo('dashboard');
              }} 
            />
          )}
          {currentPage === 'dashboard' && (
            <Dashboard 
              key="dashboard" 
              data={analysisData}
              onBack={() => navigateTo('upload')}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
