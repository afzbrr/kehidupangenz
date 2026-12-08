import React from 'react';

export interface WarungShelfTarget {
  id: string;
  label: string;
  x: number;
  y: number;
}

interface Warung3DProps {
  mode: 'buy' | 'work';
  customerOrderText?: string;
  customerRound?: number;
  pickedIds?: string[];
  onTapShelfItem?: (itemId: string) => void;
  closedUntilDay?: number;
  currentDay?: number;
}

export const Warung3D: React.FC<Warung3DProps> = ({
  mode,
  customerOrderText,
  customerRound = 1,
  pickedIds = [],
  onTapShelfItem,
  closedUntilDay = 0,
  currentDay = 1,
}) => {
  const isClosed = closedUntilDay > currentDay;

  return (
    <div className="relative w-full overflow-hidden rounded-3xl shadow-[0_10px_28px_rgba(120,85,45,0.14)] bg-gradient-to-b from-[#FEF6E8] to-[#F4E3CB]">
      <svg
        viewBox="0 0 400 250"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Warung 3D Isometrik"
      >
        <defs>
          <filter id="wShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <linearGradient id="warungWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF7E6" />
            <stop offset="100%" stopColor="#EAD4B4" />
          </linearGradient>
          <linearGradient id="warungFloor" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E6C392" />
            <stop offset="100%" stopColor="#C18F57" />
          </linearGradient>
          <linearGradient id="fridgeLight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#7DD3FC" />
          </linearGradient>
        </defs>

        {/* Back & Side Walls + Isometric Floor */}
        <polygon points="0,0 400,0 400,152 0,152" fill="url(#warungWall)" />
        <polygon points="0,152 400,152 400,250 0,250" fill="url(#warungFloor)" />
        {/* Warm Striped Awning Top */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <polygon
            key={i}
            points={`${i * 50},0 ${(i + 1) * 50},0 ${(i + 1) * 50 - 6},28 ${i * 50 - 6},28`}
            fill={i % 2 === 0 ? '#EA580C' : '#FFF7ED'}
          />
        ))}

        {/* 1. KULKAS MINUMAN 3D (Left) */}
        <g
          className={mode === 'work' ? 'cursor-pointer' : ''}
          onClick={() => mode === 'work' && onTapShelfItem?.('teh')}
        >
          <ellipse cx="48" cy="166" rx="34" ry="9" fill="rgba(40,20,5,0.22)" filter="url(#wShadow)" />
          {/* 3D Side & Front */}
          <polygon points="74,46 88,54 88,162 74,158" fill="#0284C7" />
          <rect x="18" y="46" width="56" height="114" rx="5" fill="#0EA5E9" />
          {/* Glass Door Interior */}
          <rect x="24" y="56" width="44" height="80" rx="3" fill="url(#fridgeLight)" />
          {/* Bottles inside fridge */}
          <rect x="29" y="66" width="8" height="18" rx="2" fill="#84CC16" />
          <rect x="41" y="66" width="8" height="18" rx="2" fill="#F97316" />
          <rect x="53" y="66" width="8" height="18" rx="2" fill="#EF4444" />
          <rect x="29" y="96" width="10" height="22" rx="2" fill="#38BDF8" />
          <rect x="45" y="96" width="10" height="22" rx="2" fill="#FBBF24" />
          {pickedIds.includes('teh') && (
            <circle cx="46" cy="96" r="11" fill="#84CC16" opacity="0.85" />
          )}
        </g>

        {/* 2. RAK GANTUNG MIE INSTAN 3D (Back-Center) */}
        <g
          className={mode === 'work' ? 'cursor-pointer' : ''}
          onClick={() => mode === 'work' && onTapShelfItem?.('mie')}
        >
          {/* Wooden shelf */}
          <polygon points="104,54 218,54 224,62 104,62" fill="#9A6332" />
          {/* Hanging Indomie sachets swaying */}
          {[0, 1, 2, 3].map((idx) => (
            <g
              key={idx}
              className="anim-sway"
              style={{ animationDelay: `${idx * 0.28}s` }}
            >
              <rect
                x={114 + idx * 25}
                y="60"
                width="18"
                height="24"
                rx="2.5"
                fill={idx % 2 === 0 ? '#EF4444' : '#F59E0B'}
                stroke="#FFFBEB"
                strokeWidth="1"
              />
              <rect
                x={117 + idx * 25}
                y="65"
                width="12"
                height="7"
                rx="1"
                fill="#FEF08A"
              />
            </g>
          ))}
          {pickedIds.includes('mie') && (
            <circle cx="158" cy="72" r="12" fill="#84CC16" opacity="0.85" />
          )}
        </g>

        {/* 3. KOPI SACHET HANGING STRIP */}
        <g
          className={mode === 'work' ? 'cursor-pointer' : ''}
          onClick={() => mode === 'work' && onTapShelfItem?.('kopi')}
        >
          {[0, 1, 2].map((idx) => (
            <g key={idx} className="anim-sway" style={{ animationDelay: `${idx * 0.35}s` }}>
              <rect
                x={236 + idx * 17}
                y="56"
                width="14"
                height="20"
                rx="2"
                fill="#78350F"
                stroke="#FDE68A"
                strokeWidth="0.8"
              />
              <circle cx={243 + idx * 17} cy="66" r="3.5" fill="#FBBF24" />
            </g>
          ))}
          {pickedIds.includes('kopi') && (
            <circle cx="256" cy="66" r="11" fill="#84CC16" opacity="0.85" />
          )}
        </g>

        {/* 4. GALON AIR MINERAL 3D (Right-Back) */}
        <g
          className={mode === 'work' ? 'cursor-pointer' : ''}
          onClick={() => mode === 'work' && onTapShelfItem?.('air')}
        >
          <ellipse cx="322" cy="156" rx="18" ry="6" fill="rgba(40,20,5,0.22)" filter="url(#wShadow)" />
          <rect x="306" y="106" width="32" height="46" rx="7" fill="#38BDF8" />
          <rect x="311" y="110" width="8" height="36" rx="3" fill="#BAE6FD" opacity="0.55" />
          <rect x="315" y="96" width="14" height="12" rx="2" fill="#0284C7" />
          {pickedIds.includes('air') && (
            <circle cx="322" cy="128" r="11" fill="#84CC16" opacity="0.85" />
          )}
        </g>

        {/* 5. MEJA KASIR 3D + TOPLES KERUPUK + ROTI + TELOR + KOTAK UANG */}
        <g>
          {/* Counter Floor Shadow */}
          <polygon points="88,184 282,184 294,196 96,196" fill="rgba(40,20,5,0.25)" filter="url(#wShadow)" />
          {/* Counter Body Front & Right 3D */}
          <polygon points="96,136 276,136 276,188 96,188" fill="#B4763E" />
          <polygon points="276,136 292,126 292,178 276,188" fill="#8C5627" />
          {/* Counter Top */}
          <polygon points="96,136 276,136 292,126 112,126" fill="#E3AD74" />

          {/* Kotak Uang 3D on Counter */}
          <g>
            <polygon points="108,128 142,128 148,121 114,121" fill="#475569" />
            <rect x="108" y="128" width="34" height="12" rx="1.5" fill="#334155" />
            <rect x="114" y="131" width="10" height="4" rx="1" fill="#84CC16" />
          </g>

          {/* Toples Kerupuk 3D */}
          <g>
            <rect x="160" y="106" width="22" height="26" rx="4" fill="rgba(255,255,255,0.75)" stroke="#CBD5E1" strokeWidth="1" />
            <ellipse cx="171" cy="121" rx="7" ry="6" fill="#FDE68A" />
            <rect x="163" y="102" width="16" height="5" rx="2" fill="#EC4899" />
          </g>

          {/* Roti Sobek 3D */}
          <g
            className={mode === 'work' ? 'cursor-pointer' : ''}
            onClick={() => mode === 'work' && onTapShelfItem?.('roti')}
          >
            <rect x="194" y="114" width="26" height="16" rx="4" fill="#F59E0B" />
            <ellipse cx="207" cy="114" rx="12" ry="4" fill="#FBBF24" />
            {pickedIds.includes('roti') && (
              <circle cx="207" cy="118" r="10" fill="#84CC16" opacity="0.85" />
            )}
          </g>

          {/* Tray Telor 3D */}
          <g
            className={mode === 'work' ? 'cursor-pointer' : ''}
            onClick={() => mode === 'work' && onTapShelfItem?.('telor')}
          >
            <polygon points="232,126 264,126 270,120 238,120" fill="#D6D3D1" />
            <ellipse cx="242" cy="120" rx="5" ry="6" fill="#FED7AA" />
            <ellipse cx="253" cy="120" rx="5" ry="6" fill="#FDBA74" />
            <ellipse cx="261" cy="118" rx="4.5" ry="5.5" fill="#FED7AA" />
            {pickedIds.includes('telor') && (
              <circle cx="251" cy="120" r="10" fill="#84CC16" opacity="0.85" />
            )}
          </g>
        </g>

        {/* 6. 3D WALKING CUSTOMER AT COUNTER */}
        {!isClosed && (
          <g key={customerRound} className="walk-customer-3d">
            {/* Soft shadow under customer */}
            <ellipse cx="328" cy="228" rx="18" ry="6.5" fill="rgba(40,20,5,0.28)" filter="url(#wShadow)" />
            {/* Legs */}
            <rect x="319" y="196" width="7" height="28" rx="3" fill="#334155" />
            <rect x="329" y="196" width="7" height="28" rx="3" fill="#1E293B" />
            {/* 3D Torso */}
            <rect x="313" y="160" width="30" height="38" rx="9" fill="#EC4899" />
            <rect x="333" y="162" width="10" height="34" rx="5" fill="#BE185D" opacity="0.35" />
            {/* Head */}
            <circle cx="328" cy="145" r="13" fill="#FDBA74" />
            <path d="M 315 143 Q 328 128 341 143 Q 336 135 320 135 Z" fill="#1E293B" />
          </g>
        )}

        {/* Closed Sign Overlay */}
        {isClosed && (
          <g>
            <rect x="118" y="88" width="164" height="44" rx="12" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
            <text x="200" y="108" textAnchor="middle" fill="#92400E" fontSize="11" fontWeight="800">
              WARUNG TUTUP SEMENTARA
            </text>
            <text x="200" y="123" textAnchor="middle" fill="#B45309" fontSize="9.5" fontWeight="600">
              Buka lagi Hari ke-{closedUntilDay}
            </text>
          </g>
        )}

        {/* Customer Speech Bubble inside Warung 3D */}
        {customerOrderText && !isClosed && (
          <g className="bubble-in">
            <rect x="148" y="182" width="194" height="34" rx="12" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.2" />
            <text x="245" y="203" textAnchor="middle" fill="#111827" fontSize="10.5" fontWeight="700">
              {customerOrderText}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
