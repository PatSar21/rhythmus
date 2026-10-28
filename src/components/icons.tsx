type IconProps = { className?: string };

/** Linien-Icons aus dem Design-Handoff v4: 24er-Raster, Strich 1,8, runde Enden. */
const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
  // Symbole sind Schmuck; die Bedeutung steht immer im Text oder im aria-label
  // des Knopfs. Ohne das liest VoiceOver jedes Icon als „Bild“ vor.
  "aria-hidden": true,
  focusable: "false" as const,
};

export function IconToday({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM4 10h16M8 4v4M16 4v4" />
    </svg>
  );
}

export function IconCycle({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4" />
    </svg>
  );
}

export function IconNutrition({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M4 12h16a8 8 0 0 1-16 0zM9 8c0-2 2-2 2-4M14 8c0-2 2-2 2-4" />
    </svg>
  );
}

export function IconSupplement({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  );
}

export function IconWissen({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5zM12 6v14" />
    </svg>
  );
}

export function IconSport({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12" />
    </svg>
  );
}

export function IconProfile({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M12 12a4 4 0 1 0 0-8a4 4 0 1 0 0 8M5 20c1-4 4-6 7-6s6 2 7 6" />
    </svg>
  );
}

export function IconCalendar({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <rect x="3" y="4" width="18" height="18" rx="3" />
      <path d="M3 10h18M8 2v4M16 2v4" />
    </svg>
  );
}

export function IconChevronRight({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function IconDownload({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M12 3.5v11.5M7.5 11l4.5 4.5L16.5 11" />
      <path d="M4.5 17.5v2a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2" />
    </svg>
  );
}

export function IconShare({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M12 15V3M8 7l4-4 4 4" />
      <path d="M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" />
    </svg>
  );
}

/**
 * Die uebrigen Linien-Icons aus dem Handoff v4 (Objekt `IC`). Sie ersetzen die
 * Emojis in Kacheln, Zeilen und Listen und werden ueber `currentColor` in der
 * Farbe ihres Bereichs eingefaerbt.
 */
export const IC = {
  moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
  cloud: "M8 3v1.5M3.8 5.8l1 1M2.5 10H4M12.8 6.6A4 4 0 0 0 5.3 9.2M7 20h10a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.6 1.5A3.3 3.3 0 0 0 7 20z",
  sun: "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  bolt: "M13 2L4.5 13.5H12L11 22l8.5-11.5H12L13 2z",
  ovu: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6",
  drop: "M12 3c3.5 4.2 6 7.6 6 10.8A6 6 0 0 1 6 13.8C6 10.6 8.5 7.2 12 3z",
  dumbbell: "M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12",
  bowl: "M4 12h16a8 8 0 0 1-16 0zM9 8c0-2 2-2 2-4M14 8c0-2 2-2 2-4",
  sunrise: "M12 3v4M5.6 8.6l1.4 1.4M18.4 8.6L17 10M3 18h18M7 18a5 5 0 0 1 10 0M8 21h8",
  leaf: "M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19l7-7",
  wheat: "M12 21V9M12 13c-3 0-4-2-4-4 3 0 4 2 4 4zM12 13c3 0 4-2 4-4-3 0-4 2-4 4zM12 8c-2.5 0-3.5-1.7-3.5-3.5 2.5 0 3.5 1.7 3.5 3.5zM12 8c2.5 0 3.5-1.7 3.5-3.5-2.5 0-3.5 1.7-3.5 3.5z",
  snow: "M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5L12 6l2.5-1.5M9.5 19.5L12 18l2.5 1.5",
  jar: "M8 3h8v3H8zM7 6h10l1 3v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9zM6 12h12",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
  run: "M14 5.5a1.5 1.5 0 1 0 0-3a1.5 1.5 0 1 0 0 3M8 21l3-5 3 2v4M6 11l3-3h4l2 4 3 1M11 16l-1-5",
  rest: "M17 14.5A6 6 0 1 1 9.5 7a4.8 4.8 0 0 0 7.5 7.5z",
  gear: "M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6",
  calendar: "M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM4 10h16M8 4v4M16 4v4",
  chat: "M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-5A8 8 0 1 1 21 12z",
  lock: "M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3",
  share: "M12 3v12M8 7l4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6",
  star: "M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z",
  compass: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M15.5 8.5l-2 5-5 2 2-5z",
  doc: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4",
  search: "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-4-4",
  pill: "M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7zM7 10l7 7",
  chart: "M4 20h16M7 16v-5M12 16V7M17 16v-8",
  chevron: "m9 6 6 6-6 6",
  check: "M5 12.5l4.5 4.5L19 7.5",
  swap: "M7 7h12l-3-3M17 17H5l3 3",
  plus: "M12 5v14M5 12h14",
  close: "M6 6l12 12M18 6L6 18",
  sparkle: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z",
} as const;

export type IconName = keyof typeof IC;

/** Ein Linien-Icon aus `IC`. Standard 22 pt; `size` fuer kleinere Stellen. */
export function Icon({ name, size = 22, className, strokeWidth }: { name: IconName; size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg className={className} width={size} height={size} {...base} strokeWidth={strokeWidth ?? (size <= 18 ? 2 : 1.8)} aria-hidden="true">
      <path d={IC[name]} />
    </svg>
  );
}
