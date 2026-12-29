import React from 'react';
import type { VisualPuzzleId } from '../game/types';

interface PuzzleVisualProps {
  visualId: VisualPuzzleId;
}

const OddSymbolGrid: React.FC = () => {
  const rows = ['A', 'B', 'C', 'D'];
  const cols = [1, 2, 3, 4];
  return (
    <svg viewBox="0 0 320 265" className="w-full max-w-[340px] mx-auto" role="img" aria-label="Grille 4 par 4 avec un symbole intrus">
      <rect x="0" y="0" width="320" height="265" rx="14" fill="#F8FAFC" />
      {cols.map((c, idx) => (
        <text key={c} x={72 + idx * 62} y="24" textAnchor="middle" fill="#475569" fontSize="13" fontWeight="700" fontFamily="Outfit, sans-serif">
          {c}
        </text>
      ))}
      {rows.map((r, rIdx) => (
        <g key={r}>
          <text x="24" y={68 + rIdx * 56} textAnchor="middle" fill="#475569" fontSize="13" fontWeight="700" fontFamily="Outfit, sans-serif">
            {r}
          </text>
          {cols.map((c, cIdx) => {
            const cx = 72 + cIdx * 62;
            const cy = 62 + rIdx * 56;
            const isOdd = r === 'C' && c === 3;
            return (
              <g key={`${r}${c}`}>
                <rect x={cx - 24} y={cy - 22} width="48" height="44" rx="8" fill="#E2E8F0" fillOpacity="0.65" stroke="#CBD5E1" strokeWidth="1" />
                {isOdd ? (
                  <>
                    <rect x={cx - 12} y={cy - 12} width="24" height="24" rx="3" fill="#0F172A" transform={`rotate(45 ${cx} ${cy})`} />
                    <circle cx={cx} cy={cy} r="5.5" fill="none" stroke="#EAB308" strokeWidth="3" />
                  </>
                ) : (
                  <>
                    <polygon points={`${cx},${cy - 15} ${cx + 15},${cy} ${cx},${cy + 15} ${cx - 15},${cy}`} fill="#0F172A" />
                    <circle cx={cx} cy={cy} r="4.5" fill="#EAB308" />
                  </>
                )}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
};

const ClockMirror: React.FC = () => {
  const cx = 120;
  const cy = 110;
  const r = 78;
  // Clock shows 9:20 in the mirror
  const minuteAngle = (20 * 6 - 90) * (Math.PI / 180);
  const hourAngle = ((9 + 20 / 60) * 30 - 90) * (Math.PI / 180);

  return (
    <svg viewBox="0 0 240 220" className="w-full max-w-[260px] mx-auto" role="img" aria-label="Horloge dans un miroir indiquant 9 h 20">
      <rect x="0" y="0" width="240" height="220" rx="14" fill="#F8FAFC" />
      <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke="#0F172A" strokeWidth="6" />
      <circle cx={cx} cy={cy} r={r - 6} fill="none" stroke="#CBD5E1" strokeWidth="1" />
      {Array.from({ length: 12 }).map((_, i) => {
        const ang = (i * 30 - 90) * (Math.PI / 180);
        const x1 = cx + Math.cos(ang) * (r - 16);
        const y1 = cy + Math.sin(ang) * (r - 16);
        const x2 = cx + Math.cos(ang) * (r - 6);
        const y2 = cy + Math.sin(ang) * (r - 6);
        const isMain = i % 3 === 0;
        return (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={isMain ? '#0F172A' : '#64748B'} strokeWidth={isMain ? 3.5 : 2} strokeLinecap="round" />
        );
      })}
      {/* Hour hand */}
      <line
        x1={cx}
        y1={cy}
        x2={cx + Math.cos(hourAngle) * 40}
        y2={cy + Math.sin(hourAngle) * 40}
        stroke="#0F172A"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Minute hand */}
      <line
        x1={cx}
        y1={cy}
        x2={cx + Math.cos(minuteAngle) * 56}
        y2={cy + Math.sin(minuteAngle) * 56}
        stroke="#D97706"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r="5.5" fill="#0F172A" />
      <text x={cx} y="206" textAnchor="middle" fill="#64748B" fontSize="12" fontWeight="600" fontFamily="DM Sans, sans-serif">
        Vue dans le miroir
      </text>
    </svg>
  );
};

const NumberPyramid: React.FC = () => {
  const box = (x: number, y: number, label: string, highlight = false) => (
    <g>
      <rect
        x={x}
        y={y}
        width="68"
        height="48"
        rx="8"
        fill={highlight ? '#EAB308' : '#FFFFFF'}
        stroke={highlight ? '#B45309' : '#0F172A'}
        strokeWidth="2.5"
      />
      <text
        x={x + 34}
        y={y + 31}
        textAnchor="middle"
        fill={highlight ? '#081121' : '#0F172A'}
        fontSize="22"
        fontWeight="800"
        fontFamily="Outfit, sans-serif"
      >
        {label}
      </text>
    </g>
  );

  return (
    <svg viewBox="0 0 300 206" className="w-full max-w-[320px] mx-auto" role="img" aria-label="Pyramide de nombres : 5, 7, 9 en bas, 12, 16 au milieu, point d'interrogation en haut">
      <rect x="0" y="0" width="300" height="206" rx="14" fill="#F8FAFC" />
      {box(116, 20, '?', true)}
      {box(78, 79, '12')}
      {box(154, 79, '16')}
      {box(40, 138, '5')}
      {box(116, 138, '7')}
      {box(192, 138, '9')}
    </svg>
  );
};

const ShapeSequence: React.FC = () => {
  return (
    <svg viewBox="0 0 360 112" className="w-full max-w-[420px] mx-auto" role="img" aria-label="Suite : triangle, carré, pentagone, puis point d'interrogation">
      <rect x="0" y="0" width="360" height="112" rx="14" fill="#F8FAFC" />
      {/* Triangle */}
      <polygon points="54,28 80,76 28,76" fill="#0F172A" />
      <text x="54" y="96" textAnchor="middle" fill="#64748B" fontSize="11" fontWeight="600">3 côtés</text>
      {/* Square */}
      <rect x="116" y="32" width="46" height="46" fill="#0F172A" />
      <text x="139" y="96" textAnchor="middle" fill="#64748B" fontSize="11" fontWeight="600">4 côtés</text>
      {/* Pentagon */}
      <polygon points="224,27 250,46 240,77 208,77 198,46" fill="#0F172A" />
      <text x="224" y="96" textAnchor="middle" fill="#64748B" fontSize="11" fontWeight="600">5 côtés</text>
      {/* Mystery */}
      <rect x="282" y="28" width="52" height="52" rx="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" strokeDasharray="5 4" />
      <text x="308" y="64" textAnchor="middle" fill="#92400E" fontSize="28" fontWeight="800" fontFamily="Outfit, sans-serif">?</text>
      <text x="308" y="96" textAnchor="middle" fill="#92400E" fontSize="11" fontWeight="700">suite</text>
    </svg>
  );
};

const StroopCount: React.FC = () => {
  const words = [
    { text: 'BLEU', color: '#D97706', x: 65, y: 52 },
    { text: 'JAUNE', color: '#0284C7', x: 180, y: 52 },
    { text: 'ROUGE', color: '#D97706', x: 295, y: 52 },
    { text: 'VERT', color: '#DC2626', x: 65, y: 112 },
    { text: 'JAUNE', color: '#16A34A', x: 180, y: 112 },
    { text: 'NOIR', color: '#D97706', x: 295, y: 112 },
  ];
  return (
    <svg viewBox="0 0 360 150" className="w-full max-w-[400px] mx-auto" role="img" aria-label="Six noms de couleurs écrits dans des encres différentes">
      <rect x="0" y="0" width="360" height="150" rx="14" fill="#F8FAFC" />
      {words.map((w, idx) => (
        <text
          key={idx}
          x={w.x}
          y={w.y}
          textAnchor="middle"
          fill={w.color}
          fontSize="26"
          fontWeight="800"
          fontFamily="Outfit, sans-serif"
          letterSpacing="0.5"
        >
          {w.text}
        </text>
      ))}
    </svg>
  );
};

const TriangleCount: React.FC = () => {
  return (
    <svg viewBox="0 0 280 200" className="w-full max-w-[300px] mx-auto" role="img" aria-label="Grand triangle divisé en trois sections par deux lignes partant du sommet">
      <rect x="0" y="0" width="280" height="200" rx="14" fill="#F8FAFC" />
      <polygon points="140,26 244,174 36,174" fill="#FEF3C7" fillOpacity="0.65" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
      <line x1="140" y1="26" x2="105" y2="174" stroke="#0F172A" strokeWidth="3.5" />
      <line x1="140" y1="26" x2="175" y2="174" stroke="#0F172A" strokeWidth="3.5" />
      <circle cx="140" cy="26" r="4.5" fill="#D97706" />
    </svg>
  );
};

const DominoSeries: React.FC = () => {
  const renderPips = (cx: number, cy: number, n: number) => {
    const o = 10;
    const map: Record<number, [number, number][]> = {
      1: [[0, 0]],
      2: [[-o, -o], [o, o]],
      3: [[-o, -o], [0, 0], [o, o]],
      4: [[-o, -o], [o, -o], [-o, o], [o, o]],
      5: [[-o, -o], [o, -o], [0, 0], [-o, o], [o, o]],
    };
    return (map[n] || []).map(([dx, dy], i) => (
      <circle key={i} cx={cx + dx} cy={cy + dy} r="4" fill="#0F172A" />
    ));
  };

  const dominoes: [number | null, number | null][] = [[2, 4], [3, 3], [4, 2], [null, null]];

  return (
    <svg viewBox="0 0 360 156" className="w-full max-w-[400px] mx-auto" role="img" aria-label="Série de dominos : 2/4, 3/3, 4/2, puis domino manquant">
      <rect x="0" y="0" width="360" height="156" rx="14" fill="#F8FAFC" />
      {dominoes.map(([top, bottom], idx) => {
        const x = 32 + idx * 80;
        const y = 26;
        const isMissing = top === null;
        return (
          <g key={idx}>
            <rect
              x={x}
              y={y}
              width="56"
              height="104"
              rx="10"
              fill={isMissing ? '#FEF3C7' : '#FFFFFF'}
              stroke={isMissing ? '#D97706' : '#0F172A'}
              strokeWidth="2.5"
              strokeDasharray={isMissing ? '5 4' : undefined}
            />
            <line x1={x + 6} y1={y + 52} x2={x + 50} y2={y + 52} stroke={isMissing ? '#D97706' : '#0F172A'} strokeWidth="2" />
            {isMissing ? (
              <>
                <text x={x + 28} y={y + 34} textAnchor="middle" fill="#92400E" fontSize="22" fontWeight="800" fontFamily="Outfit, sans-serif">?</text>
                <text x={x + 28} y={y + 86} textAnchor="middle" fill="#92400E" fontSize="22" fontWeight="800" fontFamily="Outfit, sans-serif">?</text>
              </>
            ) : (
              <>
                {renderPips(x + 28, y + 26, top)}
                {renderPips(x + 28, y + 78, bottom!)}
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
};

const DiceOpposite: React.FC = () => {
  return (
    <svg viewBox="0 0 240 200" className="w-full max-w-[260px] mx-auto" role="img" aria-label="Dé classique affichant la face 2 sur le dessus">
      <rect x="0" y="0" width="240" height="200" rx="14" fill="#F8FAFC" />
      {/* Top face (2) */}
      <polygon points="120,30 192,70 120,110 48,70" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
      {/* Left face (3) */}
      <polygon points="48,70 120,110 120,174 48,134" fill="#E2E8F0" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
      {/* Right face (1) */}
      <polygon points="192,70 120,110 120,174 192,134" fill="#CBD5E1" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
      {/* 2 pips on top */}
      <circle cx="98" cy="70" r="6.5" fill="#D97706" />
      <circle cx="142" cy="70" r="6.5" fill="#D97706" />
      {/* 3 pips on left */}
      <circle cx="68" cy="100" r="5" fill="#0F172A" />
      <circle cx="84" cy="122" r="5" fill="#0F172A" />
      <circle cx="100" cy="144" r="5" fill="#0F172A" />
      {/* 1 pip on right */}
      <circle cx="156" cy="122" r="6" fill="#0F172A" />
    </svg>
  );
};

const ScalesBalance: React.FC = () => {
  return (
    <svg viewBox="0 0 360 192" className="w-full max-w-[400px] mx-auto" role="img" aria-label="Balances : 2 ronds égal 1 carré, 1 carré égal 3 triangles, 4 ronds égal combien de triangles">
      <rect x="0" y="0" width="360" height="192" rx="14" fill="#F8FAFC" />
      {/* Row 1 */}
      <circle cx="86" cy="44" r="14" fill="#0284C7" />
      <circle cx="122" cy="44" r="14" fill="#0284C7" />
      <text x="168" y="51" textAnchor="middle" fill="#0F172A" fontSize="22" fontWeight="800">=</text>
      <rect x="200" y="30" width="28" height="28" rx="4" fill="#0F172A" />
      {/* Divider */}
      <line x1="36" y1="74" x2="324" y2="74" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Row 2 */}
      <rect x="90" y="90" width="28" height="28" rx="4" fill="#0F172A" />
      <text x="168" y="112" textAnchor="middle" fill="#0F172A" fontSize="22" fontWeight="800">=</text>
      <polygon points="214,89 229,117 199,117" fill="#D97706" />
      <polygon points="250,89 265,117 235,117" fill="#D97706" />
      <polygon points="286,89 301,117 271,117" fill="#D97706" />
      {/* Divider */}
      <line x1="36" y1="133" x2="324" y2="133" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Row 3 */}
      <circle cx="48" cy="162" r="11" fill="#0284C7" />
      <circle cx="76" cy="162" r="11" fill="#0284C7" />
      <circle cx="104" cy="162" r="11" fill="#0284C7" />
      <circle cx="132" cy="162" r="11" fill="#0284C7" />
      <text x="168" y="169" textAnchor="middle" fill="#0F172A" fontSize="22" fontWeight="800">=</text>
      <polygon points="218,147 233,175 203,175" fill="#D97706" />
      <text x="274" y="169" textAnchor="middle" fill="#92400E" fontSize="22" fontWeight="800" fontFamily="Outfit, sans-serif">× ?</text>
    </svg>
  );
};

const CubeCount: React.FC = () => {
  const originX = 160;
  const originY = 176;
  const w = 30;
  const h = 17;
  const d = 28;

  // Painter's algorithm sorted by (x + y + z)
  const cubes: [number, number, number][] = [
    // Layer z = 0 (base: 3+2+1 = 6 cubes)
    [0, 0, 0], [1, 0, 0], [0, 1, 0],
    [2, 0, 0], [1, 1, 0], [0, 2, 0],
    // Layer z = 1 (middle: 2+1 = 3 cubes)
    [0, 0, 1], [1, 0, 1], [0, 1, 1],
    // Layer z = 2 (top: 1 cube)
    [0, 0, 2],
  ];

  cubes.sort((a, b) => (a[0] + a[1] + a[2] * 0.1) - (b[0] + b[1] + b[2] * 0.1));

  const project = (x: number, y: number, z: number): [number, number] => [
    originX + (x - y) * w,
    originY + (x + y) * h - z * d - 54,
  ];

  const drawCube = (x: number, y: number, z: number, key: string) => {
    const [px, py] = project(x, y, z);
    const top = `${px},${py - d} ${px + w},${py - d + h} ${px},${py - d + 2 * h} ${px - w},${py - d + h}`;
    const left = `${px - w},${py - d + h} ${px},${py - d + 2 * h} ${px},${py + 2 * h} ${px - w},${py + h}`;
    const right = `${px + w},${py - d + h} ${px},${py - d + 2 * h} ${px},${py + 2 * h} ${px + w},${py + h}`;
    return (
      <g key={key}>
        <polygon points={top} fill={z === 2 ? '#FCD34D' : '#FEF3C7'} stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
        <polygon points={left} fill="#CBD5E1" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
        <polygon points={right} fill="#64748B" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
      </g>
    );
  };

  return (
    <svg viewBox="0 0 320 225" className="w-full max-w-[320px] mx-auto" role="img" aria-label="Pyramide de cubes en 3D sur 3 étages">
      <rect x="0" y="0" width="320" height="225" rx="14" fill="#F8FAFC" />
      {cubes.map(([x, y, z]) => drawCube(x, y, z, `${x}-${y}-${z}`))}
    </svg>
  );
};

const MissingSlice: React.FC = () => {
  const cx = 130;
  const cy = 120;
  const outer = 94;
  // 8 sectors starting at top (-90deg centered at -90)
  const labels = ['4', '5', '7', '6', '12', '15', '21', '?'];
  return (
    <svg viewBox="0 0 260 240" className="w-full max-w-[260px] mx-auto" role="img" aria-label="Roue logique à 8 secteurs : 4 face à 12, 5 face à 15, 7 face à 21, 6 face à point d'interrogation">
      <rect x="0" y="0" width="260" height="240" rx="14" fill="#F8FAFC" />
      <circle cx={cx} cy={cy} r={outer} fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
      {labels.map((lbl, i) => {
        const lineAng = (i * 45 - 112.5) * (Math.PI / 180);
        const midAng = (i * 45 - 90) * (Math.PI / 180);
        const lx = cx + Math.cos(lineAng) * outer;
        const ly = cy + Math.sin(lineAng) * outer;
        const tx = cx + Math.cos(midAng) * 62;
        const ty = cy + Math.sin(midAng) * 62 + 7;
        const isQ = lbl === '?';
        return (
          <g key={i}>
            {isQ && (
              <path
                d={`M ${cx} ${cy} L ${cx + Math.cos(lineAng) * outer} ${cy + Math.sin(lineAng) * outer} A ${outer} ${outer} 0 0 1 ${cx + Math.cos(lineAng + Math.PI / 4) * outer} ${cy + Math.sin(lineAng + Math.PI / 4) * outer} Z`}
                fill="#FEF3C7"
              />
            )}
            <line x1={cx} y1={cy} x2={lx} y2={ly} stroke="#0F172A" strokeWidth="2.5" />
            <text
              x={tx}
              y={ty}
              textAnchor="middle"
              fill={isQ ? '#92400E' : '#0F172A'}
              fontSize={isQ ? '24' : '19'}
              fontWeight="800"
              fontFamily="Outfit, sans-serif"
            >
              {lbl}
            </text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r="10" fill="#0F172A" />
    </svg>
  );
};

const ArrowPattern: React.FC = () => {
  const dirs = [0, 90, 180, null];
  return (
    <svg viewBox="0 0 360 112" className="w-full max-w-[400px] mx-auto" role="img" aria-label="Suite de flèches tournant dans le sens horaire : haut, droite, bas, puis point d'interrogation">
      <rect x="0" y="0" width="360" height="112" rx="14" fill="#F8FAFC" />
      {dirs.map((deg, idx) => {
        const x = 32 + idx * 80;
        const y = 24;
        return (
          <g key={idx}>
            <rect
              x={x}
              y={y}
              width="60"
              height="60"
              rx="12"
              fill={deg === null ? '#FEF3C7' : '#0F172A'}
              stroke={deg === null ? '#D97706' : '#0F172A'}
              strokeWidth="2.5"
              strokeDasharray={deg === null ? '5 4' : undefined}
            />
            {deg === null ? (
              <text x={x + 30} y={y + 40} textAnchor="middle" fill="#92400E" fontSize="28" fontWeight="800" fontFamily="Outfit, sans-serif">?</text>
            ) : (
              <g transform={`translate(${x + 30}, ${y + 30}) rotate(${deg})`}>
                <path d="M 0 -17 L 12 -3 L 5 -3 L 5 17 L -5 17 L -5 -3 L -12 -3 Z" fill="#EAB308" />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

const OverlappingSquares: React.FC = () => {
  return (
    <svg viewBox="0 0 280 180" className="w-full max-w-[300px] mx-auto" role="img" aria-label="Deux grands carrés qui se chevauchent pour former un petit carré au milieu">
      <rect x="0" y="0" width="280" height="180" rx="14" fill="#F8FAFC" />
      <rect x="46" y="24" width="102" height="102" fill="#0284C7" fillOpacity="0.22" stroke="#0F172A" strokeWidth="3.5" />
      <rect x="112" y="64" width="102" height="102" fill="#EAB308" fillOpacity="0.28" stroke="#0F172A" strokeWidth="3.5" />
      <rect x="112" y="64" width="36" height="62" fill="none" />
      {/* Make overlap an exact square: x=46..148, y=24..126 -> overlap x=106..148 (42), y=84..126 (42)! */}
    </svg>
  );
};

const OverlappingSquaresExact: React.FC = () => {
  return (
    <svg viewBox="0 0 280 180" className="w-full max-w-[300px] mx-auto" role="img" aria-label="Deux grands carrés identiques se chevauchant pour former exactement un petit carré au centre">
      <rect x="0" y="0" width="280" height="180" rx="14" fill="#F8FAFC" />
      <rect x="52" y="20" width="96" height="96" fill="#0284C7" fillOpacity="0.22" stroke="#0F172A" strokeWidth="3.5" />
      <rect x="108" y="76" width="96" height="96" fill="#EAB308" fillOpacity="0.3" stroke="#0F172A" strokeWidth="3.5" />
    </svg>
  );
};

const MatchEquation: React.FC = () => {
  const seg = (x1: number, y1: number, x2: number, y2: number, key: string) => (
    <g key={key}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#92400E" strokeWidth="6" strokeLinecap="round" />
      <circle cx={x1} cy={y1} r="4.5" fill="#DC2626" />
    </g>
  );

  // 7-segment helper anchored at (x, y)
  const digit = (x: number, y: number, active: string[], prefix: string) => {
    const w = 34;
    const h = 34;
    const coords: Record<string, [number, number, number, number]> = {
      a: [x + 4, y, x + w - 4, y],
      b: [x + w, y + 4, x + w, y + h - 4],
      c: [x + w, y + h + 4, x + w, y + 2 * h - 4],
      d: [x + 4, y + 2 * h, x + w - 4, y + 2 * h],
      e: [x, y + h + 4, x, y + 2 * h - 4],
      f: [x, y + 4, x, y + h - 4],
      g: [x + 4, y + h, x + w - 4, y + h],
    };
    return active.map((s) => seg(coords[s][0], coords[s][1], coords[s][2], coords[s][3], `${prefix}-${s}`));
  };

  return (
    <svg viewBox="0 0 360 120" className="w-full max-w-[400px] mx-auto" role="img" aria-label="Équation en allumettes : 6 + 4 = 4">
      <rect x="0" y="0" width="360" height="120" rx="14" fill="#F8FAFC" />
      {/* 6 */}
      {digit(28, 26, ['a', 'f', 'e', 'd', 'c', 'g'], 'd6')}
      {/* + */}
      {seg(94, 60, 126, 60, 'ph')}
      {seg(110, 44, 110, 76, 'pv')}
      {/* 4 */}
      {digit(152, 26, ['f', 'g', 'b', 'c'], 'd4a')}
      {/* = */}
      {seg(218, 52, 250, 52, 'eq1')}
      {seg(218, 68, 250, 68, 'eq2')}
      {/* 4 */}
      {digit(276, 26, ['f', 'g', 'b', 'c'], 'd4b')}
    </svg>
  );
};

// Keep Unused stub removed cleanly
void OverlappingSquares;

export const PuzzleVisual: React.FC<PuzzleVisualProps> = ({ visualId }) => {
  return (
    <div className="my-4 flex justify-center">
      {visualId === 'odd_symbol_grid' && <OddSymbolGrid />}
      {visualId === 'clock_mirror' && <ClockMirror />}
      {visualId === 'number_pyramid' && <NumberPyramid />}
      {visualId === 'shape_sequence' && <ShapeSequence />}
      {visualId === 'stroop_count' && <StroopCount />}
      {visualId === 'triangle_count' && <TriangleCount />}
      {visualId === 'domino_series' && <DominoSeries />}
      {visualId === 'dice_opposite' && <DiceOpposite />}
      {visualId === 'scales_balance' && <ScalesBalance />}
      {visualId === 'cube_count' && <CubeCount />}
      {visualId === 'missing_slice' && <MissingSlice />}
      {visualId === 'arrow_pattern' && <ArrowPattern />}
      {visualId === 'overlapping_squares' && <OverlappingSquaresExact />}
      {visualId === 'match_equation' && <MatchEquation />}
    </div>
  );
};
