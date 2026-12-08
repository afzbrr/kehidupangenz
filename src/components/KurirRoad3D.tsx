import React from 'react';

interface KurirRoad3DProps {
  isMoving: boolean;
  isDelivered: boolean;
  addressLabel: string;
  progress: number;
}

export const KurirRoad3D: React.FC<KurirRoad3DProps> = ({
  isMoving,
  isDelivered,
  addressLabel,
  progress,
}) => {
  return (
    <div className="relative w-full overflow-hidden rounded-3xl shadow-[0_14px_30px_rgba(15,23,42,0.16)]">
      <svg
        viewBox="0 0 400 215"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Jalan Raya 3D Kurir Paket"
      >
        <defs>
          <filter id="kShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
          <linearGradient id="kSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#DBEAFE" />
          </linearGradient>
          <linearGradient id="kRoad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect x="0" y="0" width="400" height="106" fill="url(#kSky)" />

        {/* Residential Houses 3D Along Street */}
        <g>
          {/* House 1 */}
          <rect x="26" y="48" width="54" height="52" fill="#FEF3C7" />
          <polygon points="20,48 53,26 86,48" fill="#EA580C" />
          <rect x="44" y="72" width="16" height="28" fill="#78350F" />
          {/* House 2 */}
          <rect x="132" y="44" width="60" height="56" fill="#E0F2FE" />
          <polygon points="126,44 162,22 198,44" fill="#2563EB" />
          <rect x="150" y="70" width="18" height="30" fill="#1E3A8A" />
          {/* Destination House (Right) */}
          <rect x="292" y="40" width="72" height="60" fill="#DCFCE7" stroke="#16A34A" strokeWidth="1.5" />
          <polygon points="284,40 328,16 372,40" fill="#16A34A" />
          <rect x="316" y="68" width="22" height="32" fill="#78350F" />
          {/* Address Pin */}
          <g>
            <circle cx="328" cy="28" r="9" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="328" cy="28" r="3" fill="#FFFFFF" />
          </g>
        </g>

        {/* Grass Shoulder & Curb */}
        <rect x="0" y="98" width="400" height="20" fill="#84CC16" />
        <rect x="0" y="116" width="400" height="5" fill="#CBD5E1" />
        <polygon points="0,120 400,120 400,215 0,215" fill="url(#kRoad)" />

        {/* Moving Road Dashes */}
        <g className={isMoving ? 'road-dash' : ''}>
          {Array.from({ length: 10 }).map((_, idx) => (
            <polygon
              key={idx}
              points={`${idx * 64},162 ${idx * 64 + 34},162 ${idx * 64 + 30},168 ${idx * 64 - 4},168`}
              fill="#FBBF24"
            />
          ))}
        </g>

        {/* 3D Courier Scooter + Cardboard Package Box */}
        <g
          className={isMoving ? 'scooter-advance' : ''}
          style={{
            transform: isDelivered
              ? 'translateX(155px)'
              : `translateX(${Math.round(progress * 1.25)}px)`,
          }}
        >
          <ellipse cx="95" cy="192" rx="40" ry="8" fill="rgba(0,0,0,0.4)" filter="url(#kShadow)" />

          {/* Wheels */}
          {[70, 122].map((wx, idx) => (
            <g key={idx}>
              <circle cx={wx} cy="184" r="10" fill="#0F172A" stroke="#334155" strokeWidth="2" />
              <g
                className={isMoving ? 'anim-spin-fast' : ''}
                style={{ transformOrigin: `${wx}px 184px` }}
              >
                <line x1={wx - 6} y1="184" x2={wx + 6} y2="184" stroke="#94A3B8" strokeWidth="1.5" />
                <line x1={wx} y1="178" x2={wx} y2="190" stroke="#94A3B8" strokeWidth="1.5" />
              </g>
              <circle cx={wx} cy="184" r="3" fill="#CBD5E1" />
            </g>
          ))}

          {/* Orange Courier Scooter Body */}
          <path
            d="M 62 178 L 84 166 L 110 166 L 124 152 L 132 152 L 132 178 Z"
            fill="#F97316"
            stroke="#C2410C"
            strokeWidth="1.5"
          />

          {/* 3D Brown Cardboard Package Strapped on Back */}
          <g>
            <rect x="52" y="138" width="26" height="24" rx="3" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
            <polygon points="78,138 86,133 86,157 78,162" fill="#B45309" />
            <polygon points="52,138 78,138 86,133 60,133" fill="#FBBF24" />
            {/* Packing tape */}
            <rect x="61" y="138" width="7" height="24" fill="#FEF3C7" opacity="0.7" />
          </g>

          {/* Driver in Orange Courier Jacket */}
          <rect x="86" y="136" width="18" height="26" rx="6" fill="#EA580C" />
          <circle cx="96" cy="128" r="9" fill="#FB923C" stroke="#9A3412" strokeWidth="1.4" />
          <path d="M 97 124 L 105 125 L 104 131 L 97 130 Z" fill="#0F172A" />
        </g>
      </svg>

      <div className="absolute top-3 left-3 bg-white/95 px-3 py-1.5 rounded-xl text-[11px] font-extrabold text-[#111827] shadow-sm">
        📦 Tujuan: {addressLabel}
      </div>
    </div>
  );
};
