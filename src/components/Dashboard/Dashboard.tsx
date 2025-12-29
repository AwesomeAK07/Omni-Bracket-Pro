import React from 'react';
import { Trophy, Plus, Trash2, Calendar, Users, Layout, ChevronRight } from 'lucide-react';
import type { TournamentState } from '../../types/tournament';

interface DashboardProps {
  tournaments: TournamentState[];
  onCreateNew: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  tournaments,
  onCreateNew,
  onSelect,
  onDelete,
}) => {
  return (
    <div className="flex-1 overflow-auto custom-scrollbar p-8 lg:p-12">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-12">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-valorant-red">
              <Trophy size={32} strokeWidth={2.5} />
              <h1 className="text-4xl lg:text-5xl font-black uppercase tracking-tighter">Bracket Library</h1>
            </div>
            <p className="text-valorant-light/40 font-medium text-lg max-w-xl">
              Manage your professional tournament brackets. Create, track, and export results from a single dashboard.
            </p>
          </div>
          
          <button
            onClick={onCreateNew}
            className="group relative flex items-center gap-3 px-8 py-4 bg-valorant-red text-white font-black uppercase text-sm tracking-widest transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(255,70,85,0.2)]"
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Plus size={20} />
            New Tournament
          </button>
        </div>

        {/* Tournament List */}
        {tournaments.length === 0 ? (
          <div className="v-panel border-dashed border-white/10 p-20 flex flex-col items-center justify-center text-center space-y-6">
            <div className="p-6 bg-white/5 rounded-full text-white/10">
              <Layout size={64} />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black uppercase text-white/60">No brackets found</h3>
              <p className="text-white/20 max-w-xs uppercase text-xs font-bold tracking-widest">
                Start by creating your first tournament bracket
              </p>
            </div>
            <button
              onClick={onCreateNew}
              className="px-6 py-3 border border-white/10 text-white/40 hover:text-white hover:border-white/40 transition-all font-black uppercase text-xs tracking-widest"
            >
              Get Started
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tournaments.map((t) => (
              <div
                key={t.id}
                className="group relative v-panel bg-valorant-surface/40 hover:bg-valorant-surface/60 border-white/5 hover:border-valorant-red/30 transition-all duration-300"
              >
                <div className="p-6 space-y-6">
                  {/* Card Header */}
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <h3 className="text-xl font-black text-white group-hover:text-valorant-red transition-colors line-clamp-1 uppercase">
                        {t.name || 'Untitled Tournament'}
                      </h3>
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/20">
                        <Calendar size={12} />
                        {new Date(t.createdAt).toLocaleDateString(undefined, { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm('Delete this bracket forever?')) onDelete(t.id);
                      }}
                      className="p-2 text-white/10 hover:text-valorant-red hover:bg-valorant-red/10 rounded-lg transition-all"
                      title="Delete Bracket"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-white/20 block">Participants</span>
                      <div className="flex items-center gap-2 text-white/60 font-black">
                        <Users size={14} className="text-valorant-red" />
                        {t.participants.length} Teams
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-white/20 block">Format</span>
                      <div className="flex items-center gap-2 text-white/60 font-black">
                        <Layout size={14} className="text-valorant-gold" />
                        <span className="capitalize">{t.settings.format} Match</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={() => onSelect(t.id)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-white/5 hover:bg-white/10 text-white font-black uppercase text-[10px] tracking-widest transition-all group-hover:translate-y-[-2px]"
                  >
                    Manage Bracket
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>

                {/* Status Indicator */}
                <div className={`absolute top-0 right-0 w-1 h-full ${
                  t.status === 'completed' ? 'bg-valorant-gold' : 
                  t.status === 'active' ? 'bg-valorant-red' : 'bg-white/10'
                }`} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
