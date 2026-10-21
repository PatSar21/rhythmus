import type { ComponentType } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { IconToday, IconCycle, IconNutrition, IconWissen, IconSport, IconProfile } from "./icons";
import { useAppState } from "../context/AppState";
import { NAV_REIHENFOLGE } from "../lib/navigation";
import { t } from "../lib/i18n";
import { OHNE_TEXTE, ohnePeriode } from "../lib/ohnePeriode";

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

/**
 * Kuerzere spanische Beschriftungen nur fuer die Tab-Leiste: "Conocimiento" und
 * "Entrenamiento" passen bei sechs Tabs auf 360–375 pt breiten Geraeten nicht
 * nebeneinander. Die Seitentitel behalten die langen Woerter.
 */
const KURZ: Partial<Record<string, Record<string, string>>> = {
  es: { Wissen: "Saber", Training: "Entreno" },
};

export function BottomNav() {
  const { profile } = useAppState();
  // Die Supplement-Liste gehoert seit 1.7.0 zum Bereich "Wissen".
  const imWissen = useLocation().pathname === "/supplemente";

  return (
    <nav className="tabbar">
      {NAV_REIHENFOLGE.map((to) => {
        const { label, Icon } = SEITEN[to];
        // Ohne Periode heisst der Bereich "Koerper": Dort stehen Kalender, Symptome und Verlauf, aber kein Zyklus.
        const text =
          to === "/zyklus" && ohnePeriode(profile)
            ? OHNE_TEXTE[profile.language].navLabel
            : (KURZ[profile.language]?.[label] ?? t(label, profile.language));
        return (
          <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `tab ${isActive || (imWissen && to === "/themen") ? "on" : ""}`}>
            <Icon />
            <span>{text}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
