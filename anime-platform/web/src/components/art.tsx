/** Illustrazioni originali per le opere dimostrative. Con i dati reali si usano i poster della fonte. */
import { useId, type ReactNode } from 'react';
import type { Anime } from '@/db/schema';

type Art = { sky: [string, string]; scene: 'citta' | 'mare' | 'monti' | 'spazio'; draw: ReactNode };
const N = '#0f0d22';
const L = '#ffb58c';
const M = '#ffe0bd';
const rows = (n: number, f: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => f(i));

const ART: Record<string, Art> = {
  'linea-9-per-il-mare': { sky: ['#1b2360', '#d9748a'], scene: 'citta', draw: <>
    <circle cx="112" cy="74" r="26" fill={M} /><path d="M0 128h160v112H0z" fill="#2a3f86" /><path d="M0 140h160M20 152h70M70 164h80" stroke="#5f74c4" strokeWidth="2" />
    <path d="M0 176h160v64H0z" fill={N} /><rect x="14" y="130" width="146" height="42" rx="9" fill="#f3f0fb" /><path d="M14 156h146v9H14z" fill="#5a3fd6" />
    {rows(5, (i) => <rect key={i} x={26 + i * 27} y="138" width="19" height="14" rx="2" fill={i === 2 ? L : '#ffcf9e'} />)}<path d="M0 178h160" stroke="#6d679a" strokeWidth="3" /></> },
  'il-custode-delle-maree': { sky: ['#0f2a4d', '#2f7f9d'], scene: 'mare', draw: <>
    <circle cx="106" cy="64" r="24" fill="#f6ead0" /><path d="M0 130q40-18 80 0t80 0v110H0z" fill="#17516f" /><path d="M0 164q40-18 80 0t80 0v76H0z" fill="#0e3550" />
    <path d="M52 184V98h20v86z" fill="#f3f0fb" /><path d="M62 98h10v86H62z" fill="#b9c3da" /><path d="M52 118h20v14H52zM52 148h20v14H52z" fill="#c9566b" /><path d="M48 98h28M53 84h18v14H53z" stroke={N} strokeWidth="3" fill={L} /><path d="M50 84l12-12 12 12z" fill={N} /><path d="M34 184q28-14 58 0l14 56H20z" fill="#081c2c" /></> },
  'lanterne-di-novembre': { sky: ['#2a1238', '#8c2f5b'], scene: 'monti', draw: <>
    {([[36, 60, 1], [84, 40, 1.3], [128, 78, 0.9], [62, 112, 0.8]] as const).map(([x, y, s]) => <g key={x}><path d={`M${x} 0V${y}`} stroke="#12081c" /><ellipse cx={x} cy={y + 18 * s} rx={15 * s} ry={19 * s} fill="#ff9a6b" /><ellipse cx={x - 4 * s} cy={y + 18 * s} rx={6 * s} ry={17 * s} fill="#ffd0a0" /></g>)}
    <path d="M0 190q80-46 160 0v50H0z" fill="#12081c" /><path d="M50 200v-36h60v36zM38 164h84l-14-18H52z" fill="#1d0f2b" /><path d="M66 176h28v24H66z" fill={L} /></> },
  'officina-orione': { sky: ['#10142e', '#3a4ea0'], scene: 'spazio', draw: <>
    <circle cx="80" cy="92" r="54" fill="#c9cfe8" /><path d="M80 38a54 54 0 0 1 0 108 70 70 0 0 0 0-108z" fill="#8f98c4" /><circle cx="58" cy="80" r="9" fill="#a7afd4" /><circle cx="74" cy="114" r="6" fill="#a7afd4" />
    <path d="M0 208h160v32H0z" fill="#090b1c" /><path d="M46 208l10-56q24-26 48 0l10 56z" fill="#e6e2f5" /><path d="M80 139q14 2 24 13l10 56H80z" fill="#a9a5c8" /><circle cx="80" cy="168" r="11" fill="#141a3a" /><circle cx="77" cy="165" r="4" fill={L} /><path d="M136 208V128l-26-14" stroke="#090b1c" strokeWidth="8" fill="none" /></> },
  'settimo-binario': { sky: ['#3b2a7a', '#e58a7a'], scene: 'citta', draw: <>
    <circle cx="80" cy="104" r="32" fill={M} /><path d="M0 140h160v100H0z" fill="#1c1640" /><path d="M72 140h16l52 100H20z" fill="#2f2664" /><path d="M66 162h28M58 184h44M48 210h64" stroke={N} strokeWidth="5" /><path d="M76 140L40 240M84 140l36 100" stroke={L} strokeWidth="3" /><path d="M130 200V74" stroke={N} strokeWidth="5" /><rect x="112" y="66" width="36" height="22" rx="3" fill={N} /><text x="130" y="82" textAnchor="middle" fontSize="15" fontWeight="700" fill={L}>7</text></> },
  'la-serra-sul-tetto': { sky: ['#14324a', '#6f9f96'], scene: 'citta', draw: <>
    <path d="M24 130L80 84l56 46v66H24z" fill="#cfe8dc" /><path d="M80 84l56 46v66H80z" fill="#93bfb0" /><path d="M40 196c0-30 14-34 16-46 6 14 16 20 12 46M92 196c-2-26 10-30 14-44 6 16 16 22 14 44" fill="#1f6a55" /><path d="M24 130h112M52 107v89M80 84v112M108 107v89" stroke="#14324a" strokeWidth="3" fill="none" /><path d="M0 196h160v44H0z" fill="#0a1c2b" /><path d="M12 196v-18h136v18" stroke="#0a1c2b" strokeWidth="3" fill="none" /></> },
  'balena-di-nuvole': { sky: ['#27408f', '#f2b6a8'], scene: 'monti', draw: <>
    <path d="M18 104q12-46 66-42 40 4 50 36l16-14q6 22-14 32-14 26-56 26-54 0-62-38z" fill="#eef0ff" /><path d="M20 112q30 18 62 14t48-10q-14 26-50 26-50 0-60-30z" fill="#aab6e6" /><circle cx="44" cy="98" r="3.5" fill="#1b2360" /><path d="M70 122q6 20 22 22" stroke="#8c9ad6" strokeWidth="7" fill="none" strokeLinecap="round" />
    <path d="M0 200q30-22 56-6 24-24 54-4 26-14 50 6v44H0z" fill="#fff" opacity=".85" /><path d="M0 218q40-16 80 0t80-2v24H0z" fill="#d6dcf7" /></> },
  'pioggia-sul-quartiere-12': { sky: ['#0a1022', '#1d3b5c'], scene: 'citta', draw: <>
    <path d="M0 76h38v164H0zM122 56h38v184h-38z" fill="#0b1426" /><path d="M38 104h26v136H38zM98 92h24v148H98z" fill="#142743" />{rows(6, (i) => <path key={i} d={`M8 ${94 + i * 20}h8M22 ${94 + i * 20}h8M130 ${74 + i * 22}h8M144 ${74 + i * 22}h8`} stroke={i % 3 ? '#3f6d92' : L} strokeWidth="7" />)}
    <path d="M64 178a18 16 0 0 1 36 0z" fill="#c9566b" /><path d="M82 162v36M74 184h16l5 34H69z" stroke={N} strokeWidth="2" fill={N} /><path d="M0 218h160v22H0z" fill="#081021" />{rows(16, (i) => <path key={i} d={`M${(i * 37) % 160} ${(i * 53) % 190}l-6 20`} stroke="#7fa9cc" strokeWidth="1.4" opacity=".7" />)}</> },
  'il-gigante-gentile': { sky: ['#3a2c63', '#e6a273'], scene: 'monti', draw: <>
    <path d="M0 176q50-34 90-14t70-8v86H0z" fill="#5b3f7a" /><path d="M48 206v-64q0-18 32-18t32 18v64z" fill="#c8bfd9" /><path d="M80 124q32 0 32 18v64H80z" fill="#9186ad" /><rect x="62" y="84" width="36" height="34" rx="9" fill="#dcd5ea" /><path d="M80 84h9a9 9 0 0 1 9 9v16a9 9 0 0 1-9 9h-9z" fill="#a79cc2" /><rect x="68" y="96" width="24" height="7" rx="3" fill={N} /><circle cx="86" cy="99.500" r="2.500" fill={L} /><path d="M42 148v44M118 148v44" stroke="#b3a8cb" strokeWidth="14" strokeLinecap="round" /><path d="M0 204q80-14 160 0v36H0z" fill="#241a42" /><path d="M118 184q8-10 14 0l-3 8h-8z" fill={L} /></> },
  'tasti-bianchi': { sky: ['#1a1838', '#6d4fa8'], scene: 'citta', draw: <>
    <circle cx="80" cy="70" r="34" fill="#f3f0fb" opacity=".92" /><path d="M46 132q34-34 68 0v16H46z" fill={N} /><g transform="rotate(-8 80 190)"><path d="M-10 150h190v100H-10z" fill="#f3f0fb" />{rows(10, (i) => <path key={i} d={`M${-10 + i * 20} 150v100`} stroke="#b9b1d6" strokeWidth="2" />)}<path d="M50 150h20v100H50z" fill={L} /></g></> },
  'due-ruote-fino-a-capo': { sky: ['#1f6f9f', '#f7c9a0'], scene: 'mare', draw: <>
    <circle cx="44" cy="58" r="22" fill="#fff1d6" /><path d="M0 120h160v60H0z" fill="#1c5f8a" /><path d="M0 168q90-26 160-8v80H0z" fill="#173b52" /><g stroke="#f3f0fb" strokeWidth="4" fill="none"><circle cx="54" cy="182" r="22" /><circle cx="114" cy="182" r="22" /><path d="M54 182l18-32h30l12 32M72 150l12 32 18-32M66 142h12M102 150l-4-14h12" stroke={L} /></g></> },
  'te-delle-cinque-e-un-quarto': { sky: ['#3a1f4a', '#c9745f'], scene: 'citta', draw: <>
    <circle cx="80" cy="72" r="36" fill="#fff1dc" /><path d="M80 72V48M80 72l19 8" stroke={N} strokeWidth="4" strokeLinecap="round" /><circle cx="80" cy="72" r="3" fill={N} /><path d="M0 194h160v46H0z" fill="#1d0f2b" /><path d="M46 148h62q0 44-31 44t-31-44z" fill="#f3f0fb" /><path d="M77 148h31q0 44-31 44z" fill="#c9bfdf" /><path d="M108 156q18 0 14 14t-20 8" stroke="#c9bfdf" strokeWidth="6" fill="none" /><path d="M66 138q-6-8 0-16M84 138q-6-8 0-16" stroke="#fff" strokeWidth="3" fill="none" opacity=".7" /></> },
  'la-volpe-del-quarto-piano': { sky: ['#232a6b', '#b05a9a'], scene: 'citta', draw: <>
    <circle cx="112" cy="58" r="22" fill={M} /><path d="M0 164h160v76H0z" fill="#171440" /><path d="M-6 164h172v9H-6z" fill={N} />{rows(4, (i) => <rect key={i} x={14 + i * 36} y="188" width="22" height="26" fill={i === 1 ? '#ffcf9e' : '#2a2566'} />)}
    <path d="M104 164q34-6 30-42-4-18-16-10 6 28-22 28z" fill="#e8743f" /><path d="M126 108q12 0 8 16l-12-4z" fill="#fff" /><path d="M58 164q-4-42 24-50 28 10 28 50z" fill="#f08a4b" /><path d="M56 116l-8-32 18 12h16l18-12-6 32-19 16z" fill="#f08a4b" /><path d="M60 118l15 14 15-14-15 4z" fill="#fff" /><path d="M64 110l6 2M86 110l-6 2" stroke={N} strokeWidth="3" /></> },
  'stazione-polare': { sky: ['#06182c', '#1e6a78'], scene: 'monti', draw: <>
    <path d="M0 60q40-36 80-8t80-22v34q-40 14-80-4T0 98z" fill="#58c9b4" opacity=".55" /><path d="M0 150l34-36 26 24 34-46 30 40 36-20v90H0z" fill="#a9c6d8" /><path d="M94 92l30 40 36-20v60H76z" fill="#6f95ad" /><path d="M0 176q80-16 160 0v64H0z" fill="#e8f1f7" /><path d="M46 188v-22q34-26 68 0v22z" fill="#c9566b" /><path d="M46 188v-6h68v6z" fill="#7a2f45" /><rect x="58" y="166" width="12" height="11" fill="#ffcf9e" /><rect x="88" y="166" width="12" height="11" fill="#ffcf9e" /><path d="M108 160V112" stroke={N} strokeWidth="3" /><circle cx="108" cy="110" r="4" fill={L} /></> },
  sottorete: { sky: ['#4a2f9a', '#f0917f'], scene: 'citta', draw: <>
    <circle cx="104" cy="70" r="27" fill="#fff1dc" /><path d="M104 43q-14 22 0 54M79 62q26 4 50 20M84 88q22-8 46-24" stroke="#d6bfae" strokeWidth="3" fill="none" /><path d="M0 116h160M0 178h160" stroke="#f3f0fb" strokeWidth="5" />{rows(12, (i) => <path key={i} d={`M${i * 15} 116v62`} stroke="#f3f0fb" strokeWidth="1.500" opacity=".7" />)}{rows(3, (i) => <path key={i} d={`M0 ${131 + i * 15}h160`} stroke="#f3f0fb" strokeWidth="1.500" opacity=".7" />)}<path d="M36 240v-62l-6-54M54 240v-62l12-60" stroke={N} strokeWidth="11" strokeLinecap="round" /><circle cx="46" cy="156" r="13" fill={N} /><path d="M28 182h34v58H28z" fill={N} /></> },
  'orologiaio-di-sera': { sky: ['#241c52', '#a45b8f'], scene: 'citta', draw: <>
    <path d="M44 240V92l36-46 36 46v148z" fill="#1a1540" /><path d="M80 46l36 46v148H80z" fill="#120e30" /><circle cx="80" cy="122" r="28" fill="#ffe7c7" /><circle cx="80" cy="122" r="23" fill="none" stroke="#b98d6c" strokeWidth="2" strokeDasharray="2 10" /><path d="M80 122V104M80 122l-13 9" stroke={N} strokeWidth="4" strokeLinecap="round" /><path d="M72 172h16v26H72z" fill={L} /><path d="M0 210h160v30H0z" fill={N} /></> },
  'ombrelli-rossi': { sky: ['#1c1f3a', '#8a93b8'], scene: 'monti', draw: <>
    {rows(9, (i) => <path key={i} d={`M${(i * 43) % 160} ${(i * 31) % 110}l-7 22`} stroke="#dfe4f5" strokeWidth="1.500" opacity=".6" />)}{([[40, 116, 1], [122, 104, 0.85], [82, 146, 1.4]] as const).map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-6 0h12l7 74h-26z" fill="#12132a" /><path d="M-32 2Q0-40 32 2 0-8-32 2z" fill="#d8364f" /><path d="M0-19Q24-14 32 2 16-4 0-4z" fill="#a3203a" /><path d="M0-22v24" stroke="#12132a" strokeWidth="2" /></g>)}<path d="M0 226h160v14H0z" fill="#12132a" /></> },
  'ultimo-avamposto': { sky: ['#0b0a20', '#5a2f7d'], scene: 'spazio', draw: <>
    <circle cx="124" cy="196" r="78" fill="#d9748a" /><path d="M124 118a78 78 0 0 1 36 148 96 96 0 0 0-36-148z" fill="#9c4570" />{rows(14, (i) => <circle key={i} cx={(i * 47) % 158} cy={(i * 29) % 110} r={i % 3 ? 1 : 1.8} fill="#fff" />)}<g transform="rotate(-18 66 104)"><ellipse cx="66" cy="104" rx="50" ry="15" fill="none" stroke="#e6e2f5" strokeWidth="8" /><path d="M58 60h16v88H58z" fill="#c9c3e0" /><path d="M66 60h8v88h-8z" fill="#8f88b5" /><path d="M62 72h6v6h-6zM62 88h6v6h-6z" fill={L} /></g></> },
  'mercato-di-mezzanotte': { sky: ['#141a4a', '#6b3fa0'], scene: 'citta', draw: <>
    <circle cx="36" cy="48" r="17" fill={M} /><path d="M0 70q80 34 160 0" stroke={N} strokeWidth="2" fill="none" />{rows(5, (i) => <circle key={i} cx={22 + i * 29} cy={[80, 88, 91, 88, 80][i]} r="7" fill={i % 2 ? '#ff9a6b' : '#ffd0a0'} />)}<path d="M14 128h132v88H14z" fill="#241a52" /><path d="M8 128h144l-10-24H18z" fill="#d8364f" />{rows(4, (i) => <path key={i} d={`M${29 + i * 34} 104h17l3 24h-22z`} fill="#f3f0fb" />)}<path d="M26 142h108v34H26z" fill="#ffcf9e" /><path d="M46 176v-14a8 8 0 0 1 16 0v14zM78 176v-22h12v22zM104 176a10 10 0 0 1 20 0z" fill="#5a3fd6" /><path d="M10 176h140v12H10z" fill={N} /><path d="M0 214h160v26H0z" fill={N} /></> },
  'settimo-binario-ritorno': { sky: ['#0d1836', '#5d6fb0'], scene: 'citta', draw: <>
    <path d="M0 176h160v64H0z" fill="#dfe6f7" /><path d="M62 176h36l40 64H22z" fill="#aab6d9" /><path d="M71 176L44 240M89 176l27 64" stroke="#3b4a80" strokeWidth="3" /><path d="M54 176v-52q0-20 26-20t26 20v52z" fill="#2a3f86" /><path d="M80 104q26 0 26 20v52H80z" fill="#1c2c66" /><rect x="62" y="118" width="36" height="22" rx="4" fill="#ffcf9e" /><circle cx="66" cy="160" r="6" fill={M} /><circle cx="94" cy="160" r="6" fill={M} />{rows(18, (i) => <circle key={i} cx={(i * 53) % 160} cy={(i * 37) % 200} r={1.5 + (i % 3) * 0.6} fill="#fff" />)}</> },
};
const DEFAULT: Art = { sky: ['#141a4a', '#5a3fa8'], scene: 'citta', draw: null };

function Sky({ id, sky }: { id: string; sky: [string, string] }) {
  return <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor={sky[0]} /><stop offset=".82" stopColor={sky[1]} /></linearGradient></defs>;
}

export function Poster({ show, eager = false }: { show: Pick<Anime, 'art' | 'posterUrl' | 'title'>; eager?: boolean }) {
  const id = useId();
  if (show.posterUrl) {
    // eslint-disable-next-line @next/next/no-img-element -- immagini già ridimensionate dalla fonte
    return <img className="poster" src={show.posterUrl} alt="" width={500} height={750} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
  }
  const a = ART[show.art ?? ''];
  if (!a) return <div className="poster poster-empty" aria-hidden="true">{show.title}</div>;
  return (
    <svg className="poster" viewBox="0 0 160 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <Sky id={id} sky={a.sky} /><rect width="160" height="240" fill={`url(#${id})`} />{a.draw}
    </svg>
  );
}

const cloud = (x: number, y: number, s: number, fill: string) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 46Q8 18 48 20 70-10 116 0 158-8 170 28 214 18 232 46z" fill={fill} />;
const pole = (x: number, y: number, s: number) => <g stroke={N} fill="none"><path d={`M${x} 440V${y}`} strokeWidth={7 * s} /><path d={`M${x - 38 * s} ${y + 22 * s}h${76 * s}M${x - 28 * s} ${y + 44 * s}h${56 * s}`} strokeWidth={5 * s} /><rect x={x + 5 * s} y={y + 56 * s} width={20 * s} height={32 * s} rx={4 * s} fill={N} stroke="none" /></g>;

const SCENES: Record<Art['scene'], ReactNode> = {
  citta: <>
    <circle cx="846" cy="190" r="70" fill={M} />{cloud(610, 160, 1.4, '#b476c4')}{cloud(940, 116, 1.1, '#8a63c9')}
    <path d="M0 300Q220 210 460 272T900 246t300 16v178H0z" fill="#4a3796" /><path d="M0 340Q300 270 620 318t580-30v152H0z" fill="#2c2468" />
    {rows(15, (i) => { const x = 600 + i * 43; const y = 322 + ((i * 37) % 5) * 9 - i * 2.2; const w = 34 + (i * 13) % 14; return <g key={i}><path d={`M${x - 7} ${y}L${x + w / 2} ${y - w * 0.34}L${x + w + 7} ${y}z`} fill={N} /><path d={`M${x} ${y}h${w}v130h-${w}z`} fill="#17143a" />{i % 3 !== 1 && <><path d={`M${x + w * 0.18} ${y + 11}h${w * 0.24}v13h-${w * 0.24}z`} fill="#ffcf9e" /><path d={`M${x + w * 0.56} ${y + 11}h${w * 0.24}v13h-${w * 0.24}z`} fill={L} /></>}</g>; })}
    <path d="M0 372Q400 338 760 394t440-8v54H0z" fill={N} /><path d="M250 150Q405 188 560 84 785 122 1010 46 1150 84 1290 20M560 106Q785 144 1010 74 1150 112 1290 48" stroke={N} strokeWidth="2" fill="none" />{pole(560, 62, 0.9)}{pole(1010, 18, 1.3)}</>,
  mare: <>
    <circle cx="880" cy="150" r="66" fill={M} />{cloud(600, 120, 1.3, '#ffffff55')}{cloud(980, 84, 1, '#ffffff40')}
    <path d="M0 250h1200v190H0z" fill="#17516f" /><path d="M790 268h180M820 290h120M770 314h220M840 338h90" stroke={M} strokeWidth="5" opacity=".7" strokeLinecap="round" /><path d="M0 318q150-34 300 0t300 0 300 0 300 0v122H0z" fill="#0e3550" /><path d="M960 440q30-190 150-206 60 0 90 34v172z" fill="#081c2c" /><path d="M1082 236V120h34v116z" fill="#f3f0fb" /><path d="M1099 120h17v116h-17z" fill="#b9c3da" /><path d="M1076 120h46M1086 96h26v24h-26z" stroke={N} strokeWidth="4" fill={L} /><path d="M1080 96l19-18 19 18z" fill={N} /><path d="M0 384q200-40 420-6t560 20v42H0z" fill="#081c2c" /></>,
  monti: <>
    <circle cx="800" cy="112" r="54" fill={M} />{cloud(900, 96, 1.2, '#ffffff45')}<path d="M380 330L640 150l110 90L930 70l330 270v100H380z" fill="#5a4a94" /><path d="M930 70l330 270v100H1010z" fill="#41347a" /><path d="M930 70l78 64-34 22-30-20-38 28-34-28z" fill="#f3f0fb" /><path d="M0 330q240-80 520-20t680-30v160H0z" fill="#2b2160" />
    {rows(22, (i) => { const x = 460 + i * 36; const h = 46 + (i * 29) % 34; const y = 372 - (i % 4) * 7; return <path key={i} d={`M${x} ${y}l17-${h} 17 ${h}z`} fill="#191340" />; })}<path d="M0 372q400-34 760 6t440-16v78H0z" fill={N} /></>,
  spazio: <>
    {rows(60, (i) => <circle key={i} cx={(i * 197) % 1200} cy={(i * 71) % 330} r={i % 5 ? 1.3 : 2.4} fill="#fff" />)}<circle cx="930" cy="190" r="150" fill="#c9cfe8" /><path d="M930 40a150 150 0 0 1 0 300 200 200 0 0 0 0-300z" fill="#8f98c4" /><circle cx="860" cy="150" r="26" fill="#a7afd4" /><circle cx="905" cy="258" r="17" fill="#a7afd4" /><circle cx="956" cy="112" r="12" fill="#a7afd4" />
    <path d="M0 360q300-40 620-8t580-14v102H0z" fill="#1a1f4a" /><path d="M640 356l24-90q46-50 92 0l24 90z" fill="#e6e2f5" /><path d="M710 243q27 2 46 23l24 90h-70z" fill="#a9a5c8" /><circle cx="710" cy="296" r="17" fill="#141a3a" /><circle cx="705" cy="291" r="6" fill={L} /><path d="M0 396q400-34 800 0t400-6v50H0z" fill="#090b1c" /></>,
};

/** Immagine larga per le testate. */
export function Backdrop({ show }: { show: Pick<Anime, 'art' | 'backdropUrl'> }) {
  const id = useId();
  // eslint-disable-next-line @next/next/no-img-element
  if (show.backdropUrl) return <img className="backdrop" src={show.backdropUrl} alt="" />;
  const a = ART[show.art ?? ''] ?? DEFAULT;
  return (
    <svg className="backdrop" viewBox="0 0 1200 430" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <Sky id={id} sky={a.sky} /><rect width="1200" height="430" fill={`url(#${id})`} />{SCENES[a.scene]}
    </svg>
  );
}
