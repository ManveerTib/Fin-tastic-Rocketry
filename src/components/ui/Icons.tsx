interface P {
  size?: number;
}
const base = (size: number) => ({ width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, 'aria-hidden': true as const, focusable: false as const });

export const ArrowDown = ({ size = 13 }: P) => (
  <svg {...base(size)} className="ico ico--down"><path d="M8 2.5v11M3.5 9 8 13.5 12.5 9" /></svg>
);
export const ArrowRight = ({ size = 13 }: P) => (
  <svg {...base(size)} className="ico ico--right"><path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" /></svg>
);
export const ArrowUpRight = ({ size = 13 }: P) => (
  <svg {...base(size)} className="ico ico--ur"><path d="M4 12 12 4M5.5 4H12v6.5" /></svg>
);
export const Plus = ({ size = 13 }: P) => (
  <svg {...base(size)}><path d="M8 3v10M3 8h10" /></svg>
);
export const Minus = ({ size = 13 }: P) => (
  <svg {...base(size)}><path d="M3 8h10" /></svg>
);
export const Reset = ({ size = 13 }: P) => (
  <svg {...base(size)}><path d="M3 8a5 5 0 1 0 1.8-3.8M3 2.5v3h3" /></svg>
);
