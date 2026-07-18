import { NavLink } from "react-router-dom";
import { IconToday, IconCalendar, IconSport, IconNutrition, IconCycle } from "./icons";
import { useAppState } from "../context/AppState";
import { t } from "../lib/i18n";

const items = [
  { to: "/", label: "Heute", Icon: IconToday, end: true },
  { to: "/kalender", label: "Kalender", Icon: IconCalendar, end: false },
  { to: "/sport", label: "Sport", Icon: IconSport, end: false },
  { to: "/ernaehrung", label: "Ernährung", Icon: IconNutrition, end: false },
  { to: "/zyklus", label: "Zyklus", Icon: IconCycle, end: false },
];

export function BottomNav() {
  const { profile } = useAppState();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 border-t border-ink/8 bg-bg/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-md items-stretch justify-between px-1">
        {items.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium tracking-wide transition-colors ${
                isActive ? "text-accent" : "text-ink-soft"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`h-5 w-5 ${isActive ? "text-accent" : "text-ink-soft"}`} />
                {t(label, profile.language)}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
