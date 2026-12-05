import { createElement, useEffect, useRef, type ReactNode, type CSSProperties } from 'react';

/** Adds `data-in` once the element enters the viewport. CSS in base.css handles the motion. */
export function useInView<T extends HTMLElement>(threshold = 0.18) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      el.dataset.in = 'true';
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.in = 'true';
            io.unobserve(e.target);
          }
        }
      },
      { threshold, rootMargin: '0px 0px -6% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return ref;
}

interface RevealProps {
  children: ReactNode;
  as?: string;
  delay?: number;
  className?: string;
  style?: CSSProperties;
}

/** Fade + lift on enter. */
export function Reveal({ children, as = 'div', delay = 0, className = '', style }: RevealProps) {
  const ref = useInView<HTMLElement>();
  return createElement(
    as,
    { ref, className: `reveal ${className}`.trim(), style: { ...style, ['--d' as string]: `${delay}ms` } },
    children,
  );
}

interface Line {
  text: string;
  outline?: boolean;
}

/** Large masked headline: each line slides up from behind its own mask, staggered. */
export function MaskHeading({
  lines,
  as = 'h2',
  className = 'display',
}: {
  lines: Line[];
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}) {
  const ref = useInView<HTMLElement>(0.25);
  return createElement(
    as,
    { ref, className: `${className} mh` },
    lines.map((l, i) =>
      createElement(
        'span',
        { className: 'mask', key: i },
        createElement('span', { className: l.outline ? 'outline' : undefined, style: { ['--i' as string]: i } }, l.text),
      ),
    ),
  );
}
