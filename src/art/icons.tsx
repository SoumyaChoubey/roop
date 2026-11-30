// Small line icons for the input screens.
const INK = '#2b2520';
const s = { fill: 'none', stroke: INK, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

const Sun = ({ cx = 24, cy = 22, r = 7, color = '#e0a526' }) => (
  <g><circle cx={cx} cy={cy} r={r} fill={color} stroke={INK} strokeWidth={1.6} />{Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return <line key={i} x1={cx + Math.cos(a) * (r + 3)} y1={cy + Math.sin(a) * (r + 3)} x2={cx + Math.cos(a) * (r + 6.5)} y2={cy + Math.sin(a) * (r + 6.5)} {...s} strokeWidth={1.6} />; })}</g>
);

export const ICONS = {
  humid: <svg viewBox="0 0 48 48"><Sun cx={20} cy={18} /><path d="M 34 28 q -4 6 0 9 q 4 -3 0 -9 Z M 26 34 q -3 4 0 6 q 3 -2 0 -6 Z" fill="#7fb7d9" stroke={INK} strokeWidth={1.4} /></svg>,
  dry: <svg viewBox="0 0 48 48"><Sun cx={24} cy={22} r={9} /></svg>,
  mild: <svg viewBox="0 0 48 48"><Sun cx={18} cy={18} r={6} /><path d="M 16 36 h 20 a 6 6 0 0 0 0 -12 a 8 8 0 0 0 -15 2 a 5 5 0 0 0 -5 10 Z" fill="#fff" stroke={INK} strokeWidth={1.6} /></svg>,
  cold: <svg viewBox="0 0 48 48"><g {...s} stroke="#4a7fb0">{[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a} 24 24)`}><line x1={24} y1={8} x2={24} y2={40} /><path d="M 20 12 L 24 16 L 28 12 M 20 36 L 24 32 L 28 36" /></g>)}</g></svg>,
  daylight: <svg viewBox="0 0 48 48"><rect x={8} y={8} width={32} height={32} rx={3} {...s} /><line x1={24} y1={8} x2={24} y2={40} {...s} /><line x1={8} y1={24} x2={40} y2={24} {...s} /><Sun cx={32} cy={16} r={3.5} /></svg>,
  paper: <svg viewBox="0 0 48 48"><circle cx={18} cy={20} r={8} fill="#d9b48f" stroke={INK} strokeWidth={1.6} /><path d="M 8 40 q 10 -10 20 0" {...s} /><rect x={29} y={10} width={13} height={18} rx={1} fill="#fff" stroke={INK} strokeWidth={1.6} /></svg>,
  hairBack: <svg viewBox="0 0 48 48"><circle cx={24} cy={10} r={5} fill="#2e2420" /><ellipse cx={24} cy={25} rx={11} ry={13} fill="#d9b48f" stroke={INK} strokeWidth={1.6} /><path d="M 13 21 Q 14 11 24 11 Q 34 11 35 21 Q 30 15 24 15 Q 18 15 13 21 Z" fill="#2e2420" /></svg>,
  noFilter: <svg viewBox="0 0 48 48"><path d="M 12 36 L 30 18" {...s} strokeWidth={3} /><path d="M 32 10 l 1.5 3.5 l 3.5 1.5 l -3.5 1.5 l -1.5 3.5 l -1.5 -3.5 l -3.5 -1.5 l 3.5 -1.5 Z" fill="#e0a526" stroke={INK} strokeWidth={1.2} /><circle cx={24} cy={24} r={17} {...s} stroke="#a3402c" /><line x1={12} y1={12} x2={36} y2={36} {...s} stroke="#a3402c" /></svg>,
  burn: <svg viewBox="0 0 48 48"><Sun cx={24} cy={16} r={6} /><ellipse cx={24} cy={36} rx={12} ry={6} fill="#f2a3a3" stroke={INK} strokeWidth={1.4} /></svg>,
  tan: <svg viewBox="0 0 48 48"><Sun cx={24} cy={16} r={6} /><ellipse cx={24} cy={36} rx={12} ry={6} fill="#a87450" stroke={INK} strokeWidth={1.4} /></svg>,
  both: <svg viewBox="0 0 48 48"><Sun cx={24} cy={16} r={6} /><ellipse cx={18} cy={36} rx={9} ry={5.5} fill="#f2a3a3" stroke={INK} strokeWidth={1.4} /><ellipse cx={30} cy={36} rx={9} ry={5.5} fill="#a87450" stroke={INK} strokeWidth={1.4} /></svg>,
  tape: <svg viewBox="0 0 48 48"><circle cx={20} cy={22} r={11} fill="#e0c060" stroke={INK} strokeWidth={1.6} /><circle cx={20} cy={22} r={4} fill="#fff" stroke={INK} strokeWidth={1.2} /><path d="M 31 22 L 44 22 L 44 30 L 26 30" fill="#e0c060" stroke={INK} strokeWidth={1.6} /><path d="M 34 22 v 3 M 38 22 v 3 M 42 22 v 3" stroke={INK} strokeWidth={1} /></svg>,
  camera: <svg viewBox="0 0 48 48"><rect x={6} y={14} width={36} height={24} rx={4} {...s} fill="#fff" /><path d="M 17 14 l 3 -5 h 8 l 3 5" {...s} /><circle cx={24} cy={26} r={7} {...s} fill="rgba(120,170,175,.25)" /></svg>,
  eye: <svg viewBox="0 0 48 48"><path d="M 4 24 Q 24 6 44 24 Q 24 42 4 24 Z" {...s} fill="#fff" /><circle cx={24} cy={24} r={6} fill="#2b2520" /></svg>,
};
