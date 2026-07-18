type IconProps = { className?: string };

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

export function IconToday({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2.2M12 19.3v2.2M21.5 12h-2.2M4.7 12H2.5M18.5 5.5l-1.6 1.6M7.1 16.9l-1.6 1.6M18.5 18.5l-1.6-1.6M7.1 7.1 5.5 5.5" />
    </svg>
  );
}

export function IconCalendar({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
      <path d="M3.5 9.8h17M8 3v3.4M16 3v3.4" />
    </svg>
  );
}

export function IconSport({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M6.5 6.5 3 10l4 4M17.5 17.5 21 14l-4-4M9 15l6-6M2.5 10 10 2.5M14 21.5 21.5 14" />
    </svg>
  );
}

export function IconNutrition({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M12 3c-1.2 1.6-1.6 3-1.2 4.3C9.4 6.6 8 6.8 6.9 8 4.7 10.4 4.5 15 7 18c2 2.4 5 3.2 7.4 1.8" />
      <path d="M12 3c1.6 0 4.2 1.4 5.6 4.3.9 1.9 1.2 4.3.5 6.7-.8 2.8-3 5.2-6.2 5.5" />
    </svg>
  );
}

export function IconCycle({ className }: IconProps) {
  return (
    <svg className={className} {...base}>
      <path d="M4 12a8 8 0 0 1 13.6-5.7M20 12a8 8 0 0 1-13.6 5.7" />
      <path d="M17.6 3.3v3.5h-3.5M6.4 20.7v-3.5h3.5" />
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
