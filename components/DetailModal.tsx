import React, { useEffect, useState } from 'react';
import { SliceData, GeneratedContent } from '../types';
import { fetchAiDetails } from '../services/geminiService';
import * as LucideIcons from 'lucide-react';

interface DetailModalProps {
  slice: SliceData;
  onClose: () => void;
}

const DetailModal: React.FC<DetailModalProps> = ({ slice, onClose }) => {
  const [content, setContent] = useState<GeneratedContent | null>(null);
  const [loading, setLoading] = useState(true);

  // @ts-ignore
  const IconComponent = LucideIcons[slice.iconName] || LucideIcons.HelpCircle;

  const loadContent = async () => {
    setLoading(true);
    const result = await fetchAiDetails(slice.title, slice.concept);
    setContent(result);
    setLoading(false);
  };

  useEffect(() => {
    loadContent();
  }, [slice]);

  // Fallback image if generation fails or is loading
  const fallbackUrl = `https://picsum.photos/seed/${slice.id}v3/800/600`;
  const displayImage = content?.imageUrl || fallbackUrl;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="relative w-full max-w-5xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row h-[90vh] md:h-auto md:max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Actions */}
        <div className="absolute top-4 right-4 z-30 flex gap-2">
            <button 
            onClick={(e) => {
                e.stopPropagation();
                loadContent();
            }}
            disabled={loading}
            className="p-2 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors disabled:opacity-50"
            title="Rigenera Contenuto con AI"
            >
            <LucideIcons.RefreshCw size={20} className={loading ? "animate-spin" : ""} />
            </button>
            <button 
            onClick={onClose}
            className="p-2 bg-black/50 hover:bg-red-900/80 rounded-full text-white transition-colors"
            >
            <LucideIcons.X size={20} />
            </button>
        </div>

        {/* Left Side: Image & Header */}
        <div className="w-full md:w-1/2 relative h-48 md:h-auto bg-slate-950 flex flex-col">
           {/* Image Container */}
           <div className="relative flex-grow overflow-hidden group bg-slate-950">
              {loading ? (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
                    <div className="flex flex-col items-center gap-4">
                        <div className="relative">
                            <div className="w-16 h-16 border-4 border-slate-700 rounded-full"></div>
                            <div className="w-16 h-16 border-4 border-t-fuchsia-500 rounded-full animate-spin absolute top-0 left-0"></div>
                        </div>
                        <span className="text-slate-400 text-xs uppercase tracking-[0.2em] animate-pulse">Generazione Schema AI...</span>
                    </div>
                </div>
              ) : (
                 <img 
                    src={displayImage} 
                    alt={slice.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                 />
              )}
              {/* Stronger gradient to ensure text readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/70 to-transparent opacity-100" />
           </div>
           
           <div className="absolute bottom-0 left-0 p-6 w-full z-20">
              <div className="flex items-center gap-3 mb-2">
                 <div className={`p-2 rounded-lg bg-opacity-20 backdrop-blur-md text-white shadow-sm`} style={{ backgroundColor: slice.color }}>
                    <IconComponent size={24} />
                 </div>
                 <span className="text-xs font-bold uppercase tracking-wider text-white/90 bg-slate-800/80 backdrop-blur px-2 py-1 rounded border border-slate-700">
                     {slice.subtitle}
                 </span>
              </div>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-1 leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                {slice.title}
              </h2>
           </div>
        </div>

        {/* Right Side: Content */}
        <div className="w-full md:w-1/2 p-6 md:p-8 overflow-y-auto bg-slate-900">
            <div className="space-y-8">
                
                {/* Static Concept */}
                <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                    <h3 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                        <LucideIcons.Lightbulb size={14} className="text-yellow-500" /> Concetto Base
                    </h3>
                    <p className="text-xl text-white font-light border-l-4 pl-4 border-slate-600 py-1">
                        {slice.concept}
                    </p>
                </div>

                {/* AI Generated Content */}
                {loading ? (
                    <div className="space-y-6 animate-pulse">
                        <div className="h-24 bg-slate-800/50 rounded-xl w-full border border-slate-800"></div>
                        <div className="h-32 bg-slate-800/50 rounded-xl w-full border border-slate-800"></div>
                    </div>
                ) : (
                    <>
                        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/50 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                             <h3 className="text-sm font-bold uppercase tracking-widest mb-2 flex items-center gap-2" style={{ color: slice.color }}>
                                <LucideIcons.BookOpen size={16} /> Teoria Applicata
                            </h3>
                            <p className="text-slate-300 leading-relaxed text-sm md:text-base">
                                {content?.theory}
                            </p>
                        </div>

                        <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-5 rounded-xl border border-slate-700 shadow-inner relative overflow-hidden animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                             <div className="absolute top-0 right-0 p-2 opacity-5">
                                 <IconComponent size={80} />
                             </div>
                             <h3 className="text-emerald-400 text-sm font-bold uppercase tracking-widest mb-2 flex items-center gap-2 relative z-10">
                                <LucideIcons.Zap size={16} /> Caso d'Uso Pratico
                            </h3>
                            <p className="text-slate-200 italic leading-relaxed relative z-10 text-sm md:text-base">
                                "{content?.example}"
                            </p>
                        </div>
                    </>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default DetailModal;