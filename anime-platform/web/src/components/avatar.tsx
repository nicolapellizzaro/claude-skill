const N = '#33296b';
const FACES = [
  ['#5a3fd6', <><circle key="a" cx="20" cy="20" r="9" fill="#ffe0bd" /><path key="b" d="M0 31q20-9 40 0v9H0z" fill={N} /></>],
  ['#d8364f', <path key="a" d="M4 23Q20 2 36 23 20 15 4 23zM19 20h2v13h-2z" fill="#f3f0fb" />],
  ['#17516f', <><path key="a" d="M16 34V13h8v21z" fill="#f3f0fb" /><path key="b" d="M14 13l6-6 6 6z" fill="#ffb58c" /><path key="c" d="M0 32h40v8H0z" fill={N} /></>],
  ['#b0653a', <path key="a" d="M11 9l5 6h8l5-6-1 13-8 9-8-9z" fill="#ffe0bd" />],
  ['#2a3f86', <path key="a" d="M7 14h26v11H7zM11 28h4v4h-4zM25 28h4v4h-4z" fill="#ffb58c" />],
  ['#1f6a55', <path key="a" d="M20 34V20Q8 20 9 8q11 0 11 9 0-9 11-9 1 12-11 12" fill="#cfe8dc" />],
] as const;
export function Avatar({ n }: { n: number }) {
  const [bg, face] = FACES[n] ?? FACES[0];
  return <svg className="avatar" viewBox="0 0 40 40" aria-hidden="true"><path d="M0 0h40v40H0z" fill={bg} />{face}</svg>;
}
