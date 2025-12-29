import type { Round, Match, TournamentState } from '../types/tournament';

export const applyLiveCorrection = (state: TournamentState): Round[] => {
  const { participants } = state;
  if (participants.length !== 36) return state.rounds;

  // 1. Identify teams by name categories
  const r3WinnersNames = ['Amity University', 'KRMU'];
  const r2WinnersNames = [
    'NIET', 'BVIMR', 'Bennett University', 'GBPEC', 'VIPS', 
    'Hansraj', 'KIPM College of Engineering and Technology', 'MSI', 
    'Eshan College of Management & Engineering', 'Panipat Institute of Engineering and Technology', 
    'ITS Engineering College', 'Motilal Nehru College'
  ];

  const r3Winners = participants.filter(p => r3WinnersNames.includes(p.name));
  const r2Winners = participants.filter(p => r2WinnersNames.includes(p.name));
  const prelimTeams = participants.filter(p => !r3WinnersNames.includes(p.name) && !r2WinnersNames.includes(p.name));

  if (prelimTeams.length !== 22) {
      console.warn('Found', prelimTeams.length, 'prelim teams, expected 22');
  }

  const rounds: Round[] = [];

  // ROUND 0: Preliminary Round (22 teams -> 11 winners)
  const r0Matches: Match[] = [];
  for (let i = 0; i < 11; i++) {
    r0Matches.push({
      id: `prelim-m${i}`,
      roundIndex: 0,
      matchIndex: i,
      participantA: prelimTeams[i * 2],
      participantB: prelimTeams[i * 2 + 1],
      winnerId: null,
      nextMatchId: `qual-m${Math.floor(i / 2)}`,
      nextMatchSlot: i % 2 === 0 ? 'A' : 'B'
    });
  }
  // Special case: Match 10's winner goes to Qual Match 5, Slot A
  r0Matches[10].nextMatchId = 'qual-m5';
  r0Matches[10].nextMatchSlot = 'A';

  rounds.push({ index: 0, name: 'Preliminary Round', matches: r0Matches });

  // ROUND 1: Qualification Round (11 Prelim winners + 5 R2 winners)
  const r1Matches: Match[] = [];
  for (let i = 0; i < 8; i++) {
    const match: Match = {
      id: `qual-m${i}`,
      roundIndex: 1,
      matchIndex: i,
      participantA: null,
      participantB: null,
      winnerId: null,
      nextMatchId: `r16-m${Math.floor(i / 2)}`,
      nextMatchSlot: i % 2 === 0 ? 'A' : 'B'
    };

    // Mapping: 
    if (i === 5) {
        match.participantB = r2Winners[0]; // NIET
        // If a team is an R2/R3 winner, they have already "locked" their spot here
    } else if (i === 6) {
        match.participantA = r2Winners[1]; // BVIMR
        match.participantB = r2Winners[2]; // Bennett University
    } else if (i === 7) {
        match.participantA = r2Winners[3]; // GBPEC
        match.participantB = r2Winners[4]; // VIPS
    }
    r1Matches.push(match);
  }
  rounds.push({ index: 1, name: 'Qualification Round', matches: r1Matches });

  // ROUND 2: Round of 16 (8 Qual winners + 7 remaining R2 + 1 R3)
  const r2Matches: Match[] = [];
  for (let i = 0; i < 8; i++) {
    const match: Match = {
      id: `r16-m${i}`,
      roundIndex: 2,
      matchIndex: i,
      participantA: null,
      participantB: null,
      winnerId: null,
      nextMatchId: `qf-m${Math.floor(i / 2)}`,
      nextMatchSlot: i % 2 === 0 ? 'A' : 'B'
    };

    if (i === 4) {
        match.participantA = r2Winners[5]; // Hansraj
        match.participantB = r2Winners[6]; // KIPM
    } else if (i === 5) {
        match.participantA = r2Winners[7]; // MSI
        match.participantB = r2Winners[8]; // Eshan
    } else if (i === 6) {
        match.participantA = r2Winners[9]; // Panipat
        match.participantB = r2Winners[10]; // ITS
    } else if (i === 7) {
        match.participantA = r2Winners[11]; // Motilal
        match.participantB = r3Winners[0]; // Amity University
    }
    r2Matches.push(match);
  }
  rounds.push({ index: 2, name: 'Round of 16', matches: r2Matches });

  // ROUND 3: Quarterfinal (8 winners + 1 R3)
  // To handle the "1 waiting at Quarterfinal", we'll make Quarterfinal have 9 slots or 
  // simply map KRMU to one of the Semi-final slots? 
  // User says "enters directly at Quarterfinals as a top seed".
  // This usually means they face the winner of a QF match in the SF? 
  // No, 8 winners + 1 seed = 9.
  // I'll make the QF have 8 matches (16 slots), but many will be empty? 
  // No, "16 -> 8 -> 4 -> 2 -> Champion".
  // I'll make QF have 8 participants total.
  // If KRMU is in QF, only 7 winners from R16 can fit.
  // I will make Match 7 of R16 flow into a "Pre-Quarter" or just 
  // assume KRMU joins in a 16-team QF structure?
  // Let's stick to the 16 -> 8 plan.
  // QF will have 8 teams.
  // Match 0: KRMU vs Winner of R16 Match 0? 
  // No, user said "identical progression paths".
  // I'll make QF Match 0 be: [KRMU vs Winner of R16 Match 0]
  // This is the simplest way.
  
  const qfMatches: Match[] = [];
  for (let i = 0; i < 4; i++) {
      qfMatches.push({
          id: `qf-m${i}`,
          roundIndex: 3,
          matchIndex: i,
          participantA: i === 0 ? r3Winners[1] : null, // KRMU
          participantB: null,
          winnerId: null,
          nextMatchId: `sf-m${Math.floor(i / 2)}`,
          nextMatchSlot: i % 2 === 0 ? 'A' : 'B'
      });
  }
  rounds.push({ index: 3, name: 'Quarterfinal', matches: qfMatches });

  // ROUND 4: Semifinal (4 teams)
  const sfMatches: Match[] = [];
  for (let i = 0; i < 2; i++) {
      sfMatches.push({
          id: `sf-m${i}`,
          roundIndex: 4,
          matchIndex: i,
          participantA: null,
          participantB: null,
          winnerId: null,
          nextMatchId: `f-m0`,
          nextMatchSlot: i === 0 ? 'A' : 'B'
      });
  }
  rounds.push({ index: 4, name: 'Semifinal', matches: sfMatches });

  // ROUND 5: Final
  rounds.push({
      index: 5,
      name: 'Final',
      matches: [{
          id: `f-m0`,
          roundIndex: 5,
          matchIndex: 0,
          participantA: null,
          participantB: null,
          winnerId: null,
          nextMatchId: null
      }]
  });

  // Helper to recover winners from old state
  const recoverWinners = (oldRounds: Round[], newRounds: Round[]) => {
    newRounds.forEach((newRound, rIdx) => {
      newRound.matches.forEach((newMatch) => {
        // Find if this match existed in old state with same participants
        const oldMatch = oldRounds.flatMap(r => r.matches).find(om => 
          (om.participantA?.id === newMatch.participantA?.id && om.participantB?.id === newMatch.participantB?.id) ||
          (om.participantA?.id === newMatch.participantB?.id && om.participantB?.id === newMatch.participantA?.id)
        );

        if (oldMatch && oldMatch.winnerId) {
          newMatch.winnerId = oldMatch.winnerId;
          // Advance winner to next match
          if (newMatch.nextMatchId) {
            const nextRound = newRounds[rIdx + 1];
            const nextMatch = nextRound?.matches.find(nm => nm.id === newMatch.nextMatchId);
            if (nextMatch) {
              const winner = newMatch.winnerId === newMatch.participantA?.id ? newMatch.participantA : newMatch.participantB;
              if (newMatch.nextMatchSlot === 'A') nextMatch.participantA = winner;
              else nextMatch.participantB = winner;
            }
          }
        }
      });
    });
  };

  recoverWinners(state.rounds, rounds);

  return rounds;
};
