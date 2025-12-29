import React, { useState } from 'react';
import { ClipboardList } from 'lucide-react';

interface BulkAddProps {
  onAddBulk: (names: string[]) => void;
  disabled?: boolean;
}

export const BulkAdd: React.FC<BulkAddProps> = ({ onAddBulk, disabled }) => {
  const [value, setValue] = useState('');

  const handleProcess = () => {
    const names = value
      .split('\n')
      .map(name => name.trim())
      .filter(name => name !== '');
    
    if (names.length > 0) {
      onAddBulk(names);
      setValue('');
    }
  };

  return (
    <div className="space-y-4">
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Paste team names (one per line)..."
        disabled={disabled}
        className="w-full h-32 bg-valorant-surface border border-valorant-light/20 p-4 text-valorant-light placeholder:text-valorant-light/30 focus:outline-none focus:border-valorant-red disabled:opacity-50 transition-colors resize-none"
      />
      <button
        onClick={handleProcess}
        disabled={disabled || !value.trim()}
        className="v-button flex items-center gap-2 w-full justify-center"
      >
        <ClipboardList size={18} />
        Bulk Add Teams
      </button>
    </div>
  );
};
