import React from 'react';

export interface MinimarketItemDef {
  id: string;
  label: string;
  icon: string;
  price: number;
}

interface Minimarket3DProps {
  customerRound: number;
  cartItems: MinimarketItemDef[];
  scannedIds: string[];
  totalPrice: number;
  onScanItem: (itemId: string) => void;
}

export const Minimarket3D: React.FC<Minimarket3DProps> = ({
  customerRound,
  cartItems,
  scannedIds,
  totalPrice,
  onScanItem,
}) => {
  return (
    <div className="relative w-full overflow-hidden rounded-3xl shadow-[0_14px_30px_rgba(15,23,42,0.16)] bg-gradient-to-b from-[#EFF6FF] to-[#DBEAFE]">
      <svg
        viewBox="0 0 400 245"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Minimarket 3D Kasir"
      >
        <defs>
          <filter id="mmShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <linearGradient id="mmFloor" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>

        {/* Bright Minimarket Back Wall & Tiled Floor */}
        <rect x="0" y="0" width="400" height="148" fill="#F8FAFC" />
        <polygon points="0,148 400,148 400,245 0,245" fill="url(#mmFloor)" />

        {/* Classic Blue-Red-Yellow Minimarket Brand Strip */}
        <rect x="0" y="0" width="400" height="14" fill="#2563EB" />
        <rect x="0" y="14" width="400" height="6" fill="#EF4444" />
        <rect x="0" y="20" width="400" height="4" fill="#FACC15" />

        {/* Background Stock Shelves 3D */}
        <g>
          <rect x="18" y="34" width="165" height="92" rx="6" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.2" />
          <line x1="18" y1="64" x2="183" y2="64" stroke="#94A3B8" strokeWidth="3" />
          <line x1="18" y1="95" x2="183" y2="95" stroke="#94A3B8" strokeWidth="3" />
          {/* Colorful snack & drink packs */}
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={`r1_${i}`}
              x={28 + i * 30}
              y="42"
              width="18"
              height="20"
              rx="3"
              fill={i % 2 === 0 ? '#EF4444' : '#3B82F6'}
            />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={`r2_${i}`}
              x={28 + i * 30}
              y="72"
              width="18"
              height="21"
              rx="3"
              fill={i % 2 === 0 ? '#22C55E' : '#F59E0B'}
            />
          ))}
        </g>

        {/* Minimarket Cashier Counter 3D */}
        <polygon points="16,184 268,184 286,198 22,198" fill="rgba(15,23,42,0.18)" filter="url(#mmShadow)" />
        <polygon points="20,136 260,136 260,188 20,188" fill="#1D4ED8" />
        <polygon points="260,136 278,124 278,176 260,188" fill="#1E40AF" />
        <polygon points="20,136 260,136 278,124 38,124" fill="#E2E8F0" />

        {/* POS Cash Register Screen 3D */}
        <g>
          <rect x="34" y="92" width="58" height="36" rx="5" fill="#0F172A" stroke="#475569" strokeWidth="2" />
          <rect x="39" y="97" width="48" height="24" rx="2" fill="#0EA5E9" opacity="0.2" />
          <text x="63" y="108" textAnchor="middle" fill="#84CC16" fontSize="7" fontWeight="800">
            SCAN {scannedIds.length}/{cartItems.length}
          </text>
          <text x="63" y="118" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="700">
            Rp {totalPrice.toLocaleString('id-ID')}
          </text>
          {/* Register stand + Cash drawer */}
          <rect x="57" y="128" width="12" height="8" fill="#334155" />
          <rect x="30" y="133" width="66" height="8" rx="2" fill="#475569" />
        </g>

        {/* Tappable Items on Conveyor Counter */}
        {cartItems.map((item, idx) => {
          const isScanned = scannedIds.includes(item.id);
          const ix = 112 + idx * 48;
          return (
            <g
              key={item.id}
              className="cursor-pointer"
              onClick={() => onScanItem(item.id)}
            >
              <rect
                x={ix}
                y="106"
                width="38"
                height="28"
                rx="7"
                fill={isScanned ? '#DCFCE7' : '#FFFFFF'}
                stroke={isScanned ? '#22C55E' : '#94A3B8'}
                strokeWidth="1.5"
              />
              <text x={ix + 19} y="122" textAnchor="middle" fontSize="14">
                {item.icon}
              </text>
              {/* Red scanner laser beam if not scanned yet */}
              {!isScanned && (
                <line
                  x1={ix + 4}
                  y1="128"
                  x2={ix + 34}
                  y2="128"
                  stroke="#EF4444"
                  strokeWidth="1.5"
                  className="anim-lamp"
                />
              )}
              {isScanned && (
                <circle cx={ix + 32} cy="109" r="5.5" fill="#22C55E" />
              )}
            </g>
          );
        })}

        {/* 3D Animated Customer Bringing Basket */}
        <g key={customerRound} className="walk-customer-3d">
          <ellipse cx="332" cy="226" rx="18" ry="6.5" fill="rgba(15,23,42,0.22)" filter="url(#mmShadow)" />
          <rect x="323" y="194" width="7" height="28" rx="3" fill="#334155" />
          <rect x="333" y="194" width="7" height="28" rx="3" fill="#1E293B" />
          <rect x="317" y="158" width="30" height="38" rx="9" fill="#F59E0B" />
          <circle cx="332" cy="143" r="13" fill="#FDBA74" />
          <path d="M 319 141 Q 332 126 345 141 Q 340 133 324 133 Z" fill="#1E293B" />
        </g>

        <g className="bubble-in">
          <rect x="170" y="190" width="188" height="32" rx="11" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <text x="264" y="210" textAnchor="middle" fill="#111827" fontSize="10" fontWeight="800">
            Ketuk semua barang untuk scan!
          </text>
        </g>
      </svg>
    </div>
  );
};
