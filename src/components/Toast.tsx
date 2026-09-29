import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { t } from "../lib/i18n";
import type { Language } from "../lib/types";

/**
 * Kurze Bestaetigung am unteren Rand (Handoff v4): "Beendet ✓", "Training
 * gespeichert", optional mit "Rückgängig". Ersetzt die Extra-Links, die frueher
 * unter solchen Knoepfen standen. Verschwindet nach drei Sekunden.
 */
interface ToastEintrag {
  id: number;
  text: string;
  rueckgaengig?: () => void;
}

const ToastContext = createContext<(text: string, rueckgaengig?: () => void) => void>(() => {});

export function ToastProvider({ lang, children }: { lang: Language; children: ReactNode }) {
  const [eintrag, setEintrag] = useState<ToastEintrag | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const zeige = useCallback((text: string, rueckgaengig?: () => void) => {
    window.clearTimeout(timer.current);
    setEintrag({ id: Date.now(), text, rueckgaengig });
    timer.current = window.setTimeout(() => setEintrag(null), rueckgaengig ? 4000 : 3000);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <ToastContext.Provider value={zeige}>
      {children}
      <div className="toast-wrap" aria-live="polite">
        {eintrag && (
          <div key={eintrag.id} className="toast" role="status">
            <span>{eintrag.text}</span>
            {eintrag.rueckgaengig && (
              <button
                type="button"
                onClick={() => {
                  eintrag.rueckgaengig?.();
                  setEintrag(null);
                }}
              >
                {t("Rückgängig", lang)}
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  return useContext(ToastContext);
}
