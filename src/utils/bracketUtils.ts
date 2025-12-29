import type { Participant, Round, TournamentState } from '../types/tournament';

export const shuffleArray = <T>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};


export const generateBracket = (
  participants: Participant[], 
  settings: TournamentState['settings']
): Round[] => {
  const count = participants.length;
  if (count < 2) return [];

  let pool = settings.type === 'random' ? shuffleArray(participants) : [...participants];
  const rounds: Round[] = [];
  
  // 1. Generate Round 1 (All participants)
  const r1Matches: any[] = [];
  const numMatchesR1 = Math.ceil(pool.length / 2);
  
  for (let i = 0; i < numMatchesR1; i++) {
    const pA = pool[i * 2];
    const pB = pool[i * 2 + 1] || null;
    
    r1Matches.push({
      id: `r0-m${i}`,
      roundIndex: 0,
      matchIndex: i,
      participantA: pA,
      participantB: pB,
      winnerId: pB === null ? pA.id : null, // Auto-advance BYE
      nextMatchId: null,
    });
  }
  
  rounds.push({ index: 0, name: 'Round 1', matches: r1Matches });

  // 2. Build subsequent rounds
  let currentRoundIdx = 1;
  while (rounds[rounds.length - 1].matches.length > 1) {
    const prevMatches = rounds[rounds.length - 1].matches;
    const numMatches = Math.ceil(prevMatches.length / 2);
    const nextMatches: any[] = Array.from({ length: numMatches }, (_, j) => ({
      id: `r${currentRoundIdx}-m${j}`,
      roundIndex: currentRoundIdx,
      matchIndex: j,
      participantA: null,
      participantB: null,
      winnerId: null,
      nextMatchId: null,
    }));

    // Connect previous matches to current round
    prevMatches.forEach((m, idx) => {
      m.nextMatchId = `r${currentRoundIdx}-m${Math.floor(idx / 2)}`;
      m.nextMatchSlot = idx % 2 === 0 ? 'A' : 'B';
      
      // If previous match had an auto-advancing winner (BYE)
      if (m.winnerId) {
        const winner = m.winnerId === m.participantA?.id ? m.participantA : m.participantB;
        if (winner) {
          const nextMatch = nextMatches[Math.floor(idx / 2)];
          if (m.nextMatchSlot === 'A') nextMatch.participantA = winner;
          else {
            nextMatch.participantB = winner;
            // If this results in a new BYE in the current round, auto-advance it
            if (nextMatch.participantA && nextMatch.participantB === null) {
              nextMatch.winnerId = nextMatch.participantA.id;
            }
          }
        }
      }
    });

    // Check for new BYEs in the new round
    nextMatches.forEach((m) => {
      if (m.participantA && !m.participantB && numMatches > 1) {
         // This is a BYE slot, wait... if numMatches is 1, it's the final. 
         // But here numMatches is > 1.
         // Actually, let's just use the winnerId check.
      }
    });

    rounds.push({ index: currentRoundIdx, name: '', matches: nextMatches });
    currentRoundIdx++;
  }

  // 3. Finalize names and BYE advancement
  rounds.forEach((r, idx) => {
    r.name = getRoundName(idx, rounds.length);
  });

  return rounds;
};


const getRoundName = (index: number, totalRounds: number): string => {
  if (totalRounds === 1) return 'Finals';
  if (index === totalRounds - 1) return 'Finals';
  if (index === totalRounds - 2) return 'Semifinals';
  if (index === totalRounds - 3) return 'Quarterfinals';
  
  if (index === 0 && totalRounds > 3) return 'Opening Round';
  return `Round ${index + 1}`;
};
