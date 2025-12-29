export interface Participant {
  id: string;
  name: string;
}

export interface Match {
  id: string;
  roundIndex: number;
  matchIndex: number;
  participantA: Participant | null;
  participantB: Participant | null;
  winnerId: string | null;
  nextMatchId: string | null;
  nextMatchSlot?: 'A' | 'B';
  notesA?: string;
  notesB?: string;
}

export interface Round {
  index: number;
  name: string;
  matches: Match[];
}

export interface TournamentState {
  id: string;
  name: string;
  participants: Participant[];
  rounds: Round[];
  lowerRounds?: Round[];
  isLocked: boolean;
  status: "setup" | "active" | "completed";
  createdAt: string;
  settings: {
    type: 'random' | 'seed';
    format: 'single' | 'double';
  };
}
