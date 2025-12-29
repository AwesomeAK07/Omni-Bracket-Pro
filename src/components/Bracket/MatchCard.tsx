import React from 'react';
import type { Participant, Match } from '../../types/tournament';
import { Trophy, Users, RotateCcw } from 'lucide-react';

interface MatchCardProps {
  match: Match;
  onSelectWinner: (participantId: string) => void;
  onResetMatch: () => void;
  onUpdateNotes: (slot: 'A' | 'B', notes: string) => void;
}

export const MatchCard: React.FC<MatchCardProps> = ({ 
  match, 
  onSelectWinner, 
  onResetMatch,
  onUpdateNotes
}) => {
  const { participantA, participantB, winnerId, notesA, notesB } = match;

  const handleSelect = (participant: Participant | null) => {
    if (!participant) return;
    onSelectWinner(participant.id);
  };

  const renderTeam = (participant: Participant | null, slot: 'A' | 'B', isByeSlot: boolean = false) => {
    const isWinner = winnerId === participant?.id && !!winnerId;
    const isLoser = !!winnerId && winnerId !== participant?.id;
    const notes = slot === 'A' ? notesA : notesB;

    if (isByeSlot && !participant) {
      return (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3 px-3 py-2.5 bg-white/[0.02] border border-white/5 rounded-md opacity-30 select-none">
            <div className="w-1.5 h-1.5 rounded-full bg-white/5" />
            <span className="text-[9px] font-bold uppercase tracking-[0.2em]">BYE</span>
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-1 group/team">
        <input
          type="text"
          value={notes || ''}
          onChange={(e) => onUpdateNotes(slot, e.target.value)}
          placeholder="Add timing reminder..."
          className="bg-transparent border-none text-[9px] font-bold uppercase tracking-widest text-valorant-cyan/75 focus:text-valorant-cyan focus:outline-none transition-colors w-full px-1"
        />
        <button
          onClick={() => handleSelect(participant)}
          disabled={!participant || isWinner}
          className={`flex items-center justify-between px-3 py-2.5 border transition-all duration-300 rounded-md group relative z-10
            ${isWinner 
              ? 'bg-valorant-red/10 border-valorant-red/50 text-white' 
              : isLoser 
                ? 'bg-white/[0.02] border-white/5 opacity-40 grayscale' 
                : 'bg-[#1c2d36] border-white/10 hover:border-white/30 text-white/90 hover:bg-[#233844]'
            }
          `}
        >
          <div className="flex items-center gap-3 overflow-hidden pointer-events-none">
            <div className="flex items-center justify-center p-1 rounded-full bg-white/5">
              <Users size={10} className="text-white/40" />
            </div>
            <span className={`truncate text-[11px] font-bold uppercase tracking-widest transition-colors
              ${participant ? 'text-white' : 'text-white/5'}`}>
              {participant?.name || ''}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            {isWinner && <Trophy size={10} className="text-valorant-red" />}
            <div className="flex flex-col gap-0.5 opacity-20 group-hover:opacity-40 transition-opacity">
              <div className="flex gap-0.5"><div className="w-0.5 h-0.5 bg-white rounded-full"/><div className="w-0.5 h-0.5 bg-white rounded-full"/></div>
              <div className="flex gap-0.5"><div className="w-0.5 h-0.5 bg-white rounded-full"/><div className="w-0.5 h-0.5 bg-white rounded-full"/></div>
              <div className="flex gap-0.5"><div className="w-0.5 h-0.5 bg-white rounded-full"/><div className="w-0.5 h-0.5 bg-white rounded-full"/></div>
            </div>
          </div>
        </button>
      </div>
    );
  };

  const isByeMatch = !participantB;

  return (
    <div className={`match-card group/card relative py-2 ${winnerId ? 'has-winner' : ''} ${isByeMatch ? 'is-bye' : ''}`}>
      <div className="bracket-connector-in pointer-events-none" />
      
      <div className="flex items-center">
        <div className="flex-1 flex flex-col gap-8 min-w-[200px]">
          {renderTeam(participantA, 'A')}
          {renderTeam(participantB, 'B', true)}
        </div>
        
        {winnerId && !isByeMatch && (
          <button 
            onClick={(e) => { e.stopPropagation(); onResetMatch(); }}
            className="ml-2 p-1.5 bg-white/5 hover:bg-valorant-red/20 rounded-full transition-all group"
            title="Reset Match"
          >
            <RotateCcw size={12} className="text-white/20 group-hover:text-valorant-red transition-colors" />
          </button>
        )}
      </div>

      <div className="bracket-connector-out pointer-events-none" />
    </div>
  );
};
