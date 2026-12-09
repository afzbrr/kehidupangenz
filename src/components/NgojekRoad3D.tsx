import React from 'react';
import { CloudRain } from 'lucide-react';

interface NgojekRoad3DProps {
  isMoving: boolean;
  isRaining: boolean;
  isJammed: boolean;
  showOrderPin: boolean;
  isSearching: boolean;
  orderKind?: 'ride' | 'food';
  isQueueing?: boolean;
  queuePos?: number;
  restoName?: string;
}

export const NgojekRoad3D: React.FC<NgojekRoad3DProps> = ({
  isMoving,
  isRaining,
  isJammed,
  showOrderPin,
  isSearching,
  orderKind = 'ride',
  isQueueing = false,
  queuePos = 3,
  restoName = 'Resto',
}) => {
  return (
    <div className="relative w-full overflow-hidden rounded-3xl shadow-[0_12px_30px_rgba(15,23,42,0.14)]">
      <svg
        viewBox="0 0 400 210"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Jalan Raya 3D Ngojek Online"
      >
        <defs>
          <filter id="roadShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
          <linearGradient id="citySkyDay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
          <linearGradient id="citySkyRain" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
          <linearGradient id="asphalt3d" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect
          x="0"
          y="0"
          width="400"
          height="102"
          fill={isRaining ? 'url(#citySkyRain)' : 'url(#citySkyDay)'}
        />

        {/* 3D City Skyline Background */}
        <g opacity={isRaining ? 0.55 : 0.85}>
          <rect x="18" y="42" width="38" height="60" fill="#CBD5E1" />
          <polygon points="56,42 66,48 66,102 56,102" fill="#94A3B8" />
          <rect x="86" y="28" width="44" height="74" fill="#E2E8F0" />
          <polygon points="130,28 142,35 142,102 130,102" fill="#94A3B8" />
          <rect x="176" y="48" width="36" height="54" fill="#FDE68A" />
          <polygon points="212,48 222,54 222,102 212,102" fill="#F59E0B" opacity="0.7" />
          <rect x="260" y="34" width="48" height="68" fill="#CBD5E1" />
          <polygon points="308,34 320,42 320,102 308,102" fill="#64748B" />
          <rect x="342" y="52" width="42" height="50" fill="#E2E8F0" />
        </g>

        {/* Green Roadside Shoulder */}
        <rect x="0" y="96" width="400" height="22" fill={isRaining ? '#3F6212' : '#84CC16'} />

        {/* 3D Perspective Asphalt Road */}
        <polygon points="0,116 400,116 400,210 0,210" fill="url(#asphalt3d)" />
        {/* Curb bevel */}
        <rect x="0" y="114" width="400" height="5" fill="#CBD5E1" />

        {/* Moving Perspective Road Dashes */}
        <g className={isMoving ? (isRaining ? 'road-dash-slow' : 'road-dash') : ''}>
          {Array.from({ length: 10 }).map((_, idx) => (
            <polygon
              key={idx}
              points={`${idx * 64},158 ${idx * 64 + 34},158 ${idx * 64 + 30},164 ${idx * 64 - 4},164`}
              fill="#FBBF24"
            />
          ))}
        </g>

        {/* 3D RESTAURANT BOOTH + DRIVER QUEUE LINE WHEN QUEUEING FOOD */}
        {isQueueing && (
          <g>
            {/* Resto Isometric Building */}
            <rect x="246" y="46" width="128" height="72" rx="6" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.5" />
            <polygon points="374,46 390,54 390,118 374,118" fill="#FDBA74" />
            {/* Striped Awning */}
            <polygon points="240,46 378,46 384,60 236,60" fill="#EA580C" />
            {[252, 280, 308, 336, 364].map((ax) => (
              <rect key={ax} x={ax} y="46" width="14" height="14" fill="#FFFBEB" opacity="0.85" />
            ))}
            {/* Counter Window */}
            <rect x="262" y="68" width="66" height="32" rx="4" fill="#1E293B" />
            <rect x="258" y="98" width="74" height="6" rx="2" fill="#FB923C" />
            {/* Sign */}
            <rect x="268" y="29" width="84" height="16" rx="5" fill="#0F172A" />
            <text x="310" y="40.5" textAnchor="middle" fill="#FBBF24" fontSize="8.5" fontWeight="800">
              RESTO ANTRI #{queuePos}
            </text>
            {/* Waiting Ojol Silhouettes Ahead in Line */}
            {Array.from({ length: Math.max(0, queuePos - 1) }).map((_, qi) => {
              const qx = 224 + qi * 32;
              return (
                <g key={qi} opacity="0.92">
                  <ellipse cx={qx + 8} cy="138" rx="13" ry="3.5" fill="rgba(0,0,0,0.35)" />
                  <rect x={qx} y="118" width="14" height="16" rx="4" fill="#65A30D" />
                  <circle cx={qx + 7} cy="112" r="5.5" fill="#84CC16" />
                </g>
              );
            })}
          </g>
        )}

        {/* Passing 3D Car in Upper Lane */}
        {!isJammed && !isQueueing && (
          <g className={isMoving ? 'anim-car-pass' : ''} style={{ opacity: 0.92 }}>
            <ellipse cx="290" cy="137" rx="28" ry="6" fill="rgba(0,0,0,0.35)" filter="url(#roadShadow)" />
            <polygon points="262,124 316,124 322,132 258,132" fill="#EF4444" />
            <polygon points="272,113 302,113 310,124 266,124" fill="#FCA5A5" />
            <rect x="275" y="115" width="12" height="7" rx="1" fill="#BAE6FD" />
            <rect x="290" y="115" width="11" height="7" rx="1" fill="#BAE6FD" />
            <circle cx="272" cy="133" r="5" fill="#0F172A" />
            <circle cx="306" cy="133" r="5" fill="#0F172A" />
          </g>
        )}

        {/* Jammed Cars Ahead */}
        {isJammed && (
          <g>
            <ellipse cx="322" cy="176" rx="34" ry="8" fill="rgba(0,0,0,0.4)" />
            <rect x="290" y="152" width="64" height="22" rx="5" fill="#F97316" />
            <rect x="302" y="140" width="40" height="14" rx="4" fill="#FDBA74" />
            <circle cx="304" cy="174" r="6" fill="#0F172A" />
            <circle cx="340" cy="174" r="6" fill="#0F172A" />
            <circle cx="292" cy="160" r="2.5" fill="#EF4444" className="anim-lamp" />
          </g>
        )}

        {/* 3D SCOOTER + DRIVER */}
        <g className={isMoving ? 'scooter-advance' : ''}>
          <ellipse cx="118" cy="190" rx="42" ry="8" fill="rgba(0,0,0,0.42)" filter="url(#roadShadow)" />
          <polygon points="154,160 225,146 225,184" fill="#FEF08A" opacity="0.22" />

          {/* Rear & Front Spinning Wheels */}
          {[92, 146].map((wx, idx) => (
            <g key={idx}>
              <circle cx={wx} cy="182" r="10" fill="#0F172A" stroke="#334155" strokeWidth="2" />
              <g className={isMoving ? 'anim-spin-fast' : ''}>
                <circle cx={wx} cy="182" r="7" fill="none" />
                <line x1={wx - 6} y1="182" x2={wx + 6} y2="182" stroke="#94A3B8" strokeWidth="1.5" />
                <line x1={wx} y1="176" x2={wx} y2="188" stroke="#94A3B8" strokeWidth="1.5" />
              </g>
              <circle cx={wx} cy="182" r="3" fill="#CBD5E1" />
            </g>
          ))}

          {/* 3D Scooter Body */}
          <path
            d="M 84 176 L 106 164 L 132 164 L 146 150 L 154 150 L 154 176 Z"
            fill="#84CC16"
            stroke="#4D7C0F"
            strokeWidth="1.5"
          />
          <rect x="96" y="159" width="26" height="7" rx="3" fill="#1E293B" />

          {/* Thermal Food Delivery Box on rear rack when delivering food */}
          {orderKind === 'food' && (
            <g>
              <rect
                x="78"
                y="138"
                width="24"
                height="22"
                rx="4"
                fill="#F97316"
                stroke="#C2410C"
                strokeWidth="1.4"
              />
              <rect x="81" y="143" width="18" height="4" rx="1.5" fill="#FFEDD5" />
              <text x="90" y="156" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="800">
                FOOD
              </text>
            </g>
          )}

          {/* 3D Driver */}
          <rect x="106" y="134" width="18" height="26" rx="6" fill="#65A30D" />
          <circle cx="116" cy="126" r="9.5" fill="#84CC16" stroke="#365314" strokeWidth="1.4" />
          <path d="M 117 122 L 125 123 L 124 129 L 117 128 Z" fill="#0F172A" />
        </g>

        {/* Blinking 3D Order Marker */}
        {showOrderPin && (
          <g>
            <ellipse cx="320" cy="120" rx="14" ry="5" fill="rgba(249,115,22,0.35)" />
            <path
              d="M 320 76 C 309 76 301 84 301 94 C 301 107 320 120 320 120 C 320 120 339 107 339 94 C 339 84 331 76 320 76 Z"
              fill={orderKind === 'food' ? '#EA580C' : '#F97316'}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <circle cx="320" cy="94" r="6" fill="#FFFBEB" />
          </g>
        )}

        {/* Rain Drops */}
        {isRaining && (
          <g>
            {[25, 65, 110, 160, 215, 270, 320, 368].map((rx, idx) => (
              <line
                key={idx}
                x1={rx}
                y1="0"
                x2={rx - 6}
                y2="14"
                stroke="#BAE6FD"
                strokeWidth="1.6"
                className="rain-drop"
                style={{ animationDelay: `${idx * 0.1}s` }}
              />
            ))}
          </g>
        )}
      </svg>

      {isSearching && (
        <div className="absolute top-3 left-3 bg-white/95 px-3 py-1.5 rounded-xl text-xs font-bold text-[#4D7C0F] flex items-center gap-2 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#84CC16] animate-ping" />
          <span>Online - Cari Orderan</span>
        </div>
      )}

      {isQueueing && (
        <div className="absolute top-3 left-3 bg-amber-950/90 text-amber-100 px-3 py-1.5 rounded-xl text-[11px] font-bold shadow-sm">
          🍔 Antri di {restoName} (#{queuePos})
        </div>
      )}

      {isRaining && (
        <div className="absolute top-3 right-3 bg-slate-900/80 text-sky-100 px-3 py-1 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5">
          <CloudRain className="w-3.5 h-3.5" />
          <span>Hujan · Pelan</span>
        </div>
      )}
    </div>
  );
};
