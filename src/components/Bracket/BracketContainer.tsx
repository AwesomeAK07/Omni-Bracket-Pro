import React from 'react';
import type { Round } from '../../types/tournament';
import { RoundColumn } from './RoundColumn';

interface BracketContainerProps {
  rounds: Round[];
  onAdvanceTeam: (roundIndex: number, matchIndex: number, participantId: string | null) => void;
  onUpdateMatchNotes: (roundIndex: number, matchIndex: number, slot: 'A' | 'B', notes: string) => void;
  zoom: number;
}

export const BracketContainer: React.FC<BracketContainerProps> = ({
  rounds,
  onAdvanceTeam,
  onUpdateMatchNotes,
  zoom,
}) => {
  return (
    <div className="flex-1 overflow-auto custom-scrollbar p-8 bg-transparent">
      <div 
        className="transition-all duration-300 origin-top-left"
        style={{ 
          zoom: zoom / 100,
          width: 'max-content',
          height: 'fit-content',
          display: 'block'
        }}
      >
        <div className="flex gap-16 justify-start items-stretch">
          {rounds.map((round) => (
            <RoundColumn
              key={round.index}
              round={round}
              onAdvanceTeam={onAdvanceTeam}
              onUpdateMatchNotes={onUpdateMatchNotes}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
