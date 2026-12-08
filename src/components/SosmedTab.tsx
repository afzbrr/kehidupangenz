import React, { useRef, useState } from 'react';
import { Heart, MessageCircle, Users } from 'lucide-react';
import { CAST_NEIGHBORS } from '../data';
import { getContactDisplayName } from '../engine';
import type { CastCharacterId, ContactId, GameState } from '../types';
import { Avatar, CastAvatar } from './Avatar';

interface SosmedTabProps {
  state: GameState;
  onToggleLike: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
}

const STORY_CONTACTS: ContactId[] = ['sebelah', 'warung', 'depan', 'ibu_kos'];
const CAST_LIST = Object.values(CAST_NEIGHBORS);

function findCastInLabel(label: string): (typeof CAST_LIST)[number] | undefined {
  const lower = label.toLowerCase();
  return CAST_LIST.find((c) => lower.includes(c.name.toLowerCase()));
}

function PostPhoto3D({ tag }: { tag: string }) {
  const palette = tag.includes('Warung')
    ? { bg: 'from-amber-100 to-orange-200', icon: '🥟☕', caption: 'Warung Depan · 24 Jam' }
    : tag.includes('AnakKos') || tag.includes('MalamKos')
      ? { bg: 'from-slate-800 to-indigo-900 text-white', icon: '🍜🎸', caption: 'Vibes Kamar Kos Malam Ini' }
      : tag.includes('Freelance')
        ? { bg: 'from-sky-100 to-indigo-100', icon: '💻🎨', caption: 'Deadline Tengah Malem' }
        : tag.includes('Ojol') || tag.includes('Cuaca')
          ? { bg: 'from-lime-100 to-emerald-200', icon: '🛵🌧️', caption: 'Cerita Jalanan Kota' }
          : tag.includes('KosMawarVibes')
            ? { bg: 'from-pink-100 to-amber-100', icon: '📸✨', caption: 'Momen Seru di Kos Mawar' }
            : { bg: 'from-pink-50 to-amber-100', icon: '🪴💡', caption: 'Sudut Kos Mawar' };

  return (
    <div
      className={`w-full h-36 rounded-2xl bg-gradient-to-br ${palette.bg} shadow-[0_8px_20px_rgba(15,23,42,0.1)] flex flex-col items-center justify-center gap-1.5 select-none`}
    >
      <span className="text-3xl drop-shadow-sm">{palette.icon}</span>
      <span className="text-[11px] font-bold opacity-80">{palette.caption}</span>
    </div>
  );
}

export const SosmedTab: React.FC<SosmedTabProps> = ({
  state,
  onToggleLike,
  onAddComment,
}) => {
  const [openCommentId, setOpenCommentId] = useState<string | null>(null);
  const [draftComment, setDraftComment] = useState('');
  const [activeStory, setActiveStory] = useState<string | null>(null);
  const commentInputRef = useRef<HTMLInputElement | null>(null);

  const STORY_TEXTS: Record<ContactId, string> = {
    sebelah: 'Lagi ngaduk mie rebus sambil denger lagu akustik jam segini.',
    warung: 'Gorengan batch kedua baru mateng, mampir guys!',
    depan: 'Semangat ngejar deadline & orderan hari ini!',
    ibu_kos: 'Kucing oren lagi berjemur di teras Kos Mawar.',
    bos: 'Ada beberapa slot project desain terbuka minggu ini.',
  };

  return (
    <div className="p-4 space-y-4 page-enter-3d">
      {/* Follower Summary Pill */}
      <div className="glass-card-3d px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-400 to-rose-500 text-white flex items-center justify-center shadow-sm">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-[#111827]">@{state.playerName}</p>
            <p className="text-[11px] text-slate-500">Akun Sosmed Anak Kos</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-sm font-extrabold text-pink-600 tabular-nums">
            {state.sosmedFollowers || 120}
          </span>
          <span className="block text-[10px] font-bold text-slate-500">Followers</span>
        </div>
      </div>

      {/* 3D Story Strip */}
      <div className="glass-card-3d p-4">
        <p className="text-xs font-extrabold text-[#111827] mb-2.5">
          Story Sekitar Kos
        </p>
        <div className="flex items-center gap-3.5 overflow-x-auto pb-1">
          {STORY_CONTACTS.map((cid) => {
            const label = getContactDisplayName(state, cid).split(' - ')[0];
            return (
              <button
                key={cid}
                type="button"
                onClick={() =>
                  setActiveStory(`${label}: "${STORY_TEXTS[cid]}"`)
                }
                className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <div className="p-0.5 rounded-full bg-gradient-to-tr from-[#84CC16] to-[#EC4899] shadow-[0_4px_10px_rgba(236,72,153,0.25)]">
                  <div className="p-0.5 rounded-full bg-white">
                    <Avatar state={state} contactId={cid} size="md" />
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-slate-600 max-w-[66px] truncate">
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        {activeStory && (
          <div className="mt-3 bg-slate-900 text-white rounded-2xl p-3 text-xs flex items-center justify-between gap-2 shadow-md bubble-in">
            <span>{activeStory}</span>
            <button
              type="button"
              onClick={() => setActiveStory(null)}
              className="text-lime-300 font-bold shrink-0 cursor-pointer"
            >
              Tutup
            </button>
          </div>
        )}
      </div>

      {/* Instagram-style 3D Elevated Feed */}
      <div className="space-y-4">
        {state.feedPosts.map((post, idx) => {
          const authorLabel =
            post.authorId === 'komunitas'
              ? post.fallbackLabel
              : getContactDisplayName(state, post.authorId);
          const matchedCast =
            post.authorId === 'komunitas' ? findCastInLabel(post.fallbackLabel) : undefined;

          return (
            <article
              key={post.id}
              className="glass-card-3d p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  {post.authorId === 'komunitas' ? (
                    matchedCast ? (
                      <CastAvatar
                        charId={matchedCast.id as CastCharacterId}
                        gender={matchedCast.gender}
                        emoji={matchedCast.emoji}
                        size="sm"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-lime-100 text-[#4D7C0F] font-extrabold text-xs flex items-center justify-center shrink-0">
                        ID
                      </div>
                    )
                  ) : (
                    <Avatar state={state} contactId={post.authorId} size="sm" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#111827] truncate">
                      {authorLabel}
                    </p>
                    <p className="text-[10px] text-slate-400">{post.timeAgo}</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-pink-600">
                  {post.tag}
                </span>
              </div>

              {idx < 6 && <PostPhoto3D tag={post.tag} />}

              <p className="text-xs text-[#374151] leading-relaxed">
                {post.content}
              </p>

              <div className="flex items-center gap-4 pt-2 border-t border-slate-100 text-xs text-slate-500">
                <button
                  type="button"
                  onClick={() => onToggleLike(post.id)}
                  className={`inline-flex items-center gap-1.5 font-semibold cursor-pointer ${
                    post.liked ? 'text-pink-600' : 'hover:text-[#111827]'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${post.liked ? 'fill-pink-600' : ''}`}
                  />
                  <span className="tabular-nums">{post.likes}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setOpenCommentId(openCommentId === post.id ? null : post.id)
                  }
                  className="inline-flex items-center gap-1.5 font-semibold hover:text-[#111827] cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span className="tabular-nums">{post.comments.length}</span>
                </button>
              </div>

              {openCommentId === post.id && (
                <div className="pt-2 space-y-2 border-t border-slate-100 bubble-in">
                  {post.comments.map((c, cIdx) => (
                    <div key={cIdx} className="text-[11px] bg-white/80 rounded-xl px-3 py-1.5">
                      <span className="font-bold text-[#111827]">{c.author}: </span>
                      <span className="text-slate-600">{c.text}</span>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <input
                      ref={commentInputRef}
                      type="text"
                      value={draftComment}
                      onFocus={() =>
                        setTimeout(() => {
                          commentInputRef.current?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'center',
                          });
                        }, 300)
                      }
                      onChange={(e) => setDraftComment(e.target.value)}
                      placeholder="tulis komentar..."
                      className="flex-1 h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-lime-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const t = draftComment.trim();
                        if (!t) return;
                        onAddComment(post.id, t);
                        setDraftComment('');
                      }}
                      className="px-3.5 h-9 btn-3d-green text-xs font-extrabold cursor-pointer"
                    >
                      Kirim
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
