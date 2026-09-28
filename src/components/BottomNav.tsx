import type { ComponentType } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { IconToday, IconCycle, IconNutrition, IconWissen, IconSport, IconProfile } from "./icons";
import { useAppState } from "../context/AppState";
import { NAV_REIHENFOLGE } from "../lib/navigation";
import { t } from "../lib/i18n";

/**
 * Beschriftung und Zeichen je Seite. Die *Reihenfolge* steht bewusst nicht
 * hier, sondern in `lib/navigation.ts` — dieselbe Liste, nach der gewischt wird.
 */
const SEITEN: Record<string, { label: string; Icon: ComponentType<{ className?: string }> }> = {
  "/": { label: "Heute", Icon: IconToday },
  "/zyklus": { label: "Zyklus", Icon: IconCycle },
  "/ernaehrung": { label: "Ernährung", Icon: IconNutrition },
  "/themen": { label: "Wissen", Icon: IconWissen },
  "/sport": { label: "Training", Icon: IconSport },
  "/profil": { label: "Profil", Icon: IconProfile },
};

export function BottomNav() {
  const { profile } = useAppState();
  // Die Supplement-Liste gehoert seit 1.7.0 zum Bereich "Wissen".
  const imWissen = useLocation().pathname === "/supplemente";

  return (
    <nav className="tabbar">
      {NAV_REIHENFOLGE.map((to) => {
        const { label, Icon } = SEITEN[to];
        return (
          <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `tab ${isActive || (imWissen && to === "/themen") ? "on" : ""}`}>
            <Icon />
            <span>{t(label, profile.language)}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
