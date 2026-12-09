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

const OX = 240;
const OY = 162;
const SX = 13.3;
const SY = 7.65;
const SZ = 13.3;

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
  stroke = 'rgba(15,23,42,0.1)',
  strokeWidth = 0.55,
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
      <polygon
        points={leftPts}
        fill={left}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <polygon
        points={rightPts}
        fill={right}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <polygon
        points={topPts}
        fill={top}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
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
  const [bubble, setBubble] = useState<{ text: string; x: number; y: number } | null>(
    null
  );

  const lvl = levelOverride ?? state.housingLevel;
  const period = getTimePeriod(state.minuteOfDay);
  const isNight = period === 'MALEM' || period === 'TIDUR';
  const isSunset = period === 'SORE';
  const hasDecor = (id: string) => state.ownedDecor.includes(id);

  // Room dimensions scale visibly across Levels 1..5
  const uMax =
    lvl === 1 ? 8.0 : lvl === 2 ? 9.4 : lvl === 3 ? 10.4 : lvl === 4 ? 11.4 : 12.0;
  const vMax =
    lvl === 1 ? 8.0 : lvl === 2 ? 9.4 : lvl === 3 ? 10.4 : lvl === 4 ? 11.4 : 12.0;
  const wallH =
    lvl === 1 ? 5.2 : lvl === 2 ? 5.8 : lvl === 3 ? 6.4 : lvl === 4 ? 6.9 : 8.1;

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
      const [bx, by] = iso(2.1, 3.6, lvl >= 5 ? 5.8 : 2.3);
      showBubble('Kasur · Tidur / Rebahan', bx, by);
    } else if (obj === 'meja') {
      const [bx, by] = iso(lvl >= 3 ? 5.8 : 4.8, 1.5, 3.0);
      showBubble('Meja Kerja · Cas HP', bx, by);
    } else if (obj === 'kulkas') {
      setFridgeOpen(true);
      setTimeout(() => setFridgeOpen(false), 1800);
      const [bx, by] = iso(uMax - 1.0, 2.5, 3.5);
      const label =
        state.fridgeFoodCount > 0
          ? `Kulkas · Ada ${state.fridgeFoodCount} porsi`
          : 'Kulkas · Kosong';
      showBubble(label, bx, by);
    } else if (obj === 'pintu') {
      setDoorOpen(true);
      setTimeout(() => setDoorOpen(false), 1600);
      const [bx, by] = iso(uMax - 1.9, 0.5, 4.6);
      showBubble('Pintu · Keluar ke Warung', bx, by);
    } else if (obj === 'jendela') {
      const [bx, by] = iso(0.4, 3.8, lvl >= 5 ? 6.0 : 4.8);
      showBubble('Jendela · Lihat keluar', bx, by);
    } else if (obj === 'kucing') {
      const [bx, by] = iso(catU, catV, 1.4);
      showBubble('Kucing Kos · Meow~', bx, by);
    }
    onSelectObject(obj);
  };

  // Architectural wall & floor palettes per tier
  const wallLeftColor = isNight
    ? '#25314B'
    : lvl === 1
      ? '#FFF7EC'
      : lvl === 2
        ? '#ECFDF5'
        : lvl === 3
          ? '#F8FAFC'
          : lvl === 4
            ? '#FFFDF9'
            : '#F8FAFC';

  const wallRightColor = isNight
    ? '#1D273C'
    : lvl === 1
      ? '#F2E3CE'
      : lvl === 2
        ? '#D5EBDD'
        : lvl === 3
          ? '#E2E8F0'
          : lvl === 4
            ? '#F0E8DC'
            : '#E2E8F0';

  const floorFill = isNight
    ? lvl >= 3
      ? '#334155'
      : '#4B3624'
    : lvl === 1
      ? '#D6A673'
      : lvl === 2
        ? '#E7C18B'
        : lvl === 3
          ? '#F1F5F9'
          : lvl === 4
            ? '#FAF5EE'
            : '#F4EFE6';

  const skyFill = isNight
    ? 'url(#skyNight)'
    : isSunset
      ? 'url(#skySunset)'
      : 'url(#skyDay)';

  // Key furniture anchors tuned cleanly per tier
  const doorU0 = lvl === 1 ? 6.0 : lvl === 2 ? 6.9 : lvl === 3 ? 7.6 : lvl === 4 ? 8.3 : 8.6;
  const doorU1 = lvl === 1 ? 7.55 : lvl === 2 ? 8.65 : lvl === 3 ? 9.35 : lvl === 4 ? 10.1 : 10.7;
  const deskU0 = lvl === 1 ? 3.2 : lvl === 2 ? 3.85 : lvl === 3 ? 4.3 : lvl === 4 ? 5.15 : 5.3;
  const deskU1 = lvl === 1 ? 5.45 : lvl === 2 ? 6.45 : lvl === 3 ? 7.1 : lvl === 4 ? 7.85 : 8.1;
  const fridgeU0 = lvl === 1 ? 6.5 : lvl === 2 ? 7.8 : lvl === 3 ? 8.5 : lvl === 4 ? 9.6 : 10.3;
  const fridgeU1 = lvl === 1 ? 7.7 : lvl === 2 ? 9.1 : lvl === 3 ? 10.0 : lvl === 4 ? 11.1 : 11.75;
  const catU = lvl >= 4 ? 6.1 : lvl === 3 ? 2.7 : lvl === 2 ? 4.6 : 4.4;
  const catV = lvl >= 4 ? 9.6 : lvl === 3 ? 7.8 : lvl === 2 ? 6.0 : 5.4;

  // Tight per-level camera viewBox so the 3D room/house fills 92%+ of the mobile card cleanly
  const vb =
    lvl === 1
      ? { x: 114, y: 78, w: 252, h: 232 }
      : lvl === 2
        ? { x: 100, y: 70, w: 280, h: 262 }
        : lvl === 3
          ? { x: 86, y: 62, w: 308, h: 286 }
          : lvl === 4
            ? { x: 72, y: 54, w: 336, h: 310 }
            : { x: 38, y: 40, w: 388, h: 354 };

  return (
    <div
      className={`relative w-full rounded-3xl overflow-hidden ${
        previewMode
          ? 'bg-gradient-to-b from-[#FAF5EC] to-[#F2E6D4] p-1'
          : 'p-1.5 bg-gradient-to-b from-[#FBF6EE] via-[#F4EAD9] to-[#EADBC4] shadow-[0_12px_32px_rgba(120,85,45,0.16)] flex items-center justify-center'
      }`}
    >
      <svg
        viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`Rumah Level ${lvl} 3D Isometrik`}
      >
        <defs>
          <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" />
          </filter>
          <filter id="plinthShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6.5" />
          </filter>
          <linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
          <linearGradient id="skySunset" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6D28D9" />
            <stop offset="55%" stopColor="#FB7185" />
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
              stopOpacity={isNight ? '0.18' : lvl >= 2 ? '0.42' : '0.3'}
            />
            <stop offset="100%" stopColor="#FEF9C3" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="warmLampPool" cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor="#FDE047"
              stopOpacity={isNight ? '0.72' : '0.3'}
            />
            <stop
              offset="55%"
              stopColor="#FBBF24"
              stopOpacity={isNight ? '0.26' : '0.08'}
            />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground Ambient Diorama Shadow */}
        <polygon
          points={pts([
            iso(0.2, 0.2, -0.85),
            iso(uMax + (lvl >= 5 ? 0.9 : 0.35), 0.2, -0.85),
            iso(uMax + (lvl >= 5 ? 0.9 : 0.35), vMax + (lvl >= 5 ? 2.2 : 0.35), -0.85),
            iso(0.2, vMax + (lvl >= 5 ? 2.2 : 0.35), -0.85),
          ])}
          fill="rgba(30,20,10,0.22)"
          filter="url(#plinthShadow)"
        />

        {/* LEVEL 5: FRONT LANDSCAPED GARDEN, STONE PATHWAY, HEDGES & FENCE */}
        {lvl >= 5 && (
          <g>
            <polygon
              points={pts([
                iso(-0.1, vMax + 2.0, -0.04),
                iso(uMax + 0.8, vMax + 2.0, -0.04),
                iso(uMax + 0.8, vMax + 2.0, -0.68),
                iso(-0.1, vMax + 2.0, -0.68),
              ])}
              fill="#65A30D"
            />
            <polygon
              points={pts([
                iso(uMax + 0.8, vMax, -0.04),
                iso(uMax + 0.8, vMax + 2.0, -0.04),
                iso(uMax + 0.8, vMax + 2.0, -0.68),
                iso(uMax + 0.8, vMax, -0.68),
              ])}
              fill="#4D7C0F"
            />
            <polygon
              points={pts([
                iso(-0.1, vMax, -0.04),
                iso(uMax + 0.8, vMax, -0.04),
                iso(uMax + 0.8, vMax + 2.0, -0.04),
                iso(-0.1, vMax + 2.0, -0.04),
              ])}
              fill={isNight ? '#166534' : '#86EFAC'}
            />
            {/* Stone Walkway Tiles */}
            {[0.25, 0.95, 1.55].map((pv, pi) => (
              <IsoBox
                key={pi}
                u0={5.2}
                u1={6.9}
                v0={vMax + pv}
                v1={vMax + pv + 0.48}
                z0={-0.04}
                z1={0.02}
                top="#E2E8F0"
                left="#CBD5E1"
                right="#94A3B8"
              />
            ))}
            {/* Decorative Shrubs */}
            {[1.4, 3.3, 8.6, 10.6].map((bx) => {
              const [gx, gy] = iso(bx, vMax + 0.85, 0.36);
              return (
                <g key={bx}>
                  <ellipse cx={gx + 1} cy={gy + 4} rx="12" ry="6.5" fill="rgba(0,0,0,0.18)" />
                  <ellipse cx={gx} cy={gy} rx="11.5" ry="7.8" fill="#16A34A" />
                  <ellipse cx={gx - 2} cy={gy - 2} rx="7.5" ry="4.8" fill="#4ADE80" />
                </g>
              );
            })}
          </g>
        )}

        {/* 1. ARCHITECTURAL FLOOR SLAB & PLINTH */}
        <polygon
          points={pts([
            iso(0, vMax, 0),
            iso(uMax, vMax, 0),
            iso(uMax, vMax, -0.68),
            iso(0, vMax, -0.68),
          ])}
          fill={lvl >= 3 ? '#94A3B8' : '#A4713E'}
        />
        <polygon
          points={pts([
            iso(uMax, 0, 0),
            iso(uMax, vMax, 0),
            iso(uMax, vMax, -0.68),
            iso(uMax, 0, -0.68),
          ])}
          fill={lvl >= 3 ? '#64748B' : '#7C4F25'}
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

        {/* Floor Planks / Marble Tiles + Lv 4-5 Bedroom Hardwood Zone */}
        {lvl >= 4 && (
          <polygon
            points={pts([
              iso(0, 0, 0.01),
              iso(4.6, 0, 0.01),
              iso(4.6, vMax, 0.01),
              iso(0, vMax, 0.01),
            ])}
            fill={isNight ? '#3E2F23' : '#DFC39D'}
          />
        )}
        {Array.from({ length: Math.floor(vMax) - 1 }).map((_, idx) => {
          const vLine = idx + 1;
          const [x1, y1] = iso(0, vLine, 0.01);
          const [x2, y2] = iso(uMax, vLine, 0.01);
          return (
            <line
              key={`v_${vLine}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={lvl >= 3 ? 'rgba(148,163,184,0.22)' : 'rgba(120,75,35,0.18)'}
              strokeWidth="0.9"
            />
          );
        })}
        {lvl >= 3 &&
          Array.from({ length: Math.floor(uMax) - 1 }).map((_, idx) => {
            const uLine = idx + 1;
            const [x1, y1] = iso(uLine, 0, 0.01);
            const [x2, y2] = iso(uLine, vMax, 0.01);
            return (
              <line
                key={`u_${uLine}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="rgba(148,163,184,0.16)"
                strokeWidth="0.8"
              />
            );
          })}

        {/* 2. SOLID EXTERIOR WALLS + WAINSCOTING + TOP MOLDING */}
        <polygon
          points={pts([
            iso(-0.34, 0, wallH),
            iso(-0.34, vMax, wallH),
            iso(-0.34, vMax, -0.68),
            iso(-0.34, 0, -0.68),
          ])}
          fill="#64748B"
          opacity="0.32"
        />
        <polygon
          points={pts([iso(0, 0, wallH), iso(0, vMax, wallH), iso(0, vMax, 0), iso(0, 0, 0)])}
          fill={wallLeftColor}
        />
        <polygon
          points={pts([
            iso(-0.34, 0, wallH),
            iso(0, 0, wallH),
            iso(0, vMax, wallH),
            iso(-0.34, vMax, wallH),
          ])}
          fill={lvl >= 5 ? '#EA580C' : '#CBD5E1'}
        />
        <polygon
          points={pts([iso(0, 0, wallH), iso(uMax, 0, wallH), iso(uMax, 0, 0), iso(0, 0, 0)])}
          fill={wallRightColor}
        />
        <polygon
          points={pts([
            iso(0, -0.34, wallH),
            iso(uMax, -0.34, wallH),
            iso(uMax, 0, wallH),
            iso(0, 0, wallH),
          ])}
          fill={lvl >= 5 ? '#C2410C' : '#CBD5E1'}
        />

        {/* Lower Wainscoting Accent on Lv 2+ Walls */}
        {lvl === 2 && !isNight && (
          <>
            <polygon
              points={pts([iso(0.01, 0, 1.85), iso(0.01, vMax, 1.85), iso(0.01, vMax, 0), iso(0.01, 0, 0)])}
              fill="#B9DBC4"
            />
            <polygon
              points={pts([iso(0, 0.01, 1.85), iso(uMax, 0.01, 1.85), iso(uMax, 0.01, 0), iso(0, 0.01, 0)])}
              fill="#A5CEB3"
            />
          </>
        )}
        {/* Baseboard Trim */}
        <polygon
          points={pts([iso(0.01, 0, 0.36), iso(0.01, vMax, 0.36), iso(0.01, vMax, 0), iso(0.01, 0, 0)])}
          fill={lvl >= 3 ? '#CBD5E1' : '#C9A984'}
        />
        <polygon
          points={pts([iso(0, 0.01, 0.36), iso(uMax, 0.01, 0.36), iso(uMax, 0.01, 0), iso(0, 0.01, 0)])}
          fill={lvl >= 3 ? '#94A3B8' : '#B59168'}
        />

        {/* Framed Wall Artwork (Lv 2+) */}
        {lvl >= 2 && (
          <g>
            <polygon
              points={pts([iso(2.2, 0.03, 3.7), iso(3.4, 0.03, 3.7), iso(3.4, 0.03, 2.65), iso(2.2, 0.03, 2.65)])}
              fill="#78350F"
            />
            <polygon
              points={pts([iso(2.3, 0.05, 3.58), iso(3.3, 0.05, 3.58), iso(3.3, 0.05, 2.76), iso(2.3, 0.05, 2.76)])}
              fill={lvl >= 4 ? '#FDE68A' : '#BAE6FD'}
            />
          </g>
        )}

        {/* Wall Clock with Live Hands */}
        {(() => {
          const [cx, cy] = iso(1.3, 0.05, lvl >= 5 ? 6.2 : 3.9);
          const hx = cx + Math.cos((clockAngles.hourDeg * Math.PI) / 180) * 4.5;
          const hy = cy + Math.sin((clockAngles.hourDeg * Math.PI) / 180) * 4.5;
          const mx = cx + Math.cos((clockAngles.minDeg * Math.PI) / 180) * 6.8;
          const my = cy + Math.sin((clockAngles.minDeg * Math.PI) / 180) * 6.8;
          return (
            <g>
              <ellipse cx={cx} cy={cy} rx="9.5" ry="10.5" fill="#FFFDF9" stroke="#784722" strokeWidth="1.5" />
              <line x1={cx} y1={cy} x2={hx} y2={hy} stroke="#111827" strokeWidth="1.6" strokeLinecap="round" />
              <line x1={cx} y1={cy} x2={mx} y2={my} stroke="#EC4899" strokeWidth="1.2" strokeLinecap="round" />
              <circle cx={cx} cy={cy} r="1.3" fill="#111827" />
            </g>
          );
        })()}

        {/* 3. LEFT WALL WINDOW (JENDELA) WITH CITY SKYLINE FOR LV 3+ */}
        <g className={previewMode ? '' : 'cursor-pointer'} onClick={() => handleTap('jendela')}>
          {(() => {
            const winV0 = lvl >= 3 ? 1.5 : 2.0;
            const winV1 = lvl >= 3 ? 7.2 : 5.0;
            const winZ0 = lvl >= 5 ? 4.75 : lvl >= 3 ? 1.55 : 2.05;
            const winZ1 = lvl >= 5 ? 7.35 : lvl >= 3 ? 5.15 : 4.35;
            return (
              <>
                <polygon
                  points={pts([
                    iso(0, winV0 - 0.16, winZ1 + 0.16),
                    iso(0, winV1 + 0.16, winZ1 + 0.16),
                    iso(0, winV1 + 0.16, winZ0 - 0.16),
                    iso(0, winV0 - 0.16, winZ0 - 0.16),
                  ])}
                  fill={lvl >= 3 ? '#1E293B' : '#7C4F25'}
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
                {lvl >= 3 && (
                  <g opacity="0.78">
                    <polygon
                      points={pts([iso(0.07, 2.0, winZ0 + 1.5), iso(0.07, 3.1, winZ0 + 1.5), iso(0.07, 3.1, winZ0), iso(0.07, 2.0, winZ0)])}
                      fill={isNight ? '#0F172A' : '#64748B'}
                    />
                    <polygon
                      points={pts([iso(0.07, 3.6, winZ0 + 2.2), iso(0.07, 4.9, winZ0 + 2.2), iso(0.07, 4.9, winZ0), iso(0.07, 3.6, winZ0)])}
                      fill={isNight ? '#1E293B' : '#94A3B8'}
                    />
                    <polygon
                      points={pts([iso(0.07, 5.4, winZ0 + 1.3), iso(0.07, 6.6, winZ0 + 1.3), iso(0.07, 6.6, winZ0), iso(0.07, 5.4, winZ0)])}
                      fill={isNight ? '#0F172A' : '#475569'}
                    />
                  </g>
                )}
                <line
                  x1={iso(0.08, (winV0 + winV1) / 2, winZ1)[0]}
                  y1={iso(0.08, (winV0 + winV1) / 2, winZ1)[1]}
                  x2={iso(0.08, (winV0 + winV1) / 2, winZ0)[0]}
                  y2={iso(0.08, (winV0 + winV1) / 2, winZ0)[1]}
                  stroke={lvl >= 3 ? '#334155' : '#8B5A2B'}
                  strokeWidth="1.5"
                />
                <circle
                  cx={iso(0.09, winV0 + 0.9, winZ1 - 0.8)[0]}
                  cy={iso(0.09, winV0 + 0.9, winZ1 - 0.8)[1]}
                  r="5.2"
                  fill={isNight ? '#FEF08A' : isSunset ? '#FDBA74' : '#FEF08A'}
                />
                <g className="anim-sway">
                  <polygon
                    points={pts([
                      iso(0.12, winV0 - 0.06, winZ1 + 0.06),
                      iso(0.12, winV0 + 0.68, winZ1 + 0.06),
                      iso(0.16, winV0 + 0.52, winZ0),
                      iso(0.14, winV0 - 0.03, winZ0),
                    ])}
                    fill={lvl >= 3 ? '#93C5FD' : lvl === 2 ? '#A7F3D0' : '#FDE68A'}
                  />
                </g>
              </>
            );
          })()}
        </g>

        {/* Lv 1 Small Hanging Wall Shelf above Bed Side */}
        {lvl === 1 && (
          <g>
            <IsoBox u0={0.12} u1={0.58} v0={5.25} v1={6.9} z0={3.25} z1={3.42} top="#C6915B" left="#9C6937" right="#784C23" />
            <IsoBox u0={0.18} u1={0.45} v0={5.45} v1={5.85} z0={3.42} z1={3.92} top="#F472B6" left="#DB2777" right="#BE185D" />
            <IsoBox u0={0.18} u1={0.45} v0={5.95} v1={6.35} z0={3.42} z1={3.85} top="#38BDF8" left="#0284C7" right="#0369A1" />
          </g>
        )}

        {/* Lv 2+: Inverter AC + Tall Corner Bookshelf */}
        {lvl >= 2 && (
          <g>
            <IsoBox u0={3.4} u1={5.3} v0={0} v1={0.48} z0={4.35} z1={5.0} top="#FFFFFF" left="#E2E8F0" right="#CBD5E1" />
            <line
              x1={iso(4.0, 0.5, 4.18)[0]}
              y1={iso(4.0, 0.5, 4.18)[1]}
              x2={iso(4.0, 0.95, 3.78)[0]}
              y2={iso(4.0, 0.95, 3.78)[1]}
              stroke="#BAE6FD"
              strokeWidth="1.4"
            />
            {lvl <= 4 && (
              <g>
                <IsoBox u0={0.22} u1={1.1} v0={0.22} v1={1.38} z0={0} z1={3.35} top="#B4763E" left="#8B5A2B" right="#6E441E" />
                <IsoBox u0={0.35} u1={0.9} v0={0.4} v1={1.15} z0={2.2} z1={2.7} top="#EC4899" left="#DB2777" right="#BE185D" />
                <IsoBox u0={0.35} u1={0.9} v0={0.4} v1={1.15} z0={1.2} z1={1.7} top="#38BDF8" left="#0284C7" right="#0369A1" />
              </g>
            )}
          </g>
        )}

        {/* Sunlight Window Beam */}
        <polygon
          points={pts([
            iso(0.1, 2.0, 2.0),
            iso(0.1, 5.2, 2.0),
            iso(isNight ? 4.2 : 5.8, 5.8, 0.02),
            iso(isNight ? 4.2 : 5.8, 2.4, 0.02),
          ])}
          fill="url(#sunBeam)"
          className="pointer-events-none"
        />

        {/* 4. ENTRANCE DOOR (PINTU) + DOORMAT & SLIPPERS */}
        <g className={previewMode ? '' : 'cursor-pointer'} onClick={() => handleTap('pintu')}>
          <polygon
            points={pts([
              iso(doorU0 - 0.12, 0.02, 4.45),
              iso(doorU1 + 0.12, 0.02, 4.45),
              iso(doorU1 + 0.12, 0.02, 0),
              iso(doorU0 - 0.12, 0.02, 0),
            ])}
            fill="#451A03"
          />
          <polygon
            points={
              doorOpen
                ? pts([
                    iso(doorU0, 0.06, 4.3),
                    iso(doorU0 + 1.15, 1.25, 4.3),
                    iso(doorU0 + 1.15, 1.25, 0.06),
                    iso(doorU0, 0.06, 0.06),
                  ])
                : pts([
                    iso(doorU0, 0.06, 4.3),
                    iso(doorU1, 0.06, 4.3),
                    iso(doorU1, 0.06, 0.04),
                    iso(doorU0, 0.06, 0.04),
                  ])
            }
            fill={lvl >= 4 ? '#78350F' : '#8D582A'}
            stroke="#5C3A1D"
            strokeWidth="1"
          />
          {lvl >= 5 && !doorOpen && (
            <line
              x1={iso((doorU0 + doorU1) / 2, 0.08, 4.3)[0]}
              y1={iso((doorU0 + doorU1) / 2, 0.08, 4.3)[1]}
              x2={iso((doorU0 + doorU1) / 2, 0.08, 0.05)[0]}
              y2={iso((doorU0 + doorU1) / 2, 0.08, 0.05)[1]}
              stroke="#451A03"
              strokeWidth="1.2"
            />
          )}
          <circle
            cx={(doorOpen ? iso(doorU0 + 0.95, 1.05, 2.0) : iso(doorU1 - 0.25, 0.1, 2.0))[0]}
            cy={(doorOpen ? iso(doorU0 + 0.95, 1.05, 2.0) : iso(doorU1 - 0.25, 0.1, 2.0))[1]}
            r="2.3"
            fill="#FBBF24"
          />
          {/* Doormat & Flip-Flops */}
          <IsoBox u0={doorU0 + 0.15} u1={doorU1 - 0.15} v0={0.25} v1={0.95} z0={0.01} z1={0.07} top="#F59E0B" left="#D97706" right="#B45309" />
          <IsoBox u0={doorU0 + 0.2} u1={doorU0 + 0.48} v0={1.08} v1={1.32} z0={0.01} z1={0.11} top="#38BDF8" left="#0284C7" right="#0369A1" />
          <IsoBox u0={doorU0 + 0.56} u1={doorU0 + 0.84} v0={1.08} v1={1.32} z0={0.01} z1={0.11} top="#38BDF8" left="#0284C7" right="#0369A1" />
        </g>

        {/* 5. STUDY / EXECUTIVE WORK DESK (MEJA) + MONITOR/LAPTOP + CHAIR */}
        <g className={previewMode ? '' : 'cursor-pointer'} onClick={() => handleTap('meja')}>
          <polygon
            points={pts([
              iso(deskU0, 0.95, 0.02),
              iso(deskU1, 0.95, 0.02),
              iso(deskU1, 2.65, 0.02),
              iso(deskU0, 2.65, 0.02),
            ])}
            fill="rgba(35,18,5,0.22)"
            filter="url(#softShadow)"
          />
          <IsoBox u0={deskU0} u1={deskU0 + 0.22} v0={0.85} v1={1.1} z0={0} z1={1.48} top="#9C6937" left="#784C23" right="#5E3A18" />
          <IsoBox u0={deskU1 - 0.22} u1={deskU1} v0={0.85} v1={1.1} z0={0} z1={1.48} top="#9C6937" left="#784C23" right="#5E3A18" />
          <IsoBox u0={deskU0} u1={deskU0 + 0.22} v0={2.25} v1={2.5} z0={0} z1={1.48} top="#9C6937" left="#784C23" right="#5E3A18" />
          <IsoBox u0={deskU1 - 0.22} u1={deskU1} v0={2.25} v1={2.5} z0={0} z1={1.48} top="#9C6937" left="#784C23" right="#5E3A18" />
          <IsoBox u0={deskU0 - 0.08} u1={deskU1 + 0.08} v0={0.78} v1={2.55} z0={1.48} z1={1.7} top="#DFB37B" left="#B8834F" right="#916236" />

          {/* Chair (Simple Stool Lv1 -> Ergonomic Swivel Chair Lv2+) */}
          {lvl === 1 ? (
            <IsoBox u0={deskU0 + 0.75} u1={deskU0 + 1.45} v0={2.65} v1={3.25} z0={0.02} z1={0.95} top="#B8834F" left="#8B5A2B" right="#6E441E" />
          ) : (
            <g>
              <IsoBox u0={deskU0 + 0.75} u1={deskU0 + 1.65} v0={2.65} v1={3.4} z0={0.85} z1={1.05} top="#334155" left="#1E293B" right="#0F172A" />
              <IsoBox u0={deskU0 + 0.75} u1={deskU0 + 1.65} v0={3.2} v1={3.45} z0={1.05} z1={2.0} top="#475569" left="#334155" right="#1E293B" />
            </g>
          )}

          {/* Laptop (Lv1-2) vs Dual Monitor Setup (Lv3+) */}
          {lvl >= 3 ? (
            <g>
              <polygon
                points={pts([
                  iso(deskU0 + 0.55, 1.2, 2.7),
                  iso(deskU0 + 1.45, 1.2, 2.7),
                  iso(deskU0 + 1.45, 1.3, 1.8),
                  iso(deskU0 + 0.55, 1.3, 1.8),
                ])}
                fill="#38BDF8"
                stroke="#1E293B"
                strokeWidth="1.5"
              />
              <polygon
                points={pts([
                  iso(deskU0 + 1.62, 1.2, 2.7),
                  iso(deskU0 + 2.52, 1.2, 2.7),
                  iso(deskU0 + 2.52, 1.3, 1.8),
                  iso(deskU0 + 1.62, 1.3, 1.8),
                ])}
                fill="#818CF8"
                stroke="#1E293B"
                strokeWidth="1.5"
              />
            </g>
          ) : (
            <g>
              <IsoBox u0={deskU0 + 0.65} u1={deskU0 + 1.55} v0={1.3} v1={2.0} z0={1.7} z1={1.8} top="#E2E8F0" left="#64748B" right="#475569" />
              <polygon
                points={pts([
                  iso(deskU0 + 0.65, 1.3, 2.5),
                  iso(deskU0 + 1.55, 1.3, 2.5),
                  iso(deskU0 + 1.55, 1.4, 1.8),
                  iso(deskU0 + 0.65, 1.4, 1.8),
                ])}
                fill="#38BDF8"
                stroke="#334155"
                strokeWidth="1.4"
              />
            </g>
          )}

          {/* Desk Lamp + Glow */}
          {(() => {
            const [lx, ly] = iso(deskU0 + 0.25, 1.2, 2.48);
            return (
              <g>
                <circle cx={lx} cy={ly + 12} r={isNight ? 40 : 20} fill="url(#warmLampPool)" className="anim-lamp pointer-events-none" />
                <IsoBox u0={deskU0 + 0.12} u1={deskU0 + 0.38} v0={1.08} v1={1.34} z0={1.7} z1={2.35} top="#FBBF24" left="#D97706" right="#B45309" />
                <ellipse cx={lx} cy={ly} rx="6" ry="3.8" fill="#FEF08A" />
              </g>
            );
          })()}
        </g>

        {/* 6. FRIDGE (KULKAS) + LV 3-5 KITCHEN COUNTER, SINK, STOVE & DINING */}
        <g className={previewMode ? '' : 'cursor-pointer'} onClick={() => handleTap('kulkas')}>
          {(() => {
            const fZ1 = lvl >= 3 ? 3.8 : lvl === 2 ? 3.45 : 2.35;
            const fTop = lvl >= 2 ? '#FFFFFF' : '#CCFBF1';
            const fLeft = fridgeOpen ? '#BAE6FD' : lvl >= 2 ? '#E0F2FE' : '#99F6E4';
            return (
              <g>
                <polygon
                  points={pts([
                    iso(fridgeU0, 1.75, 0.02),
                    iso(fridgeU1 + 0.1, 1.75, 0.02),
                    iso(fridgeU1 + 0.1, 3.25, 0.02),
                    iso(fridgeU0, 3.25, 0.02),
                  ])}
                  fill="rgba(35,18,5,0.25)"
                  filter="url(#softShadow)"
                />
                <IsoBox u0={fridgeU0} u1={fridgeU1} v0={1.7} v1={3.15} z0={0.08} z1={fZ1} top={fTop} left={fLeft} right="#94A3B8" />
                {fridgeOpen ? (
                  <polygon
                    points={pts([
                      iso(fridgeU0, 3.15, fZ1 - 0.1),
                      iso(fridgeU0 - 0.9, 3.85, fZ1 - 0.1),
                      iso(fridgeU0 - 0.9, 3.85, 0.14),
                      iso(fridgeU0, 3.15, 0.14),
                    ])}
                    fill="#F1F5F9"
                    stroke="#94A3B8"
                    strokeWidth="1.2"
                  />
                ) : (
                  <g>
                    <line
                      x1={iso(fridgeU0, 3.18, fZ1 * 0.66)[0]}
                      y1={iso(fridgeU0, 3.18, fZ1 * 0.66)[1]}
                      x2={iso(fridgeU1, 3.18, fZ1 * 0.66)[0]}
                      y2={iso(fridgeU1, 3.18, fZ1 * 0.66)[1]}
                      stroke="#64748B"
                      strokeWidth="1.1"
                    />
                    <rect
                      x={iso(fridgeU0 + 0.65, 3.2, 1.55)[0] - 4}
                      y={iso(fridgeU0 + 0.65, 3.2, 1.55)[1]}
                      width="7.5"
                      height="7.5"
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

        {/* Lv 1 Laundry Hamper */}
        {lvl === 1 && (
          <IsoBox u0={6.6} u1={7.6} v0={4.6} v1={5.6} z0={0.02} z1={1.1} top="#FDE68A" left="#F59E0B" right="#D97706" />
        )}

        {/* Lv 5: Ground Cozy Reading Chair Under Loft + Loft Slab & Glass Railing (drawn before Loft Bed) */}
        {lvl >= 5 && (
          <g>
            {[0, 1, 2, 3, 4].map((st) => (
              <IsoBox
                key={st}
                u0={4.85 + st * 0.42}
                u1={5.32 + st * 0.42}
                v0={2.5}
                v1={3.6}
                z0={3.05 - st * 0.68}
                z1={3.35 - st * 0.68}
                top="#DFB37B"
                left="#9C6937"
                right="#784C23"
              />
            ))}
            <IsoBox u0={0.7} u1={2.1} v0={6.8} v1={8.2} z0={0.05} z1={0.78} top="#FBBF24" left="#F59E0B" right="#D97706" />
            <IsoBox
              u0={0.2}
              u1={4.85}
              v0={0.2}
              v1={5.3}
              z0={3.45}
              z1={3.78}
              top="#E5C08D"
              left="#B8834F"
              right="#8B5A2B"
            />
            <polygon
              points={pts([
                iso(0.3, 5.3, 4.55),
                iso(4.85, 5.3, 4.55),
                iso(4.85, 5.3, 3.78),
                iso(0.3, 5.3, 3.78),
              ])}
              fill="rgba(186,230,253,0.42)"
              stroke="#64748B"
              strokeWidth="1"
            />
          </g>
        )}

        {/* 7. BED (KASUR) — Drawn in back-left before front Wardrobes, Dividers & Living Sofa */}
        <g
          key={bedBounceKey}
          className={`${previewMode ? '' : 'cursor-pointer'} ${bedBounceKey > 0 ? 'anim-bed-bounce' : ''}`}
          onClick={() => handleTap('kasur')}
        >
          {(() => {
            const bU1 = lvl === 1 ? 2.85 : lvl === 2 ? 3.7 : 4.2;
            const bV1 = lvl === 1 ? 5.25 : lvl >= 5 ? 4.95 : 5.75;
            const zBase = lvl >= 5 ? 3.78 : 0;
            return (
              <g>
                <polygon
                  points={pts([
                    iso(0.45, 1.6, zBase + 0.02),
                    iso(bU1 + 0.25, 1.6, zBase + 0.02),
                    iso(bU1 + 0.25, bV1 + 0.2, zBase + 0.02),
                    iso(0.45, bV1 + 0.2, zBase + 0.02),
                  ])}
                  fill="rgba(35,18,5,0.26)"
                  filter="url(#softShadow)"
                />
                <IsoBox u0={0.4} u1={bU1} v0={1.5} v1={bV1} z0={zBase + 0.14} z1={zBase + 0.68} top="#B6804B" left="#8B5A2B" right="#6E441E" />
                <IsoBox u0={0.4} u1={bU1} v0={1.5} v1={1.85} z0={zBase + 0.68} z1={zBase + 1.95} top="#C6915B" left="#9C6937" right="#784C23" />
                <IsoBox u0={0.5} u1={bU1 - 0.1} v0={1.85} v1={bV1 - 0.1} z0={zBase + 0.68} z1={zBase + 1.2} top="#FFFDF8" left="#E5E0D8" right="#D5CFC4" />
                <IsoBox
                  u0={0.5}
                  u1={bU1 - 0.04}
                  v0={3.05}
                  v1={bV1}
                  z0={zBase + 0.78}
                  z1={zBase + (lvl >= 2 ? 1.38 : 1.28)}
                  top={lvl >= 4 ? '#FBBF24' : lvl === 3 ? '#93C5FD' : lvl === 2 || hasDecor('kasur_tebal') ? '#6EE7B7' : '#CBD5E1'}
                  left={lvl >= 4 ? '#F59E0B' : lvl === 3 ? '#3B82F6' : lvl === 2 || hasDecor('kasur_tebal') ? '#10B981' : '#94A3B8'}
                  right={lvl >= 4 ? '#D97706' : lvl === 3 ? '#2563EB' : lvl === 2 || hasDecor('kasur_tebal') ? '#059669' : '#64748B'}
                />
                <IsoBox u0={0.75} u1={1.85} v0={2.0} v1={2.78} z0={zBase + 1.2} z1={zBase + 1.58} top="#FFFFFF" left="#E2E8F0" right="#CBD5E1" />
                {lvl >= 2 && (
                  <IsoBox u0={2.1} u1={3.35} v0={2.0} v1={2.78} z0={zBase + 1.2} z1={zBase + 1.58} top="#FFFFFF" left="#E2E8F0" right="#CBD5E1" />
                )}
                {lvl <= 4 && (
                  <IsoBox
                    u0={0.45}
                    u1={1.25}
                    v0={bV1 + 0.18}
                    v1={bV1 + 0.85}
                    z0={0.02}
                    z1={0.95}
                    top="#DFB37B"
                    left="#9C6937"
                    right="#784C23"
                  />
                )}
              </g>
            );
          })()}
        </g>

        {/* Lv 2 Wardrobe Closet + Armchair (drawn cleanly in front of bed) */}
        {lvl === 2 && (
          <g>
            <IsoBox u0={0.35} u1={1.45} v0={6.35} v1={8.15} z0={0.02} z1={4.1} top="#C6915B" left="#9C6937" right="#784C23" />
            <line x1={iso(1.48, 7.25, 3.95)[0]} y1={iso(1.48, 7.25, 3.95)[1]} x2={iso(1.48, 7.25, 0.15)[0]} y2={iso(1.48, 7.25, 0.15)[1]} stroke="#5C3A1D" strokeWidth="1.1" />
            <IsoBox u0={6.4} u1={7.7} v0={6.2} v1={7.6} z0={0.05} z1={0.78} top="#FBBF24" left="#F59E0B" right="#D97706" />
            <IsoBox u0={6.4} u1={7.7} v0={6.2} v1={6.55} z0={0.78} z1={1.48} top="#FDE047" left="#F59E0B" right="#D97706" />
          </g>
        )}

        {/* Lv 3+ Full Modern Kitchen Counter (Sink + Stove + Balcony Rail) */}
        {lvl >= 3 && (
          <g>
            <IsoBox
              u0={uMax - 1.95}
              u1={uMax - 0.15}
              v0={3.65}
              v1={6.65}
              z0={0}
              z1={1.68}
              top="#FFFFFF"
              left="#E2E8F0"
              right="#CBD5E1"
            />
            <IsoBox
              u0={uMax - 1.7}
              u1={uMax - 0.85}
              v0={3.95}
              v1={4.9}
              z0={1.68}
              z1={1.78}
              top="#94A3B8"
              left="#64748B"
              right="#475569"
            />
            <circle cx={iso(uMax - 1.25, 5.55, 1.74)[0]} cy={iso(uMax - 1.25, 5.55, 1.74)[1]} r="3.4" fill="#1E293B" />
            <circle cx={iso(uMax - 0.65, 6.05, 1.74)[0]} cy={iso(uMax - 0.65, 6.05, 1.74)[1]} r="3.4" fill="#1E293B" />
            <polygon
              points={pts([
                iso(uMax - 0.08, 7.2, 1.45),
                iso(uMax - 0.08, vMax - 0.35, 1.45),
                iso(uMax - 0.08, vMax - 0.35, 0),
                iso(uMax - 0.08, 7.2, 0),
              ])}
              fill="rgba(186,230,253,0.42)"
              stroke="#64748B"
              strokeWidth="1.2"
            />
          </g>
        )}

        {/* Lv 4: Architectural Divider, Wardrobe, Bathroom Door & Dining */}
        {lvl === 4 && (
          <g>
            <polygon
              points={pts([iso(0.05, 8.9, 4.2), iso(0.05, 10.5, 4.2), iso(0.05, 10.5, 0), iso(0.05, 8.9, 0)])}
              fill="#CBD5E1"
              stroke="#64748B"
              strokeWidth="1"
            />
            {[0, 0.55, 1.1, 1.65, 2.2, 2.75].map((dv) => (
              <IsoBox
                key={dv}
                u0={4.5}
                u1={4.75}
                v0={3.2 + dv}
                v1={3.45 + dv}
                z0={0}
                z1={4.5}
                top="#C6915B"
                left="#9C6937"
                right="#784C23"
              />
            ))}
            <IsoBox u0={0.4} u1={1.6} v0={6.4} v1={8.5} z0={0.02} z1={4.3} top="#DFB37B" left="#B8834F" right="#8B5A2B" />
            <IsoBox u0={9.2} u1={10.8} v0={7.6} v1={9.4} z0={1.15} z1={1.32} top="#FFFDF8" left="#CBD5E1" right="#94A3B8" />
            <IsoBox u0={9.85} u1={10.15} v0={8.35} v1={8.65} z0={0.02} z1={1.15} top="#64748B" left="#475569" right="#334155" />
            <IsoBox u0={8.5} u1={9.0} v0={8.1} v1={8.7} z0={0.02} z1={0.85} top="#F59E0B" left="#D97706" right="#B45309" />
          </g>
        )}

        {/* Lv 5: Kitchen Island Bar + Family Dining + Garage Bay */}
        {lvl >= 5 && (
          <g>
            <IsoBox u0={7.9} u1={9.3} v0={6.7} v1={8.2} z0={0.02} z1={1.45} top="#FFFFFF" left="#E2E8F0" right="#CBD5E1" />
            <IsoBox u0={8.9} u1={10.9} v0={8.8} v1={10.6} z0={1.12} z1={1.3} top="#DFB37B" left="#9C6937" right="#784C23" />
            <IsoBox u0={9.65} u1={10.15} v0={9.5} v1={9.95} z0={0.02} z1={1.12} top="#475569" left="#334155" right="#1E293B" />
            <polygon
              points={pts([
                iso(uMax - 0.04, 7.0, 3.2),
                iso(uMax - 0.04, 10.2, 3.2),
                iso(uMax - 0.04, 10.2, 0),
                iso(uMax - 0.04, 7.0, 0),
              ])}
              fill="#CBD5E1"
              stroke="#64748B"
              strokeWidth="1.2"
            />
            {[0.8, 1.5, 2.2].map((rz) => (
              <line
                key={rz}
                x1={iso(uMax - 0.05, 7.1, rz)[0]}
                y1={iso(uMax - 0.05, 7.1, rz)[1]}
                x2={iso(uMax - 0.05, 10.1, rz)[0]}
                y2={iso(uMax - 0.05, 10.1, rz)[1]}
                stroke="#94A3B8"
                strokeWidth="0.9"
              />
            ))}
          </g>
        )}

        {/* 8. CENTER LIVING RUG + LV 3-5 FEATURE SMART TV WALL + PLUSH SOFA & COFFEE TABLE */}
        {(() => {
          const [rx, ry] = iso(catU, catV, 0.02);
          const rugScale = lvl >= 4 ? 1.25 : lvl === 3 ? 1.15 : lvl === 2 ? 1.05 : 0.86;
          return (
            <g>
              <ellipse
                cx={rx + 2}
                cy={ry + 4}
                rx={44 * rugScale}
                ry={22 * rugScale}
                fill="rgba(40,20,5,0.2)"
                filter="url(#softShadow)"
              />
              <ellipse
                cx={rx}
                cy={ry}
                rx={44 * rugScale}
                ry={22 * rugScale}
                fill={lvl >= 4 ? '#FEF3C7' : lvl === 3 ? '#E0E7FF' : lvl === 2 ? '#FEF3C7' : '#EFE2D1'}
                stroke={lvl >= 2 ? '#D97757' : '#C2A88B'}
                strokeWidth="1.2"
              />
            </g>
          );
        })()}

        {lvl >= 3 && (
          <g>
            <IsoBox
              u0={4.9}
              u1={7.5}
              v0={4.25}
              v1={4.6}
              z0={0.02}
              z1={3.35}
              top="#DFB37B"
              left="#B8834F"
              right="#8B5A2B"
            />
            <polygon
              points={pts([
                iso(5.2, 4.63, 2.95),
                iso(7.2, 4.63, 2.95),
                iso(7.2, 4.63, 1.55),
                iso(5.2, 4.63, 1.55),
              ])}
              fill="#0F172A"
              stroke="#334155"
              strokeWidth="1.4"
            />
            <polygon
              points={pts([
                iso(5.32, 4.65, 2.83),
                iso(7.08, 4.65, 2.83),
                iso(7.08, 4.65, 1.67),
                iso(5.32, 4.65, 1.67),
              ])}
              fill="#38BDF8"
              opacity="0.72"
            />
            <IsoBox u0={5.2} u1={6.6} v0={5.15} v1={6.2} z0={0.45} z1={0.62} top="#FFFDF8" left="#CBD5E1" right="#94A3B8" />
            <IsoBox u0={4.9} u1={7.3} v0={6.75} v1={8.1} z0={0.1} z1={0.95} top="#F472B6" left="#DB2777" right="#BE185D" />
            <IsoBox u0={4.9} u1={7.3} v0={7.7} v1={8.15} z0={0.95} z1={1.65} top="#F9A8D4" left="#EC4899" right="#DB2777" />
            {lvl >= 4 && (
              <IsoBox u0={6.8} u1={7.8} v0={5.4} v1={7.0} z0={0.1} z1={0.95} top="#F472B6" left="#DB2777" right="#BE185D" />
            )}
          </g>
        )}

        {/* Pendant Chandelier (Lv 2+) */}
        {lvl >= 2 &&
          (() => {
            const [lx, ly] = iso(lvl >= 5 ? 2.6 : 4.7, lvl >= 5 ? 2.6 : 4.7, lvl >= 5 ? 6.6 : 5.0);
            return (
              <g className="pointer-events-none">
                <line x1={lx} y1={ly - 20} x2={lx} y2={ly} stroke="#475569" strokeWidth="1.4" />
                <ellipse cx={lx} cy={ly} rx="10" ry="5.5" fill="#FDE68A" stroke="#D97706" strokeWidth="1" />
              </g>
            );
          })()}

        {/* 9. LUSH SWAYING CORNER PLANT */}
        <g>
          {(() => {
            const [px, py] = iso(0.95, vMax - 0.75, 0.45);
            const scaleLeaf = lvl >= 2 ? 1.25 : 0.95;
            return (
              <g>
                <ellipse cx={px} cy={py + 9} rx={11 * scaleLeaf} ry={6 * scaleLeaf} fill="rgba(35,18,5,0.22)" filter="url(#softShadow)" />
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

        {/* 10. BREATHING ORANGE CAT ON RUG */}
        {state.catAwayUntilDay <= state.day && (
          <g className={previewMode ? '' : 'cursor-pointer'} onClick={() => handleTap('kucing')}>
            {(() => {
              const [cx, cy] = iso(catU, catV, 0.25);
              return (
                <g>
                  <ellipse cx={cx + 1} cy={cy + 6} rx="12" ry="6" fill="rgba(0,0,0,0.2)" />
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

        {/* Lv 5 Front Yard Fence Pillars */}
        {lvl >= 5 && (
          <g>
            {[0.4, 2.2, 4.0, 7.9, 9.7, 11.5].map((fx) => (
              <IsoBox
                key={fx}
                u0={fx}
                u1={fx + 0.34}
                v0={vMax + 1.68}
                v1={vMax + 1.96}
                z0={-0.04}
                z1={1.12}
                top="#FFFFFF"
                left="#E2E8F0"
                right="#CBD5E1"
              />
            ))}
          </g>
        )}

        {/* 11. SPEECH BUBBLE ON TAP */}
        {bubble && !previewMode && (() => {
          const bx = Math.max(vb.x + 6, Math.min(vb.x + vb.w - 170, bubble.x - 82));
          const by = Math.max(vb.y + 6, bubble.y - 34);
          return (
            <g className="pointer-events-none bubble-in">
              <rect
                x={bx}
                y={by}
                width="164"
                height="26"
                rx="10"
                fill="#111827"
                opacity="0.92"
              />
              <text
                x={bx + 82}
                y={by + 16.5}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="10.5"
                fontWeight="700"
              >
                {bubble.text}
              </text>
            </g>
          );
        })()}
      </svg>
    </div>
  );
};
