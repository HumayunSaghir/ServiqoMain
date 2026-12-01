'use client';

import Link from 'next/link';
import { useLang } from './Providers';

// Brand mark (the figure with the leaf) plus the "Serviqo" wordmark, drawn as one
// SVG so it scales with the height set by className. textLength pins the word's
// width, so the layout doesn't depend on font metrics.
export default function Logo({ reversed = false, className = 'h-8 sm:h-12 lg:h-[58px]', href = '/' }) {
  const { tr } = useLang();
  const primary = reversed ? '#ffffff' : 'var(--color-green-800, #0e4b35)';
  const accent = reversed ? 'var(--color-green-400, #78cc4a)' : 'var(--color-green-500, #6ab733)';
  const svg = (
    <svg viewBox="0 0 470 132" className={`${className} w-auto`} role="img" aria-label="Serviqo" dir="ltr" style={{ direction: 'ltr' }}>
      <image href={reversed ? '/brand/logo-mark-reversed.png' : '/brand/logo-mark.png'} x="0" y="2" width="124" height="128" preserveAspectRatio="xMidYMid meet" />
      <text
        x="140"
        y="94"
        textLength="322"
        lengthAdjust="spacingAndGlyphs"
        direction="ltr"
        unicodeBidi="isolate"
        style={{ fontFamily: 'var(--font-figtree, Figtree), system-ui, sans-serif', fontWeight: 700, fontSize: 92, letterSpacing: '-1px' }}
      >
        <tspan fill={primary}>Servi</tspan>
        <tspan fill={accent}>qo</tspan>
      </text>
    </svg>
  );
  return href ? (
    <Link href={href} aria-label={tr('Serviqo home')} className="inline-flex shrink-0 items-center">
      {svg}
    </Link>
  ) : (
    svg
  );
}
