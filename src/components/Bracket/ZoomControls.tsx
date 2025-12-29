import React from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';

interface ZoomControlsProps {
  zoom: number;
  onZoomChange: (value: number) => void;
}

export const ZoomControls: React.FC<ZoomControlsProps> = ({ zoom, onZoomChange }) => {
  return (
    <div className="flex items-center gap-2 bg-[#1c2d36]/40 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/5 shadow-xl">
      <button 
        onClick={() => onZoomChange(Math.max(50, zoom - 10))}
        className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-all active:scale-90 text-white/40 hover:text-valorant-red"
        title="Zoom Out"
      >
        <ZoomOut size={16} />
      </button>

      <div className="flex flex-col items-center gap-0.5 px-4 min-w-[140px]">
        <input
          type="range"
          min="50"
          max="150"
          step="1"
          value={zoom}
          onChange={(e) => onZoomChange(parseInt(e.target.value))}
          className="w-full"
        />
        <div className="flex justify-between w-full mt-1">
          <span className="text-[10px] font-black uppercase tracking-widest text-white/30">Min</span>
          <span className="text-[11px] font-black tracking-tight text-white/80">{zoom}%</span>
          <span className="text-[10px] font-black uppercase tracking-widest text-white/30">Max</span>
        </div>
      </div>

      <button 
        onClick={() => onZoomChange(Math.min(150, zoom + 10))}
        className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-all active:scale-90 text-white/40 hover:text-valorant-red"
        title="Zoom In"
      >
        <ZoomIn size={16} />
      </button>
    </div>
  );
};
