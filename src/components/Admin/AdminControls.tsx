import React from 'react';
import { Lock, Unlock, RefreshCcw, Download, Share2 } from 'lucide-react';

interface AdminControlsProps {
  isLocked: boolean;
  onToggleLock: () => void;
  onReset: () => void;
  onExportPNG: () => void;
  onExportPDF: () => void;
  onExportJSON: () => void;
  onImportJSON: () => void;
  onApplyFix?: () => void;
  participantCount?: number;
  status: 'setup' | 'active' | 'completed';
}

export const AdminControls: React.FC<AdminControlsProps> = ({
  isLocked,
  onToggleLock,
  onReset,
  onExportPNG,
  onExportPDF,
  onExportJSON,
  onImportJSON,
  onApplyFix,
  participantCount,
  status
}) => {
  return (
    <div className="flex flex-wrap gap-4 items-center justify-between p-4 v-panel border-valorant-red/20">
      <div className="flex gap-2">
        <button
          onClick={onToggleLock}
          className={`flex items-center gap-2 px-4 py-2 border font-black uppercase text-xs tracking-widest transition-all
            ${isLocked 
              ? 'border-valorant-red text-valorant-red bg-valorant-red/10' 
              : 'border-valorant-light/20 text-valorant-light/60 hover:text-valorant-light hover:border-valorant-light/40'}
          `}
        >
          {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
          {isLocked ? 'Bracket Locked' : 'Bracket Unlocked'}
        </button>
        
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 border border-valorant-light/20 text-valorant-light/60 hover:text-valorant-red hover:border-valorant-red font-black uppercase text-xs tracking-widest transition-all"
        >
          <RefreshCcw size={14} />
          Reset
        </button>

        <div className="w-px h-6 bg-white/5 mx-2" />

        <button
          onClick={onExportJSON}
          className="flex items-center gap-2 px-4 py-2 border border-valorant-light/10 text-valorant-light/40 hover:text-valorant-gold hover:border-valorant-gold font-black uppercase text-xs tracking-widest transition-all"
          title="Backup Tournament Data"
        >
          <Download size={14} />
          Backup
        </button>

        <button
          onClick={onImportJSON}
          className="flex items-center gap-2 px-4 py-2 border border-valorant-light/10 text-valorant-light/40 hover:text-valorant-gold hover:border-valorant-gold font-black uppercase text-xs tracking-widest transition-all"
          title="Restore Tournament Data"
        >
          <Download size={14} className="rotate-180" />
          Restore
        </button>

        {participantCount === 36 && onApplyFix && (
          <button
            onClick={onApplyFix}
            className="flex items-center gap-2 px-4 py-2 bg-valorant-gold/10 border border-valorant-gold/30 text-valorant-gold hover:bg-valorant-gold/20 font-black uppercase text-xs tracking-widest transition-all animate-pulse shadow-[0_0_15px_rgba(255,184,0,0.1)]"
          >
            <RefreshCcw size={14} />
            Fix 36-Team Logic
          </button>
        )}
      </div>

      {status !== 'setup' && (
        <div className="flex gap-2">
          <button
            onClick={onExportPNG}
            className="flex items-center gap-2 px-4 py-2 bg-valorant-surface border border-valorant-light/10 text-valorant-light hover:bg-valorant-light/5 font-black uppercase text-xs tracking-widest transition-all"
          >
            <Download size={14} />
            PNG
          </button>
          
          <button
            onClick={onExportPDF}
            className="flex items-center gap-2 px-4 py-2 bg-valorant-surface border border-valorant-light/10 text-valorant-light hover:bg-valorant-light/5 font-black uppercase text-xs tracking-widest transition-all"
          >
            <Download size={14} />
            PDF
          </button>

          <button
            className="flex items-center gap-2 px-4 py-2 bg-valorant-red text-valorant-light font-black uppercase text-xs tracking-widest transition-all hover:bg-opacity-90"
          >
            <Share2 size={14} />
            Share
          </button>
        </div>
      )}
    </div>
  );
};
