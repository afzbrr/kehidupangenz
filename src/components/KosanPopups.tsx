import React, { useEffect, useState } from 'react';
import { CAST_NEIGHBORS } from '../data';
import { formatRupiah } from '../engine';
import type {
  AditRandomChoice,
  AditRandomStory,
  GameState,
  KosanChallengeDef,
  SecretAdmirerChapter,
  SecretAdmirerChoice,
  StoryChapter,
  StoryChoice,
} from '../types';
import { Avatar, CastAvatar } from './Avatar';

interface StoryPopupModalProps {
  state: GameState;
  chapter: StoryChapter;
  onChoose: (choice: StoryChoice) => void;
}

export const StoryPopupModal: React.FC<StoryPopupModalProps> = ({
  state,
  chapter,
  onChoose,
}) => {
  const fullText = chapter.getText(state);
  const choices = chapter.getChoices(state);

  const [typedLen, setTypedLen] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<StoryChoice | null>(null);

  useEffect(() => {
    setTypedLen(0);
    setSelectedChoice(null);
  }, [chapter.id]);

  useEffect(() => {
    if (selectedChoice) return;
    if (typedLen >= fullText.length) return;
    const t = setTimeout(() => {
      setTypedLen((len) => Math.min(fullText.length, len + 2));
    }, 28);
    return () => clearTimeout(t);
  }, [typedLen, fullText, selectedChoice]);

  const isTypingDone = typedLen >= fullText.length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[3px] flex items-center justify-center p-4">
      <div className="w-full max-w-[380px] glass-popup-3d p-5 space-y-4 pop-3d">
        <div className="flex items-center gap-3">
          {chapter.speakerId === 'kucing' ? (
            <div className="w-12 h-12 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center text-2xl shrink-0">
              🐈
            </div>
          ) : (
            <Avatar state={state} contactId={chapter.speakerId} size="md" />
          )}
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-pink-600">
              Cerita Hari {state.day}
            </p>
            <h3 className="text-sm font-extrabold text-[#111827] truncate">
              {chapter.speakerName}
            </h3>
          </div>
        </div>

        <div
          onClick={() => {
            if (!isTypingDone) setTypedLen(fullText.length);
          }}
          className="bg-white/90 border border-slate-200 rounded-2xl p-4 min-h-[104px] cursor-pointer"
        >
          {selectedChoice ? (
            <p className="text-[13px] text-[#111827] leading-relaxed font-medium bubble-in">
              {selectedChoice.outcomeReply}
            </p>
          ) : (
            <p className="text-[13px] text-[#111827] leading-relaxed font-medium">
              {fullText.slice(0, typedLen)}
              {!isTypingDone && (
                <span className="inline-block w-1.5 h-3.5 bg-lime-500 ml-0.5 align-middle" />
              )}
            </p>
          )}
          {!isTypingDone && !selectedChoice && (
            <p className="text-[10px] text-slate-400 mt-2">
              Ketuk teks untuk mempercepat...
            </p>
          )}
        </div>

        {selectedChoice ? (
          <button
            type="button"
            onClick={() => onChoose(selectedChoice)}
            className="w-full h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
          >
            Lanjutkan
          </button>
        ) : (
          <div
            className={`space-y-2 transition-opacity duration-150 ${
              isTypingDone ? 'opacity-100' : 'opacity-45 pointer-events-none'
            }`}
          >
            {choices.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedChoice(ch)}
                className="w-full text-left bg-white hover:bg-lime-50 border border-slate-200 hover:border-lime-400 rounded-2xl px-3.5 py-2.5 flex items-start gap-2.5 transition cursor-pointer"
              >
                <span className="w-6 h-6 rounded-lg bg-lime-100 text-[#365314] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                  {ch.id}
                </span>
                <span className="text-xs font-bold text-[#111827] leading-snug">
                  {ch.text}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface AditRandomPopupProps {
  state: GameState;
  story: AditRandomStory;
  errorMsg: string | null;
  onSelectChoice: (choice: AditRandomChoice) => boolean;
  onAutoDismiss: () => void;
  onCloseAfterReward: () => void;
}

export const AditRandomPopup: React.FC<AditRandomPopupProps> = ({
  story,
  errorMsg,
  onSelectChoice,
  onAutoDismiss,
  onCloseAfterReward,
}) => {
  const [typedLen, setTypedLen] = useState(0);
  const [secsLeft, setSecsLeft] = useState(30);
  const [resolvedChoice, setResolvedChoice] = useState<AditRandomChoice | null>(null);

  useEffect(() => {
    setTypedLen(0);
    setSecsLeft(30);
    setResolvedChoice(null);
  }, [story.id]);

  useEffect(() => {
    if (resolvedChoice) return;
    if (typedLen >= story.text.length) return;
    const t = setTimeout(() => {
      setTypedLen((len) => Math.min(story.text.length, len + 2));
    }, 28);
    return () => clearTimeout(t);
  }, [typedLen, story.text, resolvedChoice]);

  useEffect(() => {
    if (resolvedChoice) return;
    if (secsLeft <= 0) {
      onAutoDismiss();
      return;
    }
    const t = setTimeout(() => setSecsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secsLeft, resolvedChoice, onAutoDismiss]);

  const isTypingDone = typedLen >= story.text.length;
  const labelTint = story.characterGender === 'cewek' ? 'text-pink-600' : 'text-sky-600';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[3px] flex items-center justify-center p-4">
      <div className="w-full max-w-[380px] glass-popup-3d p-5 space-y-4 pop-3d">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <CastAvatar
              charId={story.characterId}
              gender={story.characterGender}
              emoji={story.characterEmoji}
              size="md"
            />
            <div className="min-w-0">
              <p className={`text-[11px] font-extrabold uppercase tracking-wider ${labelTint}`}>
                Kejadian Kosan · {story.characterRoom}
              </p>
              <h3 className="text-sm font-extrabold text-[#111827] truncate">
                {story.characterName} · {story.title}
              </h3>
            </div>
          </div>

          {!resolvedChoice && (
            <button
              type="button"
              onClick={onAutoDismiss}
              title="Tutup otomatis jika tidak dijawab"
              className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-[11px] font-extrabold text-slate-600 tabular-nums shrink-0 cursor-pointer"
            >
              {secsLeft}d
            </button>
          )}
        </div>

        <div
          onClick={() => {
            if (!isTypingDone) setTypedLen(story.text.length);
          }}
          className="bg-white/90 border border-slate-200 rounded-2xl p-4 min-h-[96px] cursor-pointer space-y-2.5"
        >
          {resolvedChoice ? (
            <div className="space-y-2.5 bubble-in">
              <p className="text-[13px] text-[#111827] leading-relaxed font-medium">
                {resolvedChoice.outcomeReply}
              </p>
              <div className="bg-lime-50 border border-lime-200 rounded-xl px-3 py-2">
                <p className="text-[11px] font-extrabold text-[#365314]">
                  Kamu dapat: {resolvedChoice.rewardLabel}
                </p>
              </div>
            </div>
          ) : (
            <>
              <p className="text-[13px] text-[#111827] leading-relaxed font-medium">
                {story.text.slice(0, typedLen)}
                {!isTypingDone && (
                  <span className="inline-block w-1.5 h-3.5 bg-lime-500 ml-0.5 align-middle" />
                )}
              </p>
              {!isTypingDone && (
                <p className="text-[10px] text-slate-400">
                  Ketuk teks untuk mempercepat...
                </p>
              )}
            </>
          )}
        </div>

        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-xs font-bold text-rose-700 bubble-in">
            {errorMsg}
          </div>
        )}

        {resolvedChoice ? (
          <button
            type="button"
            onClick={onCloseAfterReward}
            className="w-full h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
          >
            Oke, Mantap!
          </button>
        ) : (
          <div
            className={`space-y-2 transition-opacity duration-150 ${
              isTypingDone ? 'opacity-100' : 'opacity-50 pointer-events-none'
            }`}
          >
            {story.choices.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  const ok = onSelectChoice(ch);
                  if (ok) {
                    setResolvedChoice(ch);
                  }
                }}
                className="w-full text-left bg-white hover:bg-lime-50 border border-slate-200 hover:border-lime-400 rounded-2xl px-3.5 py-2.5 flex items-start gap-2.5 transition cursor-pointer"
              >
                <span className="w-6 h-6 rounded-lg bg-sky-100 text-sky-800 text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                  {ch.id}
                </span>
                <span className="text-xs font-bold text-[#111827] leading-snug">
                  {ch.text}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface SecretAdmirerPopupProps {
  state: GameState;
  chapter: SecretAdmirerChapter;
  onCompleteChoice: (choice: SecretAdmirerChoice) => void;
}

export const SecretAdmirerPopup: React.FC<SecretAdmirerPopupProps> = ({
  state,
  chapter,
  onCompleteChoice,
}) => {
  const admirerCharId = state.gender === 'cewek' ? 'saka' : 'naya';
  const admirerMeta = CAST_NEIGHBORS[admirerCharId];
  const fullText = chapter.getText(admirerMeta.name, admirerMeta.gender);
  const choices = chapter.getChoices(admirerMeta.name);
  const isRevealedStage = chapter.stage >= 5;

  const [typedLen, setTypedLen] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<SecretAdmirerChoice | null>(null);

  useEffect(() => {
    setTypedLen(0);
    setSelectedChoice(null);
  }, [chapter.stage]);

  useEffect(() => {
    if (selectedChoice) return;
    if (typedLen >= fullText.length) return;
    const t = setTimeout(() => {
      setTypedLen((len) => Math.min(fullText.length, len + 2));
    }, 28);
    return () => clearTimeout(t);
  }, [typedLen, fullText, selectedChoice]);

  const isTypingDone = typedLen >= fullText.length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[3px] flex items-center justify-center p-4">
      <div className="w-full max-w-[380px] glass-popup-3d border-pink-200 p-5 space-y-4 pop-3d">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            {isRevealedStage ? (
              <CastAvatar
                charId={admirerMeta.id}
                gender={admirerMeta.gender}
                emoji={admirerMeta.emoji}
                size="md"
              />
            ) : (
              <div
                className={`w-11 h-11 rounded-full ${
                  admirerMeta.gender === 'cewek'
                    ? 'bg-pink-100 border-pink-200 text-pink-600'
                    : 'bg-sky-100 border-sky-200 text-sky-600'
                } border flex items-center justify-center shrink-0 relative`}
              >
                <span className="text-xl blur-[2px] select-none">
                  {admirerMeta.emoji}
                </span>
                <span className="absolute -bottom-0.5 -right-0.5 px-1 rounded-md bg-slate-800 text-white text-[9px] font-extrabold">
                  ???
                </span>
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-pink-600">
                Pengagum Rahasia · Tahap {chapter.stage}/5
              </p>
              <h3 className="text-sm font-extrabold text-[#111827] truncate">
                {isRevealedStage
                  ? `${admirerMeta.name} (${admirerMeta.room}) · ${chapter.title}`
                  : `Pengirim Misterius · ${chapter.title}`}
              </h3>
            </div>
          </div>
        </div>

        {/* Highlight gift / clue box */}
        <div className="bg-pink-50 border border-pink-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold text-pink-700">
            Kamu dapat: {chapter.giftBanner}
          </span>
        </div>

        {/* Stage 3 Blurred Polaroid preview */}
        {chapter.isPolaroidBlur && (
          <div className="bg-white border border-slate-200 rounded-2xl p-3 flex items-center gap-3">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-pink-200 via-rose-100 to-sky-200 flex flex-col items-center justify-center shrink-0 border border-white">
              <span className="text-2xl blur-[2.5px] select-none">
                {admirerMeta.emoji}
              </span>
              <span className="text-[8px] font-extrabold text-slate-500 mt-0.5">
                BLUR
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#111827]">
                📷 Foto Polaroid Blur
              </p>
              <p className="text-[11px] text-slate-600 leading-snug">
                Terlihat siluet seseorang di teras Kos Mawar dengan catatan kecil di belakang foto.
              </p>
            </div>
          </div>
        )}

        <div
          onClick={() => {
            if (!isTypingDone) setTypedLen(fullText.length);
          }}
          className="bg-white/90 border border-slate-200 rounded-2xl p-4 min-h-[100px] cursor-pointer space-y-2.5"
        >
          {selectedChoice ? (
            <div className="space-y-2 bubble-in">
              <p className="text-[13px] text-[#111827] leading-relaxed font-medium">
                {selectedChoice.outcomeReply}
              </p>
              <div className="bg-lime-50 border border-lime-200 rounded-xl px-3 py-2">
                <p className="text-[11px] font-extrabold text-[#365314]">
                  Hasil: {selectedChoice.rewardLabel}
                </p>
              </div>
            </div>
          ) : (
            <>
              <p className="text-[13px] text-[#111827] leading-relaxed font-medium">
                {fullText.slice(0, typedLen)}
                {!isTypingDone && (
                  <span className="inline-block w-1.5 h-3.5 bg-pink-500 ml-0.5 align-middle" />
                )}
              </p>
              {!isTypingDone && (
                <p className="text-[10px] text-slate-400">
                  Ketuk teks untuk mempercepat...
                </p>
              )}
            </>
          )}
        </div>

        {selectedChoice ? (
          <button
            type="button"
            onClick={() => onCompleteChoice(selectedChoice)}
            className="w-full h-11 btn-3d-pink text-xs font-extrabold cursor-pointer"
          >
            {isRevealedStage ? 'Simpan Status Baru & Lanjut' : 'Simpan & Lanjut'}
          </button>
        ) : (
          <div
            className={`space-y-2 transition-opacity duration-150 ${
              isTypingDone ? 'opacity-100' : 'opacity-50 pointer-events-none'
            }`}
          >
            {choices.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedChoice(ch)}
                className="w-full text-left bg-white hover:bg-pink-50 border border-slate-200 hover:border-pink-300 rounded-2xl px-3.5 py-2.5 flex items-start gap-2.5 transition cursor-pointer"
              >
                <span className="w-6 h-6 rounded-lg bg-pink-100 text-pink-700 text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                  {ch.id}
                </span>
                <span className="text-xs font-bold text-[#111827] leading-snug">
                  {ch.text}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface ChallengeOfferPopupProps {
  def: KosanChallengeDef;
  progress: number;
  alreadyAccepted?: boolean;
  onAccept: () => void;
  onLater: () => void;
}

export const ChallengeOfferPopup: React.FC<ChallengeOfferPopupProps> = ({
  def,
  progress,
  alreadyAccepted = false,
  onAccept,
  onLater,
}) => {
  const pct = Math.min(100, Math.round((progress / def.target) * 100));
  const progressLabel =
    def.unitLabel === 'Rp'
      ? `${formatRupiah(progress)} / ${formatRupiah(def.target)}`
      : `${progress} / ${def.target} ${def.unitLabel}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[3px] flex items-center justify-center p-4">
      <div className="w-full max-w-[360px] glass-popup-3d p-5 space-y-4 pop-3d text-center">
        <div className="w-14 h-14 rounded-2xl bg-lime-100 mx-auto flex items-center justify-center text-3xl">
          {def.icon}
        </div>
        <div className="space-y-1">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#4D7C0F]">
            {alreadyAccepted ? 'TANTANGAN AKTIF' : 'TANTANGAN BARU!'}
          </p>
          <h3 className="text-base font-extrabold text-[#111827]">{def.title}</h3>
          <p className="text-xs text-[#374151] leading-relaxed">{def.description}</p>
        </div>

        <div className="bg-white/90 border border-slate-200 rounded-2xl p-3 space-y-1.5 text-left">
          <div className="flex justify-between text-[11px] font-bold text-[#111827]">
            <span>Target</span>
            <span className="tabular-nums">{progressLabel}</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-lime-400 to-green-500 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-[10px] font-semibold text-emerald-700 pt-0.5">
            Hadiah: {def.rewardSummary}
          </p>
        </div>

        {alreadyAccepted ? (
          <button
            type="button"
            onClick={onLater}
            className="w-full h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
          >
            Tutup &amp; Lanjut Main
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onLater}
              className="h-11 btn-3d-gray text-xs font-bold cursor-pointer"
            >
              Nanti Aja
            </button>
            <button
              type="button"
              onClick={onAccept}
              className="h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
            >
              Terima Tantangan
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface ChallengeCompletePopupProps {
  def: KosanChallengeDef;
  onClaim: () => void;
}

const CONFETTI_PIECES = [
  { left: '8%', color: '#84CC16', delay: '0s' },
  { left: '22%', color: '#EC4899', delay: '0.2s' },
  { left: '38%', color: '#F59E0B', delay: '0.1s' },
  { left: '56%', color: '#38BDF8', delay: '0.3s' },
  { left: '74%', color: '#EC4899', delay: '0.15s' },
  { left: '90%', color: '#10B981', delay: '0.25s' },
];

export const ChallengeCompletePopup: React.FC<ChallengeCompletePopupProps> = ({
  def,
  onClaim,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[3px] flex items-center justify-center p-4">
      <div className="relative w-full max-w-[360px] glass-popup-3d border-lime-300 p-5 space-y-4 pop-3d text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden">
          {CONFETTI_PIECES.map((c, idx) => (
            <span
              key={idx}
              className="absolute top-0 w-2.5 h-2.5 rounded-xs anim-confetti"
              style={{
                left: c.left,
                backgroundColor: c.color,
                animationDelay: c.delay,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 space-y-3">
          <div className="text-5xl pt-1">
            <span>🎉</span>
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-[#111827] tracking-tight">
              TANTANGAN SELESAI!
            </h3>
            <p className="text-xs font-bold text-[#4D7C0F]">{def.title} - Berhasil!</p>
          </div>

          <div className="bg-lime-50 border border-lime-200 rounded-2xl p-3.5 space-y-1">
            <p className="text-[11px] font-bold uppercase text-[#365314]">Hadiah Kamu</p>
            <p className="text-xs font-extrabold text-[#111827]">
              Dapat: {def.rewardSummary}
            </p>
          </div>

          <button
            type="button"
            onClick={onClaim}
            className="w-full h-12 btn-3d-green text-sm font-extrabold cursor-pointer"
          >
            Ambil Hadiah
          </button>
        </div>
      </div>
    </div>
  );
};
