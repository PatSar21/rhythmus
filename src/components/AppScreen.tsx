import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAppState } from "../context/AppState";

/**
 * Unterseiten-Kopf aus dem Design-System: Zurück-Leiste mit Logo, großer Titel,
 * optionaler Aktionsknopf rechts und eine erklärende Zeile darunter.
 */
export function SubPage({
  backTo,
  backLabel,
  title,
  subtitle,
  action,
  children,
}: {
  backTo: string;
  backLabel: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <div className="backbar">
        <Link to={backTo} className="bk">
          {backLabel}
        </Link>
        <img className="blogo" src="/logo-mark.png" alt="" />
      </div>
      <div className="setttl" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <span>{title}</span>
        {action}
      </div>
      {subtitle && (
        <div className="shelp" style={{ margin: 0, padding: "0 20px 8px" }}>
          {subtitle}
        </div>
      )}
      <div className="app-body">{children}</div>
    </>
  );
}

/**
 * Kopfbereich aus dem Design-System: Logo-Marke, Begrüßung, Seitentitel und
 * Avatar, der aufs Profil führt. Darunter der scrollende Seiteninhalt.
 */
export function AppScreen({
  title,
  greeting,
  children,
}: {
  title: string;
  greeting: string;
  children: ReactNode;
}) {
  const { profile } = useAppState();
  const initial = (profile.name || "?").trim().charAt(0).toUpperCase();

  return (
    <>
      <header className="appbar">
        <div className="brand">
          <img className="hlogo" src="/logo-mark.png" alt="" />
          <div className="min-w-0">
            <div className="greet">{greeting}</div>
            <h1>{title}</h1>
          </div>
        </div>
        <Link to="/profil" className="avatar" aria-label={profile.name || "Profil"}>
          {initial}
        </Link>
      </header>
      <div className="app-body">{children}</div>
    </>
  );
}
