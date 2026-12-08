import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCheck, Phone, Search, Video } from 'lucide-react';
import {
  getContactDisplayName,
  getContactShortName,
} from '../engine';
import type { ChatChoice, ContactId, GameState } from '../types';
import { Avatar } from './Avatar';

interface ChatTabProps {
  state: GameState;
  activeContact: ContactId | null;
  onSelectContact: (contactId: ContactId | null) => void;
  onChooseReply: (contactId: ContactId, choice: ChatChoice) => void;
}

const CONTACT_ORDER: ContactId[] = [
  'sebelah',
  'warung',
  'depan',
  'ibu_kos',
  'bos',
];

export const ChatTab: React.FC<ChatTabProps> = ({
  state,
  activeContact,
  onSelectContact,
  onChooseReply,
}) => {
  const [search, setSearch] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [callBanner, setCallBanner] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const threadMessages = activeContact
    ? state.messages.filter((m) => m.contactId === activeContact)
    : [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeContact, threadMessages.length, isTyping]);

  const handleSelectChoice = (contactId: ContactId, choice: ChatChoice) => {
    if (isTyping) return;
    setIsTyping(true);
    setTimeout(() => {
      onChooseReply(contactId, choice);
      setIsTyping(false);
    }, 850);
  };

  // --- SCREEN 1: WHATSAPP HOME ---
  if (!activeContact) {
    const q = search.trim().toLowerCase();
    const sortedContacts = [...CONTACT_ORDER]
      .filter((cid) => {
        if (!q) return true;
        return getContactDisplayName(state, cid).toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const ua = state.unreadCounts[a] || 0;
        const ub = state.unreadCounts[b] || 0;
        if (ua !== ub) return ub - ua;
        return 0;
      });

    return (
      <div className="p-3.5 space-y-3 page-enter-3d">
        <div className="glass-card-3d p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl title-3d tracking-tight">Chat</h2>
            <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl">
              WhatsApp
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onFocus={() =>
                setTimeout(() => {
                  searchInputRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                  });
                }, 300)
              }
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari chat..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-white/90 border border-slate-200 text-xs font-medium text-[#111827] focus:outline-none focus:ring-2 focus:ring-lime-500"
            />
          </div>
        </div>

        {/* Contact List */}
        <div className="glass-card-3d divide-y divide-slate-100 overflow-hidden">
          {sortedContacts.map((cid) => {
            const list = state.messages.filter((m) => m.contactId === cid);
            const last = list[list.length - 1];
            const unread = state.unreadCounts[cid] || 0;
            const displayName = getContactDisplayName(state, cid);
            const isMoved =
              (cid === 'sebelah' || cid === 'warung' || cid === 'depan') &&
              state.neighbors[cid].movedOut;

            return (
              <button
                key={cid}
                type="button"
                onClick={() => onSelectContact(cid)}
                className="w-full px-4 py-3.5 flex items-center gap-3.5 hover:bg-white/75 active:bg-slate-100 text-left transition cursor-pointer"
              >
                <Avatar state={state} contactId={cid} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={`text-sm font-bold truncate ${
                        isMoved ? 'text-slate-400' : 'text-[#111827]'
                      }`}
                    >
                      {displayName}
                    </p>
                    <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                      {last ? last.timeStr : ''}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="text-xs text-slate-500 truncate">
                      {last
                        ? `${last.sender === 'player' ? 'Kamu: ' : ''}${last.text}`
                        : 'Belum ada obrolan'}
                    </p>
                    {unread > 0 && (
                      <span className="min-w-5 h-5 px-1.5 rounded-full badge-3d-pulse text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                        {unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // --- SCREEN 2: INDIVIDUAL CHAT THREAD ---
  const displayName = getContactDisplayName(state, activeContact);
  const shortName = getContactShortName(state, activeContact);
  const choices = state.pendingChoices[activeContact] || [];
  const isNeighborMoved =
    (activeContact === 'sebelah' ||
      activeContact === 'warung' ||
      activeContact === 'depan') &&
    state.neighbors[activeContact].movedOut;

  return (
    <div className="flex flex-col h-full bg-[#ECE5DD]/90 page-enter-3d">
      {/* Chat Header */}
      <div className="glass-header-3d px-3 py-2.5 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              setCallBanner(null);
              onSelectContact(null);
            }}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#111827] hover:bg-white/70 shrink-0 cursor-pointer"
            aria-label="Kembali"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <Avatar state={state} contactId={activeContact} size="sm" />
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-[#111827] truncate">
              {displayName}
            </p>
            <p className="text-[11px] text-emerald-700 font-semibold">
              {isNeighborMoved
                ? 'Terakhir dilihat beberapa hari lalu'
                : isTyping
                  ? 'sedang mengetik...'
                  : 'Online'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() =>
              setCallBanner(
                isNeighborMoved
                  ? `Nomor ${shortName} sudah tidak aktif.`
                  : `Memanggil ${shortName}... tidak diangkat, kayaknya lagi sibuk.`
              )
            }
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-700 hover:bg-white/70 cursor-pointer"
            aria-label="Telepon"
          >
            <Phone className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              setCallBanner(
                isNeighborMoved
                  ? `Video call ke ${shortName} gagal tersambung.`
                  : `Video call ke ${shortName} berdering... belum dijawab.`
              )
            }
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-700 hover:bg-white/70 cursor-pointer"
            aria-label="Video Call"
          >
            <Video className="w-4 h-4" />
          </button>
        </div>
      </div>

      {callBanner && (
        <div className="bg-slate-900 text-white text-xs px-4 py-2 flex items-center justify-between shrink-0">
          <span>{callBanner}</span>
          <button
            type="button"
            onClick={() => setCallBanner(null)}
            className="text-lime-300 font-bold ml-3 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Bubbles */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto soft-scroll p-3.5 space-y-2.5"
      >
        {threadMessages.map((msg) => {
          const isPlayer = msg.sender === 'player';
          return (
            <div
              key={msg.id}
              className={`flex ${isPlayer ? 'justify-end' : 'justify-start'} bubble-in`}
            >
              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 shadow-[0_4px_12px_rgba(15,23,42,0.1)] text-xs leading-relaxed ${
                  isPlayer
                    ? 'bg-gradient-to-b from-[#E3FCD0] to-[#DCF8C6] text-[#111827] rounded-tr-xs'
                    : 'bg-white text-[#111827] rounded-tl-xs'
                }`}
              >
                <p>{msg.text}</p>
                <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-slate-500 tabular-nums">
                  <span>{msg.timeStr}</span>
                  {isPlayer && <CheckCheck className="w-3.5 h-3.5 text-sky-500" />}
                </div>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex justify-start bubble-in">
            <div className="bg-white rounded-2xl rounded-tl-xs px-4 py-3 shadow-xs inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-400 dot-typing" />
              <span className="w-2 h-2 rounded-full bg-slate-400 dot-typing" />
              <span className="w-2 h-2 rounded-full bg-slate-400 dot-typing" />
            </div>
          </div>
        )}
      </div>

      {/* Natural A/B/C Reply Choices */}
      <div className="bg-white border-t border-slate-200 p-3 shrink-0">
        {isNeighborMoved ? (
          <p className="text-center text-xs text-slate-500 py-1.5">
            Penghuni ini sudah pindah dari kosan. Chat tidak bisa dibalas lagi.
          </p>
        ) : choices.length > 0 ? (
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-slate-500 px-1">
              Pilih balasanmu:
            </p>
            {choices.map((ch) => (
              <button
                key={ch.id}
                type="button"
                disabled={isTyping}
                onClick={() => handleSelectChoice(activeContact, ch)}
                className="w-full text-left bg-white hover:bg-lime-50 active:scale-[0.99] border border-slate-200 hover:border-lime-500 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#111827] shadow-xs transition cursor-pointer"
              >
                {ch.text}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-center text-xs text-slate-400 py-1.5">
            Belum ada pesan baru dari {shortName}.
          </p>
        )}
      </div>
    </div>
  );
};
