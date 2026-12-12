import React, { useId } from 'react';
import type { GlowStyleId } from '../types';
import {
  formatPlayerTitleDisplayText,
  isCustomCrestTitleStyle,
} from '../utils/playerTitle';

interface PlayerTitleBadgeProps {
  text: string;
  glow?: GlowStyleId | string | null;
  size?: 'sm' | 'md';
  className?: string;
}

export function PlayerTitleBadge({
  text,
  glow,
  size = 'md',
  className = '',
}: PlayerTitleBadgeProps) {
  const cleanText = formatPlayerTitleDisplayText(text || '');
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  if (!cleanText) return null;

  if (!isCustomCrestTitleStyle(glow)) {
    const sizeClasses =
      size === 'sm' ? 'text-[10px] py-0.5 px-2' : '';
    return (
      <span
        className={`player-title ${sizeClasses} ${glow || 'glow-cyber'} ${className}`.trim()}
      >
        {cleanText}
      </span>
    );
  }

  const isSmall = size === 'sm';
  const wingWidth = isSmall ? 22 : 30;
  const wingHeight = isSmall ? 26 : 36;
  const rubyWidth = isSmall ? 22 : 28;
  const rubyHeight = isSmall ? 20 : 25;

  const goldWingGradId = `gold-wing-${uid}`;
  const goldWingDeepId = `gold-wing-deep-${uid}`;
  const goldMountId = `gold-mount-${uid}`;
  const rubyBaseId = `ruby-base-${uid}`;
  const rubyClipId = `ruby-clip-${uid}`;
  const boltGlowId = `bolt-glow-${uid}`;

  return (
    <span
      data-testid="player-title-royal-badge"
      data-size={size}
      className={`player-title-royal-root ${
        isSmall ? 'mt-[4px] mb-[1px]' : 'mt-[7px] mb-[2px]'
      } ${className}`.trim()}
      aria-label={cleanText}
    >
      {/* Left Golden Wing + Flanking Moving Lightning */}
      <span
        aria-hidden="true"
        className={`relative z-0 shrink-0 pointer-events-none ${
          isSmall ? '-mr-[6px]' : '-mr-[8px]'
        }`}
        style={{ width: wingWidth, height: wingHeight }}
      >
        <svg
          viewBox="0 0 38 42"
          className="w-full h-full overflow-visible"
          fill="none"
        >
          <defs>
            <linearGradient id={goldWingGradId} x1="0" y1="4" x2="38" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fff4b8" />
              <stop offset="38%" stopColor="#f2bc38" />
              <stop offset="78%" stopColor="#c78516" />
              <stop offset="100%" stopColor="#854f07" />
            </linearGradient>
            <linearGradient id={goldWingDeepId} x1="4" y1="12" x2="36" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f5c955" />
              <stop offset="55%" stopColor="#b97814" />
              <stop offset="100%" stopColor="#693d04" />
            </linearGradient>
            <filter id={boltGlowId} x="-35%" y="-35%" width="170%" height="170%">
              <feGaussianBlur stdDeviation="1.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Back wing tier */}
          <path
            d="M36 28 C25 27 16 22 6 12 C12 20 20 25 35 30 Z"
            fill={`url(#${goldWingDeepId})`}
            stroke="#3d2304"
            strokeWidth="1.2"
          />
          {/* Primary 4 golden wing feathers */}
          <path
            d="M37 18 C25 16 14 11 2 2 C8 12 19 18 35 21 Z"
            fill={`url(#${goldWingGradId})`}
            stroke="#3d2304"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M36 21 C25 20 15 17 5 11 C11 19 20 23 35 24 Z"
            fill={`url(#${goldWingGradId})`}
            stroke="#3d2304"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M35 24 C25 24 16 22 8 19 C14 25 23 28 35 28 Z"
            fill={`url(#${goldWingGradId})`}
            stroke="#3d2304"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M35 28 C27 29 20 29 14 27 C19 32 27 33 36 32 Z"
            fill={`url(#${goldWingDeepId})`}
            stroke="#3d2304"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Moving lightning arc skimming around left wing */}
          <path
            d="M3 3 L10 7 L8 11 L17 14 L15 18 L26 21 L24 25 L34 29"
            pathLength={100}
            stroke="#38bdf8"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#${boltGlowId})`}
            className="royal-lightning-flow-a"
          />
          <path
            d="M3 3 L10 7 L8 11 L17 14 L15 18 L26 21 L24 25 L34 29"
            pathLength={100}
            stroke="#f0f9ff"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="royal-lightning-flow-a"
          />
        </svg>
      </span>

      {/* Golden Framed Capsule + Indigo Interior + Moving Lightning Across Rim & Text + Top Gleaming Ruby */}
      <span
        className={`player-title-royal-bezel z-10 ${
          isSmall ? 'p-[2px]' : 'p-[2.5px]'
        }`}
      >
        {/* Top & Bottom Rim Flowing Lightning Aura */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 44"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -inset-x-[4px] -inset-y-[4px] w-[calc(100%+8px)] h-[calc(100%+8px)] z-20 overflow-visible"
          fill="none"
        >
          <path
            d="M14 10 L36 6 L42 9 L68 5 L78 8 L104 5 M116 5 L144 8 L156 5 L182 9 L190 6 L208 11"
            pathLength={100}
            stroke="#38bdf8"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="royal-lightning-flow-a"
          />
          <path
            d="M14 10 L36 6 L42 9 L68 5 L78 8 L104 5 M116 5 L144 8 L156 5 L182 9 L190 6 L208 11"
            pathLength={100}
            stroke="#f0f9ff"
            strokeWidth="0.95"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="royal-lightning-flow-a"
          />
          <path
            d="M206 34 L182 38 L172 35 L144 39 L134 36 L108 39 L96 36 L68 39 L58 35 L30 38 L14 33"
            pathLength={100}
            stroke="#38bdf8"
            strokeWidth="2.0"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="royal-lightning-flow-b"
          />
          <path
            d="M206 34 L182 38 L172 35 L144 39 L134 36 L108 39 L96 36 L68 39 L58 35 L30 38 L14 33"
            pathLength={100}
            stroke="#ffffff"
            strokeWidth="0.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="royal-lightning-flow-b"
          />
        </svg>

        {/* Deep Royal-Indigo Chamber */}
        <span
          className={`player-title-royal-core ${
            isSmall ? 'px-2.5 py-[3px]' : 'px-4 py-[5px]'
          }`}
        >
          {/* Thin Flowing Lightning Filaments Weaving Across the Lettering */}
          <svg
            aria-hidden="true"
            viewBox="0 0 200 30"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full z-[4]"
            fill="none"
          >
            <path
              d="M4 18 L24 13 L30 17 L52 10 L60 15 L84 9 L92 14 L118 8 L126 14 L152 9 L160 15 L182 11 L196 15"
              pathLength={100}
              stroke="#7dd3fc"
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.72}
              className="royal-lightning-text-bolt"
            />
            <path
              d="M4 18 L24 13 L30 17 L52 10 L60 15 L84 9 L92 14 L118 8 L126 14 L152 9 L160 15 L182 11 L196 15"
              pathLength={100}
              stroke="#ffffff"
              strokeWidth="0.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.85}
              className="royal-lightning-text-bolt"
            />
            <path
              d="M196 20 L174 23 L166 19 L140 24 L130 20 L102 24 L94 19 L68 23 L58 19 L34 24 L24 20 L4 22"
              pathLength={100}
              stroke="#bae6fd"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.55}
              className="royal-lightning-flow-b"
            />
          </svg>

          {/* Crisp High-Contrast Text + Electric Wave Sweep Layer */}
          <span
            className={`relative inline-block ${
              isSmall ? 'text-[10.5px]' : 'text-[12.5px]'
            }`}
          >
            <span className="player-title-royal-text-base">{cleanText}</span>
            <span aria-hidden="true" className="player-title-royal-text-wave">
              {cleanText}
            </span>
          </span>
        </span>

        {/* Top-Center Ornate Gold Setting & Gleaming Red Ruby */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-30 ${
            isSmall ? '-top-[8px]' : '-top-[10px]'
          }`}
          style={{ width: rubyWidth, height: rubyHeight }}
        >
          <svg viewBox="0 0 36 32" className="w-full h-full overflow-visible" fill="none">
            <defs>
              <linearGradient id={goldMountId} x1="4" y1="2" x2="32" y2="30" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fff3b0" />
                <stop offset="45%" stopColor="#e8ae28" />
                <stop offset="100%" stopColor="#824c06" />
              </linearGradient>
              <linearGradient id={rubyBaseId} x1="10" y1="4" x2="26" y2="24" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ff5f7e" />
                <stop offset="38%" stopColor="#e11d38" />
                <stop offset="76%" stopColor="#a30820" />
                <stop offset="100%" stopColor="#630313" />
              </linearGradient>
              <clipPath id={rubyClipId}>
                <polygon points="18,4.5 25.5,9.5 25.5,19 18,24.5 10.5,19 10.5,9.5" />
              </clipPath>
            </defs>

            {/* Ornate Golden Crown Mount */}
            <path
              d="M4 18 C7 14 9 11 11 9 L18 2 L25 9 C27 11 29 14 32 18 C28 19 25 22 18 29 C11 22 8 19 4 18 Z"
              fill={`url(#${goldMountId})`}
              stroke="#3b2104"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />

            {/* Faceted Crimson Ruby Gem */}
            <g className="royal-ruby-glow">
              <polygon
                points="18,4.5 25.5,9.5 25.5,19 18,24.5 10.5,19 10.5,9.5"
                fill={`url(#${rubyBaseId})`}
                stroke="#4a0310"
                strokeWidth="1"
              />
              {/* Ruby Facets */}
              <polygon points="18,4.5 25.5,9.5 21.5,12 14.5,12 10.5,9.5" fill="#ff748f" opacity="0.55" />
              <polygon points="18,9.5 21.5,12 21.5,16.5 18,19 14.5,16.5 14.5,12" fill="#dc143c" opacity="0.85" />
              <polygon points="14.5,16.5 18,19 18,24.5 10.5,19" fill="#700315" opacity="0.72" />
              <polygon points="21.5,16.5 25.5,19 18,24.5 18,19" fill="#8f071d" opacity="0.75" />

              {/* Animated Glossy Crimson-White Sheen Sweep Clipped to Ruby */}
              <g clipPath={`url(#${rubyClipId})`}>
                <rect
                  x="0"
                  y="0"
                  width="9"
                  height="28"
                  transform="rotate(24 18 14)"
                  fill="rgba(255, 240, 244, 0.72)"
                  className="royal-ruby-sheen"
                />
              </g>
            </g>

            {/* Twin White Starlight Glints Matching Artwork */}
            <path
              d="M14 5 L14.8 7.5 L17.3 8.3 L14.8 9.1 L14 11.6 L13.2 9.1 L10.7 8.3 L13.2 7.5 Z"
              fill="#ffffff"
              className="royal-ruby-glint-a"
            />
            <path
              d="M22.5 16.5 L23.1 18.4 L25 19 L23.1 19.6 L22.5 21.5 L21.9 19.6 L20 19 L21.9 18.4 Z"
              fill="#ffe4ea"
              className="royal-ruby-glint-b"
            />
          </svg>
        </span>
      </span>

      {/* Right Golden Wing (Mirrored) + Flanking Moving Lightning */}
      <span
        aria-hidden="true"
        className={`relative z-0 shrink-0 pointer-events-none ${
          isSmall ? '-ml-[6px]' : '-ml-[8px]'
        }`}
        style={{ width: wingWidth, height: wingHeight }}
      >
        <svg
          viewBox="0 0 38 42"
          className="w-full h-full overflow-visible scale-x-[-1]"
          fill="none"
        >
          <path
            d="M36 28 C25 27 16 22 6 12 C12 20 20 25 35 30 Z"
            fill={`url(#${goldWingDeepId})`}
            stroke="#3d2304"
            strokeWidth="1.2"
          />
          <path
            d="M37 18 C25 16 14 11 2 2 C8 12 19 18 35 21 Z"
            fill={`url(#${goldWingGradId})`}
            stroke="#3d2304"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M36 21 C25 20 15 17 5 11 C11 19 20 23 35 24 Z"
            fill={`url(#${goldWingGradId})`}
            stroke="#3d2304"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M35 24 C25 24 16 22 8 19 C14 25 23 28 35 28 Z"
            fill={`url(#${goldWingGradId})`}
            stroke="#3d2304"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M35 28 C27 29 20 29 14 27 C19 32 27 33 36 32 Z"
            fill={`url(#${goldWingDeepId})`}
            stroke="#3d2304"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          <path
            d="M3 3 L10 7 L8 11 L17 14 L15 18 L26 21 L24 25 L34 29"
            pathLength={100}
            stroke="#38bdf8"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#${boltGlowId})`}
            className="royal-lightning-flow-b"
          />
          <path
            d="M3 3 L10 7 L8 11 L17 14 L15 18 L26 21 L24 25 L34 29"
            pathLength={100}
            stroke="#f0f9ff"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="royal-lightning-flow-b"
          />
        </svg>
      </span>
    </span>
  );
}
