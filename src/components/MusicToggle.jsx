import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export default function MusicToggle({ isPlaying, onToggle }) {
  return (
    <button
      type="button"
      className={`music-toggle ${isPlaying ? 'music-toggle--playing' : ''}`}
      onClick={onToggle}
      aria-label={isPlaying ? 'Pause romantic music' : 'Play romantic music'}
      title={isPlaying ? 'Pause music' : 'Play music'}
    >
      {isPlaying ? <Volume2 size={15} /> : <VolumeX size={15} />}
      <span className={`eq-bars ${isPlaying ? 'eq-bars--active' : ''}`} aria-hidden="true">
        <span className="eq-bar" />
        <span className="eq-bar" />
        <span className="eq-bar" />
      </span>
      <span>{isPlaying ? 'Music' : 'Play'}</span>
    </button>
  );
}
