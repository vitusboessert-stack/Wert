import React from 'react';
import { CategoryId } from '../types/finance';

interface CategoryIconProps {
  category: CategoryId;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

/**
 * Custom SF-Symbols-inspired hierarchical vector glyphs:
 * Combines a soft translucent body fill with crisp rounded Apple-style strokes.
 */
export const CategoryIcon: React.FC<CategoryIconProps> = ({
  category,
  size = 19,
  strokeWidth = 1.75,
  className = '',
}) => {
  const svgProps = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    className,
    'aria-hidden': true as const,
  };

  switch (category) {
    case 'wohnen':
      return (
        <svg {...svgProps}>
          <path
            d="M4.2 10.6L12 4.2l7.8 6.4v8.2a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2v-8.2Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.75 20.8v-5.6a1.75 1.75 0 0 1 1.75-1.75h1a1.75 1.75 0 0 1 1.75 1.75v5.6"
            fill="currentColor"
            fillOpacity="0.32"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </svg>
      );

    case 'lebensmittel':
      return (
        <svg {...svgProps}>
          <path
            d="M5.2 8.5h13.6l1 10.3a2.1 2.1 0 0 1-2.1 2.2H6.3a2.1 2.1 0 0 1-2.1-2.2l1-10.3Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <path
            d="M8.5 8.5V6.8a3.5 3.5 0 0 1 7 0v1.7"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <path
            d="M9.5 12.2v.6M14.5 12.2v.6"
            stroke="currentColor"
            strokeWidth={strokeWidth + 0.35}
            strokeLinecap="round"
          />
        </svg>
      );

    case 'mobilitaet':
      return (
        <svg {...svgProps}>
          <path
            d="M5.2 11.5l1.6-4.4A2.2 2.2 0 0 1 8.85 5.7h6.3a2.2 2.2 0 0 1 2.05 1.4l1.6 4.4"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="3.6"
            y="11.2"
            width="16.8"
            height="6.4"
            rx="2.2"
            fill="currentColor"
            fillOpacity="0.24"
            stroke="currentColor"
            strokeWidth={strokeWidth}
          />
          <circle cx="7.4" cy="14.4" r="1.05" fill="currentColor" />
          <circle cx="16.6" cy="14.4" r="1.05" fill="currentColor" />
          <path
            d="M6.2 17.6v1.7M17.8 17.6v1.7"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </svg>
      );

    case 'abos':
      return (
        <svg {...svgProps}>
          <rect
            x="3.8"
            y="5.2"
            width="16.4"
            height="13.6"
            rx="3.4"
            fill="currentColor"
            fillOpacity="0.18"
          />
          <path
            d="M17.2 8.2H8.4a3.2 3.2 0 0 0-3.2 3.2v.4"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <path
            d="M15.4 6.2l2.2 2-2.2 2"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.8 15.8h8.8a3.2 3.2 0 0 0 3.2-3.2v-.4"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <path
            d="M8.6 17.8l-2.2-2 2.2-2"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'freizeit':
      return (
        <svg {...svgProps}>
          <path
            d="M4.6 9.6h10.8v5.5a4.6 4.6 0 0 1-4.6 4.6H9.2a4.6 4.6 0 0 1-4.6-4.6V9.6Z"
            fill="currentColor"
            fillOpacity="0.24"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <path
            d="M15.4 10.8h1.8a2.3 2.3 0 0 1 0 4.6h-1.8"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <path
            d="M8 5.2c0 1 .7 1.4.7 2.2M11.8 4.6c0 1 .7 1.4.7 2.4"
            stroke="currentColor"
            strokeWidth={strokeWidth - 0.15}
            strokeLinecap="round"
          />
        </svg>
      );

    case 'gesundheit':
      return (
        <svg {...svgProps}>
          <path
            d="M12 20.1s-7.4-4.6-7.4-10.2A4.3 4.3 0 0 1 12 6.8a4.3 4.3 0 0 1 7.4 3.1c0 5.6-7.4 10.2-7.4 10.2Z"
            fill="currentColor"
            fillOpacity="0.24"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <path
            d="M9.6 11.8h4.8M12 9.4v4.8"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </svg>
      );

    case 'gehalt':
      return (
        <svg {...svgProps}>
          <rect
            x="3.6"
            y="7.4"
            width="16.8"
            height="12.2"
            rx="2.8"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth={strokeWidth}
          />
          <path
            d="M8.8 7.4V5.9a1.5 1.5 0 0 1 1.5-1.5h3.4a1.5 1.5 0 0 1 1.5 1.5v1.5"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <path
            d="M3.8 12.2h16.4"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeOpacity="0.65"
          />
          <rect x="10.4" y="11" width="3.2" height="2.4" rx="0.9" fill="currentColor" />
        </svg>
      );

    case 'freelance':
      return (
        <svg {...svgProps}>
          <rect
            x="4.5"
            y="5.2"
            width="15"
            height="10.4"
            rx="2"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth={strokeWidth}
          />
          <path
            d="M2.8 18.6h18.4"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <path
            d="M9.5 10.4l1.7 1.7 3.3-3.3"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'dividenden':
      return (
        <svg {...svgProps}>
          <circle
            cx="12"
            cy="12"
            r="8.4"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth={strokeWidth}
          />
          <path
            d="M8.2 14.3l2.6-2.8 2 1.8 3-3.6"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13.6 9.5h2.3v2.3"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'rueckerstattung':
      return (
        <svg {...svgProps}>
          <circle cx="12" cy="12" r="8.2" fill="currentColor" fillOpacity="0.16" />
          <path
            d="M6.4 9.2A7 7 0 0 1 18.6 11M17.6 14.8A7 7 0 0 1 5.4 13"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <path
            d="M6 6.2v3.2h3.2M18 17.8v-3.2h-3.2"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'etf':
      return (
        <svg {...svgProps}>
          <circle
            cx="12"
            cy="12"
            r="8.3"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth={strokeWidth}
          />
          <ellipse
            cx="12"
            cy="12"
            rx="3.7"
            ry="8.3"
            stroke="currentColor"
            strokeWidth={strokeWidth - 0.15}
          />
          <path
            d="M4.2 12h15.6"
            stroke="currentColor"
            strokeWidth={strokeWidth - 0.15}
            strokeLinecap="round"
          />
        </svg>
      );

    case 'aktien':
      return (
        <svg {...svgProps}>
          <rect x="4.5" y="12.2" width="3.4" height="6.8" rx="1.2" fill="currentColor" fillOpacity="0.35" stroke="currentColor" strokeWidth={strokeWidth - 0.15} />
          <rect x="10.3" y="8.4" width="3.4" height="10.6" rx="1.2" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth={strokeWidth - 0.15} />
          <rect x="16.1" y="5" width="3.4" height="14" rx="1.2" fill="currentColor" fillOpacity="0.4" stroke="currentColor" strokeWidth={strokeWidth - 0.15} />
        </svg>
      );

    case 'tagesgeld':
      return (
        <svg {...svgProps}>
          <path
            d="M4 9.2L12 4.6l8 4.6v1.2H4V9.2Z"
            fill="currentColor"
            fillOpacity="0.28"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <path
            d="M6.4 10.6v6.6M10.1 10.6v6.6M13.9 10.6v6.6M17.6 10.6v6.6"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <path
            d="M3.8 19.2h16.4"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </svg>
      );

    case 'krypto':
      return (
        <svg {...svgProps}>
          <circle
            cx="12"
            cy="12"
            r="8.3"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth={strokeWidth}
          />
          <path
            d="M12 7.2l3.8 4.8-3.8 4.8-3.8-4.8L12 7.2Z"
            fill="currentColor"
            fillOpacity="0.35"
            stroke="currentColor"
            strokeWidth={strokeWidth - 0.15}
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'sonstiges':
    default:
      return (
        <svg {...svgProps}>
          <rect
            x="4.5"
            y="4.5"
            width="6.4"
            height="6.4"
            rx="2"
            fill="currentColor"
            fillOpacity="0.28"
            stroke="currentColor"
            strokeWidth={strokeWidth}
          />
          <rect
            x="13.1"
            y="4.5"
            width="6.4"
            height="6.4"
            rx="2"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth={strokeWidth}
          />
          <rect
            x="4.5"
            y="13.1"
            width="6.4"
            height="6.4"
            rx="2"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth={strokeWidth}
          />
          <rect
            x="13.1"
            y="13.1"
            width="6.4"
            height="6.4"
            rx="2"
            fill="currentColor"
            fillOpacity="0.28"
            stroke="currentColor"
            strokeWidth={strokeWidth}
          />
        </svg>
      );
  }
};

/**
 * Apple-style gradient squircle icon container with subtle top specular rim
 */
const SQUIRCLE_THEMES: Record<CategoryId, string> = {
  wohnen: 'from-indigo-400/25 via-indigo-500/15 to-indigo-600/5 text-indigo-300',
  lebensmittel: 'from-emerald-400/25 via-emerald-500/15 to-emerald-600/5 text-emerald-300',
  mobilitaet: 'from-teal-400/25 via-teal-500/15 to-teal-600/5 text-teal-300',
  abos: 'from-violet-400/25 via-violet-500/15 to-violet-600/5 text-violet-300',
  freizeit: 'from-amber-400/25 via-amber-500/15 to-amber-600/5 text-amber-300',
  gesundheit: 'from-orange-400/25 via-orange-500/15 to-orange-600/5 text-orange-300',
  sonstiges: 'from-slate-400/22 via-slate-500/12 to-slate-600/5 text-slate-300',
  gehalt: 'from-emerald-400/25 via-emerald-500/15 to-emerald-600/5 text-emerald-300',
  freelance: 'from-blue-400/25 via-blue-500/15 to-blue-600/5 text-blue-300',
  dividenden: 'from-teal-400/25 via-teal-500/15 to-teal-600/5 text-teal-300',
  rueckerstattung: 'from-slate-400/22 via-slate-500/12 to-slate-600/5 text-slate-300',
  etf: 'from-blue-400/25 via-blue-500/15 to-blue-600/5 text-blue-300',
  aktien: 'from-indigo-400/25 via-indigo-500/15 to-indigo-600/5 text-indigo-300',
  tagesgeld: 'from-teal-400/25 via-teal-500/15 to-teal-600/5 text-teal-300',
  krypto: 'from-amber-400/25 via-amber-500/15 to-amber-600/5 text-amber-300',
};

interface CategoryIconBadgeProps {
  category: CategoryId;
  size?: 'sm' | 'md';
}

export const CategoryIconBadge: React.FC<CategoryIconBadgeProps> = ({ category, size = 'md' }) => {
  const theme = SQUIRCLE_THEMES[category] ?? SQUIRCLE_THEMES.sonstiges;
  const dims = size === 'sm' ? 'w-8 h-8 rounded-[10px]' : 'w-10 h-10 rounded-[13px]';
  const iconSize = size === 'sm' ? 16 : 20;

  return (
    <div
      className={`${dims} bg-gradient-to-b ${theme} ring-1 ring-inset ring-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] flex items-center justify-center shrink-0 transition-transform duration-150`}
    >
      <CategoryIcon category={category} size={iconSize} strokeWidth={1.75} />
    </div>
  );
};

interface AppleSummaryGlyphProps {
  kind: 'income' | 'expense' | 'investment' | 'cash';
  size?: number;
  className?: string;
}

export const AppleSummaryGlyph: React.FC<AppleSummaryGlyphProps> = ({
  kind,
  size = 20,
  className = '',
}) => {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    className,
    'aria-hidden': true as const,
  };

  if (kind === 'income') {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth={1.75} />
        <path d="M12 15.8V8.4M8.8 11.4L12 8.2l3.2 3.2" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (kind === 'expense') {
    return (
      <svg {...props}>
        <rect x="3.5" y="5.8" width="17" height="12.4" rx="3" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth={1.75} />
        <path d="M3.8 10.2h16.4" stroke="currentColor" strokeWidth={1.75} />
        <rect x="6.5" y="13.4" width="4.2" height="1.8" rx="0.9" fill="currentColor" />
      </svg>
    );
  }

  if (kind === 'investment') {
    return (
      <svg {...props}>
        <path
          d="M4.2 16.5l4.8-4.8 3.4 3.1 6.8-7.4v10.2a1.8 1.8 0 0 1-1.8 1.8H5.8a1.8 1.8 0 0 1-1.6-2.9Z"
          fill="currentColor"
          fillOpacity="0.22"
        />
        <path
          d="M4.5 16.4l4.5-4.7 3.4 3.1 6.6-7.2"
          stroke="currentColor"
          strokeWidth={1.85}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15.6 7.4h3.6V11"
          stroke="currentColor"
          strokeWidth={1.85}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg {...props}>
      <path
        d="M5.2 10.4a6.6 6.6 0 0 1 13.2 0v5.4a3.2 3.2 0 0 1-3.2 3.2H8.4a3.2 3.2 0 0 1-3.2-3.2v-5.4Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth={1.75}
      />
      <path d="M9.5 7.4h5" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" />
      <circle cx="12" cy="13.2" r="1.5" fill="currentColor" />
    </svg>
  );
};

interface AppleNavGlyphProps {
  tab: 'dashboard' | 'transactions' | 'budgets';
  active?: boolean;
  size?: number;
}

export const AppleNavGlyph: React.FC<AppleNavGlyphProps> = ({
  tab,
  active = false,
  size = 20,
}) => {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    'aria-hidden': true as const,
  };
  const fillOpacity = active ? 0.34 : 0.08;
  const strokeWidth = active ? 1.9 : 1.65;

  if (tab === 'dashboard') {
    return (
      <svg {...props}>
        <rect x="4" y="4" width="7" height="7" rx="2.2" fill="currentColor" fillOpacity={active ? 0.9 : 0.14} stroke="currentColor" strokeWidth={strokeWidth} />
        <rect x="13" y="4" width="7" height="7" rx="2.2" fill="currentColor" fillOpacity={fillOpacity} stroke="currentColor" strokeWidth={strokeWidth} />
        <rect x="4" y="13" width="7" height="7" rx="2.2" fill="currentColor" fillOpacity={fillOpacity} stroke="currentColor" strokeWidth={strokeWidth} />
        <rect x="13" y="13" width="7" height="7" rx="2.2" fill="currentColor" fillOpacity={active ? 0.9 : 0.14} stroke="currentColor" strokeWidth={strokeWidth} />
      </svg>
    );
  }

  if (tab === 'transactions') {
    return (
      <svg {...props}>
        <rect x="3.5" y="4.5" width="17" height="15" rx="3.4" fill="currentColor" fillOpacity={fillOpacity} stroke="currentColor" strokeWidth={strokeWidth} />
        <path d="M8 9.5h8M8 13h5.5M8 16.2h3.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg {...props}>
      <circle cx="12" cy="12" r="8.2" fill="currentColor" fillOpacity={fillOpacity} stroke="currentColor" strokeWidth={strokeWidth} />
      <path
        d="M12 3.8V12h8.2"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 3.8A8.2 8.2 0 0 1 20.2 12H12V3.8Z"
        fill="currentColor"
        fillOpacity={active ? 0.85 : 0.25}
      />
    </svg>
  );
};
