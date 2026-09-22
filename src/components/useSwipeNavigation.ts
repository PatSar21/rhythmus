import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { darfWischen, richtungVon, zielSeite } from "../lib/swipeNavigation";
import { NAV_REIHENFOLGE } from "../lib/navigation";

/**
 * Waagerechtes Wischen blaettert zwischen den Hauptseiten.
 *
 * Die Zuhoerer haengen am Fenster, nicht an einem einzelnen Bereich: Eine Geste
 * soll ueberall auf der Seite gelten, auch ueber Karten hinweg. Alles, was die
 * Geste bewerten koennte, steht in `swipeNavigation.ts` und ist dort geprueft;
 * hier bleibt nur das Einsammeln der Zahlen.
 *
 * `passive: true` ist wichtig — die Zuhoerer greifen nie ein und duerfen das
 * Scrollen nicht ausbremsen. Verhindert wird nichts, es wird nur gemessen.
 */
export function useSwipeNavigation() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let startX = 0;
    let startY = 0;
    let startZeit = 0;
    let finger = 0;
    let erlaubt = false;

    function onStart(e: TouchEvent) {
      const b = e.touches[0];
      startX = b.clientX;
      startY = b.clientY;
      startZeit = Date.now();
      finger = e.touches.length;
      erlaubt = darfWischen(e.target as Element | null);
    }

    function onEnd(e: TouchEvent) {
      if (!erlaubt || finger === 0) return;
      const b = e.changedTouches[0];
      if (!b) return;
      const richtung = richtungVon({
        startX,
        dx: b.clientX - startX,
        dy: b.clientY - startY,
        dauerMs: Date.now() - startZeit,
        finger,
        breite: window.innerWidth,
      });
      finger = 0;
      const ziel = zielSeite(location.pathname, richtung, NAV_REIHENFOLGE);
      if (ziel) navigate(ziel);
    }

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
    };
  }, [location.pathname, navigate]);
}
