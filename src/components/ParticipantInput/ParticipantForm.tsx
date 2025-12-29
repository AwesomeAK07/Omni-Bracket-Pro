import React, { useState } from 'react';
import { Plus } from 'lucide-react';

interface ParticipantFormProps {
  onAdd: (name: string) => void;
  disabled?: boolean;
}

export const ParticipantForm: React.FC<ParticipantFormProps> = ({ onAdd, disabled }) => {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAdd(name.trim());
      setName('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter team name..."
        disabled={disabled}
        className="flex-1 bg-valorant-surface border border-valorant-light/20 px-4 py-2 text-valorant-light placeholder:text-valorant-light/30 focus:outline-none focus:border-valorant-red disabled:opacity-50 transition-colors"
      />
      <button
        type="submit"
        disabled={disabled || !name.trim()}
        className="v-button flex items-center gap-2"
      >
        <Plus size={18} />
        Add
      </button>
    </form>
  );
};
