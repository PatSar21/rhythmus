import { NavLink } from "react-router-dom";
import { IconToday, IconCycle, IconNutrition, IconSupplement, IconSport, IconProfile } from "./icons";
import { useAppState } from "../context/AppState";
import { t } from "../lib/i18n";

const items = [
  { to: "/", label: "Heute", Icon: IconToday, end: true },
  { to: "/zyklus", label: "Zyklus", Icon: IconCycle, end: false },
  { to: "/ernaehrung", label: "Ernährung", Icon: IconNutrition, end: false },
  { to: "/supplemente", label: "Supps", Icon: IconSupplement, end: false },
  { to: "/sport", label: "Training", Icon: IconSport, end: false },
  { to: "/profil", label: "Profil", Icon: IconProfile, end: false },
];

export function BottomNav() {
  const { profile } = useAppState();

  return (
    <nav className="tabbar">
      {items.map(({ to, label, Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => `tab ${isActive ? "on" : ""}`}>
          <Icon />
          <span>{t(label, profile.language)}</span>
        </NavLink>
      ))}
    </nav>
  );
}
