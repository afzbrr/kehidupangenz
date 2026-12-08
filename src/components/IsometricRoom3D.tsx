import React, { useMemo, useState } from 'react';
import { getTimePeriod } from '../engine';
import type { GameState } from '../types';

export type RoomObjectId = 'kasur' | 'meja' | 'kulkas' | 'pintu' | 'jendela' | 'kucing';

interface IsometricRoom3DProps {
  state: GameState;
  onSelectObject?: (obj: RoomObjectId) => void;
  levelOverride?: number;
  previewMode?: boolean;
}

// Generous isometric viewport bounds so walls, ceiling, floor, and furniture NEVER crop
const OX = 230;
const OY = 152;
const SX = 14.5;
const SY = 8.4;
const SZ = 14.6;

function iso(u: number, v: number, z = 0): [number, number] {
  return [
    Number((OX + (u - v) * SX).toFixed(1)),
    Number((OY + (u + v) * SY - z * SZ).toFixed(1)),
  ];
}

function pts(coords: [number, number][]): string {
  return coords.map(([x, y]) => `${x},${y}`).join(' ');
}

interface BoxProps {
  u0: number;
  u1: number;
  v0: number;
  v1: number;
  z0: number;
  z1: number;
  top: string;
  left: string;
  right: string;
  stroke?: string;
  strokeWidth?: number;
}

const IsoBox: React.FC<BoxProps> = ({
  u0,
  u1,
  v0,
  v1,
  z0,
  z1,
  top,
  left,
  right,
  stroke = 'rgba(0,0,0,0.06)',
  strokeWidth = 0.6,
}) => {
  const topPts = pts([
    iso(u0, v0, z1),
    iso(u1, v0, z1),
    iso(u1, v1, z1),
    iso(u0, v1, z1),
  ]);
  const leftPts = pts([
    iso(u0, v1, z1),
    iso(u1, v1, z1),
    iso(u1, v1, z0),
    iso(u0, v1, z0),
  ]);
  const rightPts = pts([
    iso(u1, v0, z1),
    iso(u1, v1, z1),
    iso(u1, v1, z0),
    iso(u1, v0, z0),
  ]);

  return (
    <g>
      <polygon points={leftPts} fill={left} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
      <polygon points={rightPts} fill={right} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
      <polygon points={topPts} fill={top} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
    </g>
  );
};

export const IsometricRoom3D: React.FC<IsometricRoom3DProps> = ({
  state,
  onSelectObject,
  levelOverride,
  previewMode = false,
}) => {
  const [bedBounceKey, setBedBounceKey] = useState(0);
  const [fridgeOpen, setFridgeOpen] = useState(false);
  const [doorOpen, setDoorOpen] = useState(false);
  const [bubble, setBubble] = useState<{ text: string; x: number; y: number } | null>(null);

  const lvl = levelOverride ?? state.housingLevel;
  const period = getTimePeriod(state.minuteOfDay);
  const isNight = period === 'MALEM' || period === 'TIDUR';
  const isSunset = period === 'SORE';
  const hasDecor = (id: string) => state.ownedDecor.includes(id);

  // Room dimensions scale visibly across Levels 1..5 while staying inside viewBox
  const uMax = lvl === 1 ? 9.6 : lvl === 2 ? 10.6 : lvl === 3 ? 11.2 : lvl === 4 ? 11.6 : 12.0;
  const vMax = lvl === 1 ? 9.6 : lvl === 2 ? 10.6 : lvl === 3 ? 11.2 : lvl === 4 ? 11.6 : 12.0;
  const wallH = lvl >= 5 ? 6.8 : lvl >= 3 ? 6.2 : 5.8;

  const clockAngles = useMemo(() => {
    const mins = ((state.minuteOfDay % 720) + 720) % 720;
    const hourDeg = (mins / 720) * 360 - 90;
    const minDeg = ((state.minuteOfDay % 60) / 60) * 360 - 90;
    return { hourDeg, minDeg };
  }, [state.minuteOfDay]);

  const showBubble = (text: string, x: number, y: number) => {
    if (previewMode) return;
    setBubble({ text, x, y });
    setTimeout(() => {
      setBubble((cur) => (cur?.text === text ? null : cur));
    }, 2400);
  };

  const handleTap = (obj: RoomObjectId) => {
    if (previewMode || !onSelectObject) return;
    if (obj === 'kasur') {
      setBedBounceKey((k) => k + 1);
      const [bx, by] = iso(2.3, 4.3, 2.3);
      showBubble('Kasur · Tidur / Rebahan', bx, by);
    } else if (obj === 'meja') {
      const [bx, by] = iso(5.8, 1.8, 3.2);
      showBubble('Meja Kerja · Cas HP', bx, by);
    } else if (obj === 'kulkas') {
      setFridgeOpen(true);
      setTimeout(() => setFridgeOpen(false), 1800);
      const [bx, by] = iso(8.6, 3.2, 3.4);
      const label =
        state.fridgeFoodCount > 0
          ? `Kulkas · Ada ${state.fridgeFoodCount} porsi`
          : 'Kulkas · Kosong';
      showBubble(label, bx, by);
    } else if (obj === 'pintu') {
      setDoorOpen(true);
      setTimeout(() => setDoorOpen(false), 1600);
      const [bx, by] = iso(7.8, 0.8, 4.9);
      showBubble('Pintu · Keluar ke Warung', bx, by);
    } else if (obj === 'jendela') {
      const [bx, by] = iso(0.5, 4.2, 5.2);
      showBubble('Jendela · Lihat keluar', bx, by);
    } else if (obj === 'kucing') {
      const [bx, by] = iso(5.2, 6.2, 1.4);
      showBubble('Kucing Kos · Meow~', bx, by);
    }
    onSelectObject(obj);
  };

  // Level-specific wall & floor styling
  const wallLeftColor = isNight
    ? '#2E3B59'
    : lvl === 2
      ? '#DCEFE2' // Sage green walls for Level 2
      : lvl >= 3
        ? '#F8FAFC' // Crisp modern white for Studio/Apartemen/House
        : '#F5E8D3'; // Plain cream for Level 1

  const wallRightColor = isNight
    ? '#25304A'
    : lvl === 2
      ? '#C8E3D0'
      : lvl >= 3
        ? '#E2E8F0'
        : '#E8D5B8';

  const floorFill = isNight
    ? lvl >= 3
      ? '#475569'
      : '#5C422E'
    : lvl === 1
      ? '#C99865' // Kusam wood Level 1
      : lvl === 2
        ? '#E8C592' // Bright polished wood Level 2
        : '#F1F5F9'; // Shiny white marble for Level 3-5

  const skyFill = isNight
    ? 'url(#skyNight)'
    : isSunset
      ? 'url(#skySunset)'
      : 'url(#skyDay)';

  return (
    <div
      className={`relative w-full rounded-3xl overflow-visible ${
        previewMode
          ? 'bg-[#FAF3E8]'
          : 'pt-5 pb-2.5 px-1 bg-gradient-to-b from-[#FAF3E8] to-[#EFE2CE] shadow-[0_12px_32px_rgba(120,85,45,0.14)] min-h-[360px] flex items-center justify-center'
      }`}
    >
      <svg
        viewBox="0 0 460 400"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block select-none"
        style={{
          objectFit: 'contain',
          transform: previewMode ? 'scale(0.95)' : 'scale(0.9)',
          transformOrigin: 'center center',
        }}
        role="img"
        aria-label={`Kamar Level ${lvl} 3D Isometrik`}
      >
        <defs>
          <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" />
          </filter>
          <linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#BAE6FD" />
          </linearGradient>
          <linearGradient id="skySunset" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="55%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#FDE047" />
          </linearGradient>
          <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
          <linearGradient id="sunBeam" x1="0" y1="0" x2="1" y2="1">
            <stop
              offset="0%"
              stopColor={isNight ? '#93C5FD' : isSunset ? '#FDBA74' : '#FEF08A'}
              stopOpacity={isNight ? '0.2' : lvl >= 2 ? '0.46' : '0.32'}
            />
            <stop offset="100%" stopColor="#FEF9C3" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="warmLampPool" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FDE047" stopOpacity={isNight ? '0.7' : '0.32'} />
            <stop offset="55%" stopColor="#FBBF24" stopOpacity={isNight ? '0.28' : '0.08'} />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* LEVEL 5 FRONT GARDEN & FENCE OUTSIDE */}
        {lvl >= 5 && (
          <g>
            <polygon
              points={pts([
                iso(0, vMax, -0.05),
                iso(uMax + 1.2, vMax, -0.05),
                iso(uMax + 1.2, vMax + 2.0, -0.05),
                iso(0, vMax + 2.0, -0.05),
              ])}
              fill="#86EFAC"
            />
            {/* Front Fence Posts */}
            {[1, 3, 5, 7, 9, 11].map((fx) => (
              <IsoBox
                key={fx}
                u0={fx}
                u1={fx + 0.3}
                v0={vMax + 1.65}
                v1={vMax + 1.9}
                z0={0}
                z1={1.1}
                top="#FFFFFF"
                left="#E2E8F0"
                right="#CBD5E1"
              />
            ))}
            {/* Garden Bush */}
            {(() => {
              const [gx, gy] = iso(2.4, vMax + 1.0, 0.4);
              return <ellipse cx={gx} cy={gy} rx="14" ry="9" fill="#22C55E" />;
            })()}
          </g>
        )}

        {/* 1. 3D FLOOR SLAB & WALLS */}
        <polygon
          points={pts([
            iso(0, vMax, 0),
            iso(uMax, vMax, 0),
            iso(uMax, vMax, -0.6),
            iso(0, vMax, -0.6),
          ])}
          fill={lvl >= 3 ? '#94A3B8' : '#A4713E'}
        />
        <polygon
          points={pts([
            iso(uMax, 0, 0),
            iso(uMax, vMax, 0),
            iso(uMax, vMax, -0.6),
            iso(uMax, 0, -0.6),
          ])}
          fill={lvl >= 3 ? '#64748B' : '#85582C'}
        />
        <polygon
          points={pts([
            iso(0, 0, 0),
            iso(uMax, 0, 0),
            iso(uMax, vMax, 0),
            iso(0, vMax, 0),
          ])}
          fill={floorFill}
        />

        {/* Wood planks or Marble tiles */}
        {Array.from({ length: Math.floor(vMax) - 1 }).map((_, idx) => {
          const vLine = idx + 1;
          const [x1, y1] = iso(0, vLine, 0);
          const [x2, y2] = iso(uMax, vLine, 0);
          return (
            <line
              key={vLine}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={lvl >= 3 ? 'rgba(148,163,184,0.22)' : 'rgba(120,75,35,0.2)'}
              strokeWidth="0.9"
            />
          );
        })}

        {/* Left Wall + Top Rim */}
        <polygon
          points={pts([iso(0, 0, wallH), iso(0, vMax, wallH), iso(0, vMax, 0), iso(0, 0, 0)])}
          fill={wallLeftColor}
        />
        <polygon
          points={pts([iso(-0.28, 0, wallH), iso(0, 0, wallH), iso(0, vMax, wallH), iso(-0.28, vMax, wallH)])}
          fill="#CBD5E1"
        />

        {/* Right Wall + Top Rim */}
        <polygon
          points={pts([iso(0, 0, wallH), iso(uMax, 0, wallH), iso(uMax, 0, 0), iso(0, 0, 0)])}
          fill={wallRightColor}
        />
        <polygon
          points={pts([iso(0, -0.28, wallH), iso(uMax, -0.28, wallH), iso(uMax, 0, wallH), iso(0, 0, wallH)])}
          fill="#CBD5E1"
        />

        {/* Level 1 subtle wall stain */}
        {lvl === 1 && !isNight && (
          <ellipse
            cx={iso(0.05, 8.2, 2.0)[0]}
            cy={iso(0.05, 8.2, 2.0)[1]}
            rx="10"
            ry="6"
            fill="rgba(161, 128, 92, 0.22)"
          />
        )}

        {/* 2. WINDOW (Small Kos Window Lv1-2 vs PANORAMIC Skyline Window Lv3-5) */}
        <g className={previewMode ? '' : 'cursor-pointer'} onClick={() => handleTap('jendela')}>
          {(() => {
            const winV0 = lvl >= 3 ? 1.4 : 2.1;
            const winV1 = lvl >= 3 ? 7.6 : 5.8;
            const winZ0 = lvl >= 3 ? 1.7 : 2.1;
            const winZ1 = lvl >= 3 ? 5.2 : 4.7;
            return (
              <>
                <polygon
                  points={pts([
                    iso(0, winV0 - 0.15, winZ1 + 0.15),
                    iso(0, winV1 + 0.15, winZ1 + 0.15),
                    iso(0, winV1 + 0.15, winZ0 - 0.15),
                    iso(0, winV0 - 0.15, winZ0 - 0.15),
                  ])}
                  fill={lvl >= 3 ? '#334155' : '#8B5A2B'}
                />
                <polygon
                  points={pts([
                    iso(0.05, winV0, winZ1),
                    iso(0.05, winV1, winZ1),
                    iso(0.05, winV1, winZ0),
                    iso(0.05, winV0, winZ0),
                  ])}
                  fill={skyFill}
                />
                {/* Panoramic city buildings outside window for Lv 3-5 */}
                {lvl >= 3 && (
                  <g opacity="0.72">
                    <polygon
                      points={pts([
                        iso(0.07, 2.2, 3.6),
                        iso(0.07, 3.3, 3.6),
                        iso(0.07, 3.3, winZ0),
                        iso(0.07, 2.2, winZ0),
                      ])}
                      fill={isNight ? '#0F172A' : '#64748B'}
                    />
                    <polygon
                      points={pts([
                        iso(0.07, 3.8, 4.3),
                        iso(0.07, 5.1, 4.3),
                        iso(0.07, 5.1, winZ0),
                        iso(0.07, 3.8, winZ0),
                      ])}
                      fill={isNight ? '#1E293B' : '#94A3B8'}
                    />
                    <polygon
                      points={pts([
                        iso(0.07, 5.6, 3.3),
                        iso(0.07, 6.8, 3.3),
                        iso(0.07, 6.8, winZ0),
                        iso(0.07, 5.6, winZ0),
                      ])}
                      fill={isNight ? '#0F172A' : '#475569'}
                    />
                  </g>
                )}
                {/* Sun / Moon */}
                {isNight ? (
                  <circle cx={iso(0.09, 3.1, 4.1)[0]} cy={iso(0.09, 3.1, 4.1)[1]} r="5.5" fill="#FEF08A" />
                ) : (
                  <g>
                    <circle cx={iso(0.09, 3.1, 4.1)[0]} cy={iso(0.09, 3.1, 4.1)[1]} r="6" fill={isSunset ? '#FDBA74' : '#FEF08A'} />
                  </g>
                )}
                {/* Curtains */}
                <g className="anim-sway">
                  <polygon
                    points={pts([
                      iso(0.12, winV0 - 0.1, winZ1 + 0.1),
                      iso(0.12, winV0 + 0.7, winZ1 + 0.1),
                      iso(0.16, winV0 + 0.55, winZ0),
                      iso(0.14, winV0 - 0.05, winZ0),
                    ])}
                    fill={lvl >= 2 ? '#A7F3D0' : '#FDE68A'}
                  />
                </g>
              </>
            );
          })()}
        </g>

        {/* Volumetric Sunlight */}
        <polygon
          points={pts([
            iso(0.1, 2.2, 2.0),
            iso(0.1, 5.7, 2.0),
            iso(isNight ? 4.5 : 6.5, 6.4, 0.02),
            iso(isNight ? 4.5 : 6.5, 2.6, 0.02),
          ])}
          fill="url(#sunBeam)"
          className="pointer-events-none"
        />

        {/* LEVEL 2+: AC ON TOP WALL + HANGING PENDANT LAMP + BOOKSHELF */}
        {lvl >= 2 && (
          <g>
            {/* AC 3D */}
            <IsoBox u0={3.2} u1={5.5} v0={0} v1={0.5} z0={4.3} z1={5.0} top="#FFFFFF" left="#E2E8F0" right="#CBD5E1" />
            {/* Cool air shimmer */}
            <line x1={iso(4.0, 0.55, 4.1)[0]} y1={iso(4.0, 0.55, 4.1)[1]} x2={iso(4.0, 1.0, 3.7)[0]} y2={iso(4.0, 1.0, 3.7)[1]} stroke="#BAE6FD" strokeWidth="1.3" />
            {/* Hanging Pendant Lamp */}
            {(() => {
              const [lx, ly] = iso(5.2, 5.2, 4.9);
              return (
                <g>
                  <line x1={lx} y1={ly - 22} x2={lx} y2={ly} stroke="#475569" strokeWidth="1.5" />
                  <ellipse cx={lx} cy={ly} rx="10" ry="6" fill="#FDE68A" stroke="#D97706" strokeWidth="1" />
                </g>
              );
            })()}
            {/* Corner Bookshelf 3D */}
            <IsoBox u0={0.2} u1={1.1} v0={0.2} v1={1.5} z0={0} z1={3.3} top="#B4763E" left="#8B5A2B" right="#6E441E" />
            <IsoBox u0={0.35} u1={0.9} v0={0.4} v1={1.2} z0={2.1} z1={2.6} top="#EC4899" left="#DB2777" right="#BE185D" />
          </g>
        )}

        {/* LEVEL 4 PARTITION WALL + BATHROOM DOOR */}
        {lvl >= 4 && (
          <g>
            <IsoBox u0={5.2} u1={5.45} v0={3.6} v1={7.8} z0={0} z1={4.4} top="#E2E8F0" left="#F8FAFC" right="#CBD5E1" />
            {/* Bathroom Door on Left-Back Wall */}
            <polygon
              points={pts([iso(0.04, 8.2, 4.2), iso(0.04, 9.7, 4.2), iso(0.04, 9.7, 0), iso(0.04, 8.2, 0)])}
              fill="#94A3B8"
            />
          </g>
        )}

        {/* LEVEL 5 UPPER LOFT FLOOR & STAIRCASE */}
        {lvl >= 5 && (
          <g>
            <IsoBox u0={0.2} u1={4.6} v0={0.2} v1={4.6} z0={3.3} z1={3.55} top="#E5C08D" left="#B8834F" right="#8B5A2B" />
            {/* Stairs steps */}
            {[0, 1, 2, 3].map((st) => (
              <IsoBox
                key={st}
                u0={4.6 + st * 0.45}
                u1={5.1 + st * 0.45}
                v0={1.8}
                v1={2.7}
                z0={2.5 - st * 0.65}
                z1={2.75 - st * 0.65}
                top="#D4A56D"
                left="#9C6937"
                right="#784C23"
              />
            ))}
            {/* Garage shutter door on lower right front */}
            <polygon
              points={pts([iso(uMax - 0.05, 6.2, 3.1), iso(uMax - 0.05, 8.8, 3.1), iso(uMax - 0.05, 8.8, 0), iso(uMax - 0.05, 6.2, 0)])}
              fill="#CBD5E1"
              stroke="#64748B"
              strokeWidth="1"
            />
          </g>
        )}

        {/* LEVEL 3+ BALCONY RAILING ON RIGHT & MINI KITCHEN */}
        {lvl >= 3 && (
          <g>
            {/* Mini Kitchen Counter (Stove + Sink) */}
            <IsoBox u0={8.8} u1={10.8} v0={4.6} v1={6.4} z0={0} z1={1.65} top="#F8FAFC" left="#CBD5E1" right="#94A3B8" />
            {/* Sink */}
            <IsoBox u0={9.1} u1={9.9} v0={4.9} v1={5.8} z0={1.65} z1={1.76} top="#94A3B8" left="#64748B" right="#475569" />
            {/* Stove burners */}
            <circle cx={iso(9.6, 6.0, 1.72)[0]} cy={iso(9.6, 6.0, 1.72)[1]} r="3.5" fill="#1E293B" />
            <circle cx={iso(10.3, 5.4, 1.72)[0]} cy={iso(10.3, 5.4, 1.72)[1]} r="3.5" fill="#1E293B" />
            {/* Wall TV 3D */}
            <IsoBox u0={6.8} u1={8.8} v0={0.05} v1={0.25} z0={2.5} z1={3.8} top="#334155" left="#0F172A" right="#020617" />
            {/* Balcony glass rail */}
            <polygon
              points={pts([iso(uMax - 0.1, 7.2, 1.5), iso(uMax - 0.1, vMax - 0.4, 1.5), iso(uMax - 0.1, vMax - 0.4, 0), iso(uMax - 0.1, 7.2, 0)])}
              fill="rgba(186, 230, 253, 0.45)"
              stroke="#64748B"
              strokeWidth="1.2"
            />
          </g>
        )}

        {/* WALL CLOCK WITH LIVE HANDS */}
        {(() => {
          const [cx, cy] = iso(2.2, 0.05, 4.2);
          const hx = cx + Math.cos((clockAngles.hourDeg * Math.PI) / 180) * 5;
          const hy = cy + Math.sin((clockAngles.hourDeg * Math.PI) / 180) * 5;
          const mx = cx + Math.cos((clockAngles.minDeg * Math.PI) / 180) * 7.2;
          const my = cy + Math.sin((clockAngles.minDeg * Math.PI) / 180) * 7.2;
          return (
            <g>
              <ellipse cx={cx} cy={cy} rx="10" ry="11" fill="#FFFDF9" stroke="#784722" strokeWidth="1.5" />
              <line x1={cx} y1={cy} x2={hx} y2={hy} stroke="#111827" strokeWidth="1.6" strokeLinecap="round" />
              <line x1={cx} y1={cy} x2={mx} y2={my} stroke="#EC4899" strokeWidth="1.2" strokeLinecap="round" />
              <circle cx={cx} cy={cy} r="1.4" fill="#111827" />
            </g>
          );
        })()}

        {/* 3. WOODEN DOOR */}
        <g className={previewMode ? '' : 'cursor-pointer'} onClick={() => handleTap('pintu')}>
          <polygon
            points={pts([iso(6.8, 0.02, 4.5), iso(8.8, 0.02, 4.5), iso(8.8, 0.02, 0), iso(6.8, 0.02, 0)])}
            fill="#5C3A1D"
          />
          <polygon
            points={
              doorOpen
                ? pts([iso(6.95, 0.06, 4.35), iso(8.2, 1.35, 4.35), iso(8.2, 1.35, 0.08), iso(6.95, 0.06, 0.08)])
                : pts([iso(6.95, 0.06, 4.35), iso(8.65, 0.06, 4.35), iso(8.65, 0.06, 0.05), iso(6.95, 0.06, 0.05)])
            }
            fill="#8D582A"
            stroke="#5C3A1D"
            strokeWidth="1"
          />
          <circle
            cx={(doorOpen ? iso(8.0, 1.15, 2.0) : iso(8.35, 0.1, 2.0))[0]}
            cy={(doorOpen ? iso(8.0, 1.15, 2.0) : iso(8.35, 0.1, 2.0))[1]}
            r="2.4"
            fill="#FBBF24"
          />
        </g>

        {/* 4. ROUND RUG IN CENTER */}
        {(() => {
          const [rx, ry] = iso(5.2, 6.2, 0.02);
          const rugScale = lvl >= 2 ? 1.15 : 0.92;
          return (
            <g>
              <ellipse cx={rx + 2} cy={ry + 4} rx={48 * rugScale} ry={25 * rugScale} fill="rgba(40,20,5,0.22)" filter="url(#softShadow)" />
              <ellipse
                cx={rx}
                cy={ry}
                rx={48 * rugScale}
                ry={25 * rugScale}
                fill={lvl >= 3 ? '#E0E7FF' : lvl === 2 ? '#FEF3C7' : '#E7D8C5'}
                stroke={lvl >= 2 ? '#D97757' : '#B8A58E'}
                strokeWidth="1.2"
              />
            </g>
          );
        })()}

        {/* LEVEL 3+ LIVING SOFA (or L-Sofa in Lv 4-5) */}
        {lvl >= 3 && (
          <g>
            <IsoBox u0={5.8} u1={8.4} v0={6.4} v1={7.8} z0={0.1} z1={0.95} top="#F472B6" left="#DB2777" right="#BE185D" />
            <IsoBox u0={5.8} u1={8.4} v0={6.4} v1={6.8} z0={0.95} z1={1.7} top="#F9A8D4" left="#EC4899" right="#DB2777" />
            {lvl >= 4 && (
              <IsoBox u0={7.6} u1={8.6} v0={7.8} v1={9.4} z0={0.1} z1={0.95} top="#F472B6" left="#DB2777" right="#BE185D" />
            )}
          </g>
        )}

        {/* 5. BED (Scales from Single Lv1 -> Double Lv2 -> Queen/King Lv3-5) */}
        <g
          key={bedBounceKey}
          className={`${previewMode ? '' : 'cursor-pointer'} ${bedBounceKey > 0 ? 'anim-bed-bounce' : ''}`}
          onClick={() => handleTap('kasur')}
        >
          {(() => {
            const bU1 = lvl === 1 ? 3.2 : lvl === 2 ? 4.2 : 4.6;
            const bV1 = lvl === 1 ? 6.2 : 6.8;
            const zBase = lvl >= 5 ? 3.55 : 0; // Loft upstairs on Lv5!
            return (
              <g>
                <polygon
                  points={pts([
                    iso(0.45, 2.1, zBase + 0.02),
                    iso(bU1 + 0.3, 2.1, zBase + 0.02),
                    iso(bU1 + 0.3, bV1 + 0.2, zBase + 0.02),
                    iso(0.45, bV1 + 0.2, zBase + 0.02),
                  ])}
                  fill="rgba(35,18,5,0.28)"
                  filter="url(#softShadow)"
                />
                <IsoBox u0={0.4} u1={bU1} v0={2.0} v1={bV1} z0={zBase + 0.15} z1={zBase + 0.68} top="#B6804B" left="#8B5A2B" right="#6E441E" />
                <IsoBox u0={0.4} u1={bU1} v0={2.0} v1={2.35} z0={zBase + 0.68} z1={zBase + 1.9} top="#C6915B" left="#9C6937" right="#784C23" />
                <IsoBox u0={0.5} u1={bU1 - 0.1} v0={2.35} v1={bV1 - 0.1} z0={zBase + 0.68} z1={zBase + 1.2} top="#FFFDF8" left="#E5E0D8" right="#D5CFC4" />
                {/* Blanket */}
                <IsoBox
                  u0={0.5}
                  u1={bU1 - 0.04}
                  v0={3.6}
                  v1={bV1}
                  z0={zBase + 0.78}
                  z1={zBase + (lvl >= 2 ? 1.36 : 1.26)}
                  top={lvl >= 3 ? '#93C5FD' : lvl === 2 || hasDecor('kasur_tebal') ? '#6EE7B7' : '#CBD5E1'}
                  left={lvl >= 3 ? '#3B82F6' : lvl === 2 || hasDecor('kasur_tebal') ? '#10B981' : '#94A3B8'}
                  right={lvl >= 3 ? '#2563EB' : lvl === 2 || hasDecor('kasur_tebal') ? '#059669' : '#64748B'}
                />
                {/* 1 pillow Lv1, 2 pillows Lv2+ */}
                <IsoBox u0={0.85} u1={2.05} v0={2.5} v1={3.3} z0={zBase + 1.2} z1={zBase + 1.56} top="#FFFFFF" left="#E2E8F0" right="#CBD5E1" />
                {lvl >= 2 && (
                  <IsoBox u0={2.35} u1={3.65} v0={2.5} v1={3.3} z0={zBase + 1.2} z1={zBase + 1.56} top="#FFFFFF" left="#E2E8F0" right="#CBD5E1" />
                )}
              </g>
            );
          })()}
        </g>

        {/* 6. STUDY DESK + LAPTOP/DUAL MONITORS + CHARGER + PULSING LAMP + CHAIR (Lv2+) */}
        <g className={previewMode ? '' : 'cursor-pointer'} onClick={() => handleTap('meja')}>
          {(() => {
            const dU0 = lvl >= 2 ? 4.4 : 4.5;
            const dU1 = lvl >= 3 ? 7.6 : lvl === 2 ? 7.2 : 6.7;
            return (
              <g>
                <polygon
                  points={pts([iso(dU0, 1.1, 0.02), iso(dU1, 1.1, 0.02), iso(dU1, 2.9, 0.02), iso(dU0, 2.9, 0.02)])}
                  fill="rgba(35,18,5,0.25)"
                  filter="url(#softShadow)"
                />
                {/* Desk Legs */}
                <IsoBox u0={dU0} u1={dU0 + 0.25} v0={1.0} v1={1.25} z0={0} z1={1.5} top="#9C6937" left="#784C23" right="#5E3A18" />
                <IsoBox u0={dU1 - 0.25} u1={dU1} v0={1.0} v1={1.25} z0={0} z1={1.5} top="#9C6937" left="#784C23" right="#5E3A18" />
                <IsoBox u0={dU0} u1={dU0 + 0.25} v0={2.45} v1={2.7} z0={0} z1={1.5} top="#9C6937" left="#784C23" right="#5E3A18" />
                <IsoBox u0={dU1 - 0.25} u1={dU1} v0={2.45} v1={2.7} z0={0} z1={1.5} top="#9C6937" left="#784C23" right="#5E3A18" />

                <IsoBox u0={dU0 - 0.1} u1={dU1} v0={0.9} v1={2.75} z0={1.5} z1={1.74} top="#DFB37B" left="#B8834F" right="#916236" />

                {/* Chair 3D for Lv2+ */}
                {lvl >= 2 && (
                  <g>
                    <IsoBox u0={5.3} u1={6.2} v0={2.8} v1={3.6} z0={0.85} z1={1.05} top="#334155" left="#1E293B" right="#0F172A" />
                    <IsoBox u0={5.3} u1={6.2} v0={3.4} v1={3.65} z0={1.05} z1={2.0} top="#475569" left="#334155" right="#1E293B" />
                  </g>
                )}

                {/* Laptop (Lv1-2) OR Dual-Monitor Setup (Lv3+) */}
                {lvl >= 3 ? (
                  <g>
                    <polygon
                      points={pts([iso(5.0, 1.35, 2.75), iso(6.0, 1.35, 2.75), iso(6.0, 1.45, 1.85), iso(5.0, 1.45, 1.85)])}
                      fill="#38BDF8"
                      stroke="#1E293B"
                      strokeWidth="1.6"
                    />
                    <polygon
                      points={pts([iso(6.2, 1.35, 2.75), iso(7.2, 1.35, 2.75), iso(7.2, 1.45, 1.85), iso(6.2, 1.45, 1.85)])}
                      fill="#818CF8"
                      stroke="#1E293B"
                      strokeWidth="1.6"
                    />
                  </g>
                ) : (
                  <g>
                    <IsoBox u0={5.0} u1={6.0} v0={1.45} v1={2.2} z0={1.74} z1={1.84} top={lvl >= 2 ? '#E2E8F0' : '#94A3B8'} left="#64748B" right="#475569" />
                    <polygon
                      points={pts([iso(5.0, 1.45, 2.6), iso(6.0, 1.45, 2.6), iso(6.0, 1.55, 1.84), iso(5.0, 1.55, 1.84)])}
                      fill="#38BDF8"
                      stroke="#334155"
                      strokeWidth="1.5"
                    />
                  </g>
                )}

                {/* Lamp + Glow */}
                {(() => {
                  const [lx, ly] = iso(4.7, 1.35, 2.6);
                  return (
                    <g>
                      <circle cx={lx} cy={ly + 14} r={isNight ? 46 : 24} fill="url(#warmLampPool)" className="anim-lamp pointer-events-none" />
                      <IsoBox u0={4.55} u1={4.85} v0={1.2} v1={1.5} z0={1.74} z1={2.4} top="#FBBF24" left="#D97706" right="#B45309" />
                      <ellipse cx={lx} cy={ly} rx="6.5" ry="4" fill="#FEF08A" />
                    </g>
                  );
                })()}
              </g>
            );
          })()}
        </g>

        {/* 7. STANDING FAN (Only Lv 1) */}
        {lvl === 1 && (
          <g>
            {(() => {
              const [fx, fy] = iso(3.8, 1.15, 2.5);
              const [bx, by] = iso(3.8, 1.15, 0.15);
              return (
                <g>
                  <ellipse cx={bx} cy={by} rx="9" ry="5" fill="#94A3B8" />
                  <line x1={bx} y1={by} x2={fx} y2={fy} stroke="#64748B" strokeWidth="2.4" />
                  <circle cx={fx} cy={fy} r="11" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.4" />
                  <g className="anim-spin" style={{ transformOrigin: `${fx}px ${fy}px` }}>
                    <ellipse cx={fx} cy={fy - 4.5} rx="2.2" ry="4.5" fill="#84CC16" />
                    <ellipse cx={fx + 4} cy={fy + 3} rx="4.5" ry="2.2" fill="#84CC16" />
                    <ellipse cx={fx - 4} cy={fy + 3} rx="4.5" ry="2.2" fill="#84CC16" />
                  </g>
                </g>
              );
            })()}
          </g>
        )}

        {/* 8. FRIDGE (Mini Lv1 -> 2-Door Fridge Lv2+) */}
        <g className={previewMode ? '' : 'cursor-pointer'} onClick={() => handleTap('kulkas')}>
          {(() => {
            const fZ1 = lvl >= 3 ? 3.7 : lvl === 2 ? 3.4 : 2.8;
            const fTop = lvl >= 2 ? '#FFFFFF' : '#F8FAFC';
            const fLeft = fridgeOpen ? '#BAE6FD' : lvl >= 2 ? '#E0F2FE' : '#E2E8F0';
            return (
              <g>
                <polygon
                  points={pts([iso(7.8, 1.85, 0.02), iso(9.5, 1.85, 0.02), iso(9.5, 3.45, 0.02), iso(7.8, 3.45, 0.02)])}
                  fill="rgba(35,18,5,0.28)"
                  filter="url(#softShadow)"
                />
                <IsoBox u0={7.8} u1={9.4} v0={1.8} v1={3.3} z0={0.1} z1={fZ1} top={fTop} left={fLeft} right="#CBD5E1" />
                {fridgeOpen ? (
                  <polygon
                    points={pts([iso(7.8, 3.3, fZ1 - 0.1), iso(6.7, 4.1, fZ1 - 0.1), iso(6.7, 4.1, 0.16), iso(7.8, 3.3, 0.16)])}
                    fill="#F1F5F9"
                    stroke="#94A3B8"
                    strokeWidth="1.2"
                  />
                ) : (
                  <g>
                    <line
                      x1={iso(7.8, 3.32, fZ1 * 0.66)[0]}
                      y1={iso(7.8, 3.32, fZ1 * 0.66)[1]}
                      x2={iso(9.4, 3.32, fZ1 * 0.66)[0]}
                      y2={iso(9.4, 3.32, fZ1 * 0.66)[1]}
                      stroke="#94A3B8"
                      strokeWidth="1.1"
                    />
                    <rect
                      x={iso(8.7, 3.34, 1.7)[0] - 4}
                      y={iso(8.7, 3.34, 1.7)[1]}
                      width="8"
                      height="8"
                      rx="1"
                      fill={state.fridgeHasSecretNote ? '#FDE047' : '#FEF3C7'}
                      className={state.fridgeHasSecretNote ? 'anim-lamp' : ''}
                    />
                  </g>
                )}
              </g>
            );
          })()}
        </g>

        {/* 9. SWAYING CORNER PLANT (Bigger in Lv2+) */}
        <g>
          {(() => {
            const [px, py] = iso(0.95, 8.6, 0.45);
            const scaleLeaf = lvl >= 2 ? 1.3 : 1;
            return (
              <g>
                <ellipse cx={px} cy={py + 9} rx={11 * scaleLeaf} ry={6 * scaleLeaf} fill="rgba(35,18,5,0.24)" filter="url(#softShadow)" />
                <path d={`M ${px - 9} ${py - 2} L ${px + 9} ${py - 2} L ${px + 6.5} ${py + 10} L ${px - 6.5} ${py + 10} Z`} fill="#C2410C" />
                <ellipse cx={px} cy={py - 2} rx="9.5" ry="4" fill="#EA580C" />
                <g className="anim-sway-leaf">
                  <ellipse cx={px - 7} cy={py - 11 * scaleLeaf} rx={4 * scaleLeaf} ry={9 * scaleLeaf} transform={`rotate(-25 ${px - 7} ${py - 11})`} fill="#22C55E" />
                  <ellipse cx={px + 7} cy={py - 11 * scaleLeaf} rx={4 * scaleLeaf} ry={9 * scaleLeaf} transform={`rotate(25 ${px + 7} ${py - 11})`} fill="#16A34A" />
                  <ellipse cx={px} cy={py - 14 * scaleLeaf} rx={4.2 * scaleLeaf} ry={10 * scaleLeaf} fill="#4ADE80" />
                </g>
              </g>
            );
          })()}
        </g>

        {/* 10. BREATHING CAT ON RUG (hidden only if temporarily taken home in Plot Twist 2) */}
        {state.catAwayUntilDay <= state.day && (
          <g className={previewMode ? '' : 'cursor-pointer'} onClick={() => handleTap('kucing')}>
            {(() => {
              const [cx, cy] = iso(5.2, 6.2, 0.25);
              return (
                <g>
                  <ellipse cx={cx + 1} cy={cy + 6} rx="12" ry="6" fill="rgba(0,0,0,0.22)" />
                  <path
                    d={`M ${cx + 8} ${cy + 2} Q ${cx + 18} ${cy - 4} ${cx + 21} ${cy + 3}`}
                    fill="none"
                    stroke="#EA580C"
                    strokeWidth="4"
                    strokeLinecap="round"
                    className="anim-tail"
                  />
                  <g className="anim-breathe">
                    <ellipse cx={cx} cy={cy} rx="11" ry="7.5" fill="#FB923C" />
                    <circle cx={cx - 8} cy={cy - 4} r="6.5" fill="#FDBA74" />
                    <polygon points={`${cx - 13},${cy - 8} ${cx - 10},${cy - 14} ${cx - 7},${cy - 9}`} fill="#EA580C" />
                    <polygon points={`${cx - 7},${cy - 9} ${cx - 4},${cy - 14} ${cx - 2},${cy - 8}`} fill="#EA580C" />
                  </g>
                </g>
              );
            })()}
          </g>
        )}

        {/* 11. TEMPORARY SPEECH BUBBLE ONLY ON TAP */}
        {bubble && !previewMode && (
          <g className="pointer-events-none bubble-in">
            <rect
              x={Math.max(16, Math.min(280, bubble.x - 80))}
              y={Math.max(16, bubble.y - 34)}
              width="160"
              height="26"
              rx="10"
              fill="#111827"
              opacity="0.92"
            />
            <text
              x={Math.max(16, Math.min(280, bubble.x - 80)) + 80}
              y={Math.max(16, bubble.y - 34) + 16.5}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="10.5"
              fontWeight="700"
            >
              {bubble.text}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
