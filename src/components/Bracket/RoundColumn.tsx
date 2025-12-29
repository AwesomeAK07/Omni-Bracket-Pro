import React from 'react';
import type { Round } from '../../types/tournament';
import { MatchCard } from './MatchCard';

interface RoundColumnProps {
  round: Round;
  onAdvanceTeam: (roundIndex: number, matchIndex: number, participantId: string | null) => void;
  onUpdateMatchNotes: (roundIndex: number, matchIndex: number, slot: 'A' | 'B', notes: string) => void;
  isLocked?: boolean;
}

export const RoundColumn: React.FC<RoundColumnProps> = ({ round, onAdvanceTeam, onUpdateMatchNotes }) => {
  return (
    <div className="RoundColumn flex flex-col gap-4 relative min-w-[220px]">
      <div className="round-header">
        <h3 className="round-name">{round.name}</h3>
        <div className="round-line" />
      </div>
      
      <div className="flex flex-col flex-grow relative pb-8 mt-4">
        {round.matches.map((match) => (
          <div 
            key={match.id} 
            className="MatchCard-wrapper relative flex flex-col justify-center"
            style={{ 
              height: `${Math.pow(2, round.index) * 180}px` 
            }}
          >
            <MatchCard 
              match={match} 
              onSelectWinner={(pId) => onAdvanceTeam(round.index, match.matchIndex, pId)}
              onResetMatch={() => onAdvanceTeam(round.index, match.matchIndex, null)}
              onUpdateNotes={(slot, notes) => onUpdateMatchNotes(round.index, match.matchIndex, slot, notes)}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
