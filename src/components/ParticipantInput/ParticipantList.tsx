import React from 'react';
import type { Participant } from '../../types/tournament';
import { Trash2, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ParticipantListProps {
  participants: Participant[];
  onRemove: (id: string) => void;
  disabled?: boolean;
}

export const ParticipantList: React.FC<ParticipantListProps> = ({ participants, onRemove, disabled }) => {
  return (
    <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
      <AnimatePresence initial={false}>
        {participants.map((participant) => (
          <motion.div
            key={participant.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex items-center justify-between p-3 v-panel group hover:border-valorant-red/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-valorant-red/10 flex items-center justify-center border border-valorant-red/30">
                <User size={16} className="text-valorant-red" />
              </div>
              <span className="font-bold text-valorant-light uppercase tracking-tight">
                {participant.name}
              </span>
            </div>
            {!disabled && (
              <button
                onClick={() => onRemove(participant.id)}
                className="p-2 text-valorant-light/50 hover:text-valorant-red transition-colors"
              >
                <Trash2 size={18} />
              </button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
      {participants.length === 0 && (
        <div className="text-center py-8 text-valorant-light/30 italic">
          No teams added yet.
        </div>
      )}
    </div>
  );
};
