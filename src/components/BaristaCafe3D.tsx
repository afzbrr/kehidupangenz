import React from 'react';

interface BaristaCafe3DProps {
  customerRound: number;
  orderName: string;
  orderTags: string[];
  completedSteps: string[];
  isServingDone?: boolean;
}

export const BaristaCafe3D: React.FC<BaristaCafe3DProps> = ({
  customerRound,
  orderName,
  orderTags,
  completedSteps,
  isServingDone = false,
}) => {
  const hasBiji = completedSteps.includes('biji');
  const hasSusu = completedSteps.includes('susu');
  const hasEs = completedSteps.includes('es');
  const hasShake = completedSteps.includes('shaker');

  return (
    <div className="relative w-full overflow-hidden rounded-3xl shadow-[0_14px_30px_rgba(90,55,30,0.18)] bg-gradient-to-b from-[#FFF3E0] to-[#EAD2B5]">
      <svg
        viewBox="0 0 400 245"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Kafe 3D Barista"
      >
        <defs>
          <filter id="cafeShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <linearGradient id="cafeWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDF6EC" />
            <stop offset="100%" stopColor="#E6CFB3" />
          </linearGradient>
          <linearGradient id="cafeFloor" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D7A976" />
            <stop offset="100%" stopColor="#9C6B3B" />
          </linearGradient>
          <linearGradient id="espressoMetal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
        </defs>

        {/* Cafe Walls & Floor */}
        <polygon points="0,0 400,0 400,150 0,150" fill="url(#cafeWall)" />
        <polygon points="0,150 400,150 400,245 0,245" fill="url(#cafeFloor)" />

        {/* Brick Accent Wall Left */}
        <rect x="0" y="0" width="128" height="150" fill="#B45309" opacity="0.16" />

        {/* Menu Chalkboard */}
        <rect x="148" y="16" width="120" height="58" rx="6" fill="#1E293B" stroke="#78350F" strokeWidth="3" />
        <text x="208" y="34" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontWeight="800">
          KOPI KOS MAWAR
        </text>
        <text x="208" y="49" textAnchor="middle" fill="#E2E8F0" fontSize="8" fontWeight="600">
          Americano · Aren · Matcha
        </text>
        <text x="208" y="62" textAnchor="middle" fill="#84CC16" fontSize="7.5" fontWeight="700">
          Fresh Brewed Daily
        </text>

        {/* Hanging Warm Edison Lamps */}
        {[64, 328].map((lx, idx) => (
          <g key={idx} className="anim-sway" style={{ animationDelay: `${idx * 0.4}s` }}>
            <line x1={lx} y1="0" x2={lx} y2="30" stroke="#475569" strokeWidth="1.5" />
            <polygon points={`${lx - 12},30 ${lx + 12},30 ${lx + 16},44 ${lx - 16},44`} fill="#334155" />
            <circle cx={lx} cy="45" r="5" fill="#FDE047" className="anim-lamp" />
          </g>
        ))}

        {/* Espresso Machine 3D (Left Counter) */}
        <g>
          <rect x="26" y="72" width="76" height="58" rx="6" fill="url(#espressoMetal)" stroke="#64748B" strokeWidth="1.5" />
          <polygon points="102,72 114,66 114,124 102,130" fill="#64748B" />
          <rect x="34" y="78" width="60" height="12" rx="3" fill="#334155" />
          <circle cx="46" cy="84" r="3" fill="#22C55E" />
          <circle cx="58" cy="84" r="3" fill="#F59E0B" />
          {/* Steam rising from espresso machine */}
          <g className="anim-steam">
            <path d="M 48 68 Q 44 58 50 50" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
            <path d="M 64 66 Q 68 56 62 48" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          </g>
          {/* Portafilter spout */}
          <rect x="46" y="102" width="36" height="6" rx="2" fill="#1E293B" />
        </g>

        {/* Wooden Bar Counter 3D */}
        <polygon points="14,182 268,182 284,196 22,196" fill="rgba(40,20,5,0.25)" filter="url(#cafeShadow)" />
        <polygon points="18,132 258,132 258,186 18,186" fill="#78350F" />
        <polygon points="258,132 276,120 276,174 258,186" fill="#5C280B" />
        <polygon points="18,132 258,132 276,120 36,120" fill="#C2814B" />

        {/* Live Animated Drink Cup on Counter */}
        <g className={hasShake ? 'anim-bed-bounce' : ''}>
          {/* Cup Shadow */}
          <ellipse cx="182" cy="126" rx="18" ry="5" fill="rgba(0,0,0,0.22)" />
          {/* Clear Cup Body */}
          <path d="M 168 82 L 196 82 L 192 124 L 172 124 Z" fill="rgba(255,255,255,0.75)" stroke="#CBD5E1" strokeWidth="1.5" />
          {/* Coffee Layer (Biji Kopi) */}
          {hasBiji && (
            <path d="M 171 106 L 193 106 L 191 123 L 173 123 Z" fill="#5C3A21" />
          )}
          {/* Milk Layer (Susu) */}
          {hasSusu && (
            <path
              d="M 170 94 L 194 94 L 193 108 L 171 108 Z"
              fill={hasShake ? '#B08056' : '#FFF7ED'}
            />
          )}
          {/* Ice Cubes (Es) */}
          {hasEs && (
            <g>
              <rect x="173" y="86" width="8" height="8" rx="2" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="0.8" />
              <rect x="183" y="88" width="8" height="8" rx="2" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="0.8" />
            </g>
          )}
          {/* Lid & Straw when Shaken / Done */}
          {(hasShake || isServingDone) && (
            <g>
              <ellipse cx="182" cy="82" rx="15" ry="3.5" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1" />
              <line x1="184" y1="81" x2="192" y2="64" stroke="#84CC16" strokeWidth="3" strokeLinecap="round" />
            </g>
          )}
        </g>

        {/* Step Progress Chips on Counter */}
        <g>
          {orderTags.map((tag, idx) => {
            const done = completedSteps.includes(tag);
            const cx = 128 + idx * 34;
            return (
              <circle
                key={tag}
                cx={cx}
                cy="148"
                r="6"
                fill={done ? '#84CC16' : '#475569'}
                stroke="#FFFFFF"
                strokeWidth="1.2"
              />
            );
          })}
        </g>

        {/* 3D Animated Customer Walking to Counter */}
        <g key={customerRound} className="walk-customer-3d">
          <ellipse cx="332" cy="226" rx="18" ry="6.5" fill="rgba(40,20,5,0.28)" filter="url(#cafeShadow)" />
          <rect x="323" y="194" width="7" height="28" rx="3" fill="#1E293B" />
          <rect x="333" y="194" width="7" height="28" rx="3" fill="#334155" />
          <rect x="317" y="158" width="30" height="38" rx="9" fill={customerRound === 3 ? '#F472B6' : '#0EA5E9'} />
          <circle cx="332" cy="143" r="13" fill="#FDBA74" />
          <path d="M 319 141 Q 332 126 345 141 Q 340 133 324 133 Z" fill="#1E293B" />
        </g>

        {/* Order Speech Bubble */}
        <g className="bubble-in">
          <rect x="160" y="188" width="196" height="34" rx="12" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.2" />
          <text x="258" y="209" textAnchor="middle" fill="#111827" fontSize="10.5" fontWeight="800">
            Pesanan: {orderName}
          </text>
        </g>
      </svg>
    </div>
  );
};
