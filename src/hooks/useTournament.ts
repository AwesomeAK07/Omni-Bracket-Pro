import { useState, useEffect } from 'react';
import type { Participant, TournamentState } from '../types/tournament';
import { generateBracket } from '../utils/bracketUtils';
import { applyLiveCorrection } from '../utils/liveCorrection';

const STORAGE_KEY = 'valorant_tournaments_library';

const createInitialState = (): TournamentState => ({
  id: crypto.randomUUID(),
  name: 'New Tournament',
  participants: [],
  rounds: [],
  isLocked: false,
  status: 'setup',
  createdAt: new Date().toISOString(),
  settings: {
    type: 'seed',
    format: 'single'
  }
});

export const useTournament = () => {
  const [tournaments, setTournaments] = useState<TournamentState[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
        // Migrate old single-tournament data if exists
        const oldData = localStorage.getItem('valorant_tournament_state');
        if (oldData) {
          const parsedOld = JSON.parse(oldData);
          return [{ ...createInitialState(), ...parsedOld }];
        }
      } catch (e) {
        console.error('Failed to load tournaments', e);
      }
    }
    return [];
  });

  const [currentId, setCurrentId] = useState<string | null>(null);

  const state = tournaments.find(t => t.id === currentId) || createInitialState();

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tournaments));
  }, [tournaments]);

  const updateCurrentTournament = (updater: (prev: TournamentState) => TournamentState) => {
    setTournaments(prev => prev.map(t => t.id === currentId ? updater(t) : t));
  };

  const createTournament = () => {
    const newT = createInitialState();
    setTournaments(prev => [newT, ...prev]);
    setCurrentId(newT.id);
  };

  const deleteTournament = (id: string) => {
    setTournaments(prev => prev.filter(t => t.id !== id));
    if (currentId === id) setCurrentId(null);
  };

  const loadTournament = (id: string) => {
    setCurrentId(id);
  };

  const updateSettings = (settings: Partial<TournamentState['settings']>) => {
    updateCurrentTournament(prev => ({
      ...prev,
      settings: { ...prev.settings, ...settings }
    }));
  };

  const addParticipant = (name: string) => {
    if (state.isLocked) return;
    const newParticipant: Participant = {
      id: crypto.randomUUID(),
      name: name.trim(),
    };
    updateCurrentTournament(prev => ({
      ...prev,
      participants: [...prev.participants, newParticipant],
    }));
  };

  const removeParticipant = (id: string) => {
    if (state.isLocked) return;
    updateCurrentTournament(prev => ({
      ...prev,
      participants: prev.participants.filter(p => p.id !== id),
    }));
  };

  const setParticipants = (participants: Participant[]) => {
    if (state.isLocked) return;
    updateCurrentTournament(prev => ({ ...prev, participants }));
  };

  const startTournament = () => {
    if (state.participants.length < 2) return;
    const rounds = generateBracket(state.participants, state.settings);
    updateCurrentTournament(prev => ({
      ...prev,
      rounds,
      status: 'active',
      isLocked: false,
    }));
  };

  const resetTournament = () => {
    updateCurrentTournament(prev => ({
      ...prev,
      ...createInitialState(),
      id: prev.id, // Preserve ID
      createdAt: prev.createdAt, // Preserve original creation date
    }));
  };

  const advanceTeam = (roundIndex: number, matchIndex: number, winnerId: string | null) => {
    if (state.status === 'setup') return;
    
    updateCurrentTournament(prev => {
      const newRounds = [...prev.rounds];
      
      const clearWinnerRecursively = (rIdx: number, mIdx: number) => {
        const match = newRounds[rIdx].matches[mIdx];
        const oldWinnerId = match.winnerId;
        match.winnerId = null;
        
        if (match.nextMatchId) {
          const nextRIdx = rIdx + 1;
          const nextMatch = newRounds[nextRIdx]?.matches.find(m => m.id === match.nextMatchId);
          if (nextMatch) {
            const slot = match.nextMatchSlot || (match.matchIndex % 2 === 0 ? 'A' : 'B');
            if (slot === 'A') {
              nextMatch.participantA = null;
            } else {
              nextMatch.participantB = null;
            }
            
            if (nextMatch.winnerId === oldWinnerId && oldWinnerId !== null) {
              const nextMIdx = newRounds[nextRIdx].matches.findIndex(m => m.id === nextMatch.id);
              clearWinnerRecursively(nextRIdx, nextMIdx);
            }
          }
        }
      };

      const currentMatch = newRounds[roundIndex].matches[matchIndex];
      
      if (winnerId === null) {
        clearWinnerRecursively(roundIndex, matchIndex);
      } else {
        // If changing winner, clear old winner's path first
        if (currentMatch.winnerId && currentMatch.winnerId !== winnerId) {
          const oldWinnerId = currentMatch.winnerId;
          const nextRIdx = roundIndex + 1;
          const nextMatch = newRounds[nextRIdx]?.matches.find(m => m.id === currentMatch.nextMatchId);
          
          if (nextMatch && nextMatch.winnerId === oldWinnerId) {
            const nextMIdx = newRounds[nextRIdx].matches.findIndex(m => m.id === nextMatch.id);
            clearWinnerRecursively(nextRIdx, nextMIdx);
          }
        }

        currentMatch.winnerId = winnerId;
        const winner = winnerId === currentMatch.participantA?.id ? currentMatch.participantA : currentMatch.participantB;

        if (currentMatch.nextMatchId) {
          const nextRoundIndex = roundIndex + 1;
          const nextMatch = newRounds[nextRoundIndex]?.matches.find(m => m.id === currentMatch.nextMatchId);
          
          if (nextMatch) {
            const slot = currentMatch.nextMatchSlot || (matchIndex % 2 === 0 ? 'A' : 'B');
            if (slot === 'A') {
              nextMatch.participantA = winner;
            } else {
              nextMatch.participantB = winner;
            }
          }
        }
      }

      // Re-determine if the tournament is completed
      const lastRound = newRounds[newRounds.length - 1];
      const isCompleted = lastRound.matches.every(m => m.winnerId !== null);
      
      return { 
        ...prev, 
        rounds: newRounds,
        status: isCompleted ? 'completed' : 'active'
      };
    });
  };
  
  const updateMatchNotes = (roundIndex: number, matchIndex: number, slot: 'A' | 'B', notes: string) => {
    updateCurrentTournament(prev => {
      const newRounds = [...prev.rounds];
      const match = newRounds[roundIndex].matches[matchIndex];
      if (slot === 'A') {
        match.notesA = notes;
      } else {
        match.notesB = notes;
      }
      return { ...prev, rounds: newRounds };
    });
  };

  const toggleLock = () => {
    updateCurrentTournament(prev => ({ ...prev, isLocked: !prev.isLocked }));
  };

  const updateName = (name: string) => {
    updateCurrentTournament(prev => ({ ...prev, name }));
  };

  const importTournament = (newState: TournamentState) => {
    setTournaments(prev => [newState, ...prev]);
    setCurrentId(newState.id);
  };

  const applyBracketFix = () => {
    updateCurrentTournament(prev => ({
      ...prev,
      rounds: applyLiveCorrection(prev),
      status: 'active'
    }));
  };

  return {
    state,
    tournaments,
    currentId,
    createTournament,
    deleteTournament,
    loadTournament,
    addParticipant,
    removeParticipant,
    setParticipants,
    startTournament,
    resetTournament,
    updateSettings,
    updateName,
    advanceTeam,
    updateMatchNotes,
    toggleLock,
    importTournament,
    applyBracketFix,
    closeTournament: () => setCurrentId(null),
  };
};
