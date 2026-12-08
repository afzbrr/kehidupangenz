import React from 'react';
import { CAST_NEIGHBORS, CONTACT_META } from '../data';
import type { CastCharacterId, ContactId, GameState, Gender } from '../types';

interface AvatarProps {
  state: GameState;
  contactId: ContactId | 'player';
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'w-9 h-9 text-lg',
  md: 'w-11 h-11 text-xl',
  lg: 'w-14 h-14 text-2xl',
};

export const CastAvatar: React.FC<{
  charId?: CastCharacterId;
  gender: Gender;
  emoji?: string;
  size?: 'sm' | 'md' | 'lg';
  blurred?: boolean;
}> = ({ charId, gender, emoji, size = 'md', blurred = false }) => {
  const cls = SIZE_CLASSES[size];
  const meta = charId ? CAST_NEIGHBORS[charId] : null;
  const resolvedEmoji = emoji ?? meta?.emoji ?? (gender === 'cewek' ? '👧' : '👦');
  const bg =
    gender === 'cewek'
      ? 'bg-pink-100 border-pink-200 text-pink-700'
      : 'bg-sky-100 border-sky-200 text-sky-700';

  return (
    <div
      className={`${cls} rounded-full ${bg} border flex items-center justify-center shrink-0 select-none ${
        blurred ? 'blur-[2px] opacity-85' : ''
      }`}
    >
      <span className="leading-none">{resolvedEmoji}</span>
    </div>
  );
};

export const Avatar: React.FC<AvatarProps> = ({ state, contactId, size = 'md' }) => {
  const cls = SIZE_CLASSES[size];

  if (contactId === 'player') {
    const isFemale = state.gender === 'cewek';
    return (
      <div
        className={`${cls} rounded-full ${
          isFemale
            ? 'bg-pink-100 border-pink-300 text-pink-700'
            : 'bg-sky-100 border-sky-300 text-sky-700'
        } border flex items-center justify-center shrink-0 select-none`}
        aria-label={state.playerName || 'Player'}
      >
        <span className="leading-none">{isFemale ? '👧' : '👦'}</span>
      </div>
    );
  }

  if (contactId === 'ibu_kos') {
    return (
      <div
        className={`${cls} rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0 select-none`}
        aria-label={CONTACT_META.ibu_kos.name}
      >
        <span className="leading-none">👵</span>
      </div>
    );
  }

  if (contactId === 'bos') {
    return (
      <div
        className={`${cls} rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center shrink-0 select-none`}
        aria-label={CONTACT_META.bos.name}
      >
        <span className="leading-none">🧑‍💼</span>
      </div>
    );
  }

  const neighbor = state.neighbors[contactId];
  if (!neighbor || neighbor.movedOut) {
    return (
      <div
        className={`${cls} rounded-full bg-slate-200 text-slate-500 flex items-center justify-center shrink-0 border border-slate-300`}
        aria-label="Kamar kosong"
      >
        <span className="leading-none text-base">🚪</span>
      </div>
    );
  }

  if (contactId === 'sebelah') {
    return <CastAvatar charId="adit" gender="cowok" emoji="👦" size={size} />;
  }

  if (contactId === 'depan') {
    return <CastAvatar charId="dito" gender="cowok" emoji="👦" size={size} />;
  }

  // Warung or other neighbor: strictly match neighbor.gender
  const warungEmoji = neighbor.gender === 'cewek' ? '👩' : '🧑';
  const warungBg =
    neighbor.gender === 'cewek'
      ? 'bg-pink-100 border-pink-200'
      : 'bg-emerald-100 border-emerald-200';

  return (
    <div
      className={`${cls} rounded-full ${warungBg} border flex items-center justify-center shrink-0 select-none`}
      aria-label={neighbor.nameUnlocked ? neighbor.secretName : CONTACT_META[contactId].name}
    >
      <span className="leading-none">{neighbor.nameUnlocked ? warungEmoji : neighbor.roleEmoji}</span>
    </div>
  );
};
