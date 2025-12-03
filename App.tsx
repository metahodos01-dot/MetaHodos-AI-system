import React, { useState, useRef } from 'react';
import Wheel, { WheelHandle } from './components/Wheel';
import DetailModal from './components/DetailModal';
import { WHEEL_DATA } from './constants';
import { SliceData } from './types';
import { Sparkles, BrainCircuit, PlayCircle, Dices } from 'lucide-react';

const App: React.FC = () => {
  const [selectedSlice, setSelectedSlice] = useState<SliceData | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const wheelRef = useRef<WheelHandle>(null);

  const handleSpinClick = () => {
    if (wheelRef.current && !isSpinning) {
      setIsSpinning(true);
      wheelRef.current.spin();
    }
  };

  const handleSpinComplete = (slice: SliceData) => {
    setIsSpinning(false);
    // Add a small delay for dramatic effect before opening
    setTimeout(() => {
        setSelectedSlice(slice);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col relative overflow-hidden selection:bg-fuchsia-500 selection:text-white">
      
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
         {/* Moving Grid */}
         <div className="perspective-grid absolute top-1/2 left-[-50%]"></div>
         
         <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[120px]" />
         <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/20 rounded-full blur-[120px]" />
         <div className="absolute top-[20%] right-[10%] w-[20%] h-[20%] bg-emerald-900/10 rounded-full blur-[80px]" />
      </div>

      <header className="relative z-10 pt-8 pb-4 text-center px-4">
        <div className="inline-flex items-center justify-center gap-3 mb-2 px-4 py-1 rounded-full bg-slate-900/80 border border-slate-800 backdrop-blur-sm shadow-[0_0_15px_rgba(168,85,247,0.3)]">
             <BrainCircuit className="text-fuchsia-500" size={20} />
             <span className="text-xs font-bold tracking-[0.2em] text-slate-300 uppercase">Metahodos Intelligence System</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-500 drop-shadow-lg mb-2">
          INTELLIGENZA ARTIFICIALE
        </h1>
        <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base font-light mb-4">
          Esplora l'ecosistema dell'IA. Clicca su uno spicchio o usa l'Autopilot.
        </p>

        {/* Roulette Button */}
        <button
          onClick={handleSpinClick}
          disabled={isSpinning}
          className={`
            group relative inline-flex items-center gap-3 px-8 py-3 rounded-full 
            font-display font-bold tracking-wider uppercase transition-all duration-300
            ${isSpinning 
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed border-slate-700' 
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_20px_rgba(79,70,229,0.5)] hover:shadow-[0_0_30px_rgba(79,70,229,0.8)] border border-indigo-400/30'
            }
          `}
        >
           {isSpinning ? (
             <>
               <span className="animate-spin"><Dices size={20} /></span>
               Esecuzione...
             </>
           ) : (
             <>
               <PlayCircle size={20} className="group-hover:scale-110 transition-transform" />
               Attiva Autopilot
             </>
           )}
        </button>
      </header>

      <main className="flex-grow flex items-center justify-center p-4 relative z-10">
        <Wheel 
          ref={wheelRef}
          data={WHEEL_DATA} 
          onSliceClick={(slice) => {
            if (!isSpinning) setSelectedSlice(slice);
          }}
          onSpinComplete={handleSpinComplete}
        />
      </main>

      <footer className="relative z-10 p-4 text-center text-slate-600 text-xs">
        <div className="flex items-center justify-center gap-2">
            <Sparkles size={14} />
            <span>Powered by Gemini 2.5 & React</span>
        </div>
      </footer>

      {selectedSlice && (
        <DetailModal 
          slice={selectedSlice} 
          onClose={() => setSelectedSlice(null)} 
        />
      )}
    </div>
  );
};

export default App;