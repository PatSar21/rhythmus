import { useState } from "react";
import { t } from "../lib/i18n";
import type { CustomShoppingItem, Language } from "../lib/types";

interface EditableShoppingListProps {
  /** Ueberschrift der Karte. Vorgabe: "Einkaufsliste". */
  title?: string;
  /** Erklaerende Zeile unter der Ueberschrift. */
  hint?: string;
  /** Eingabefeld fuer eigene Produkte ausblenden — fuer Listen, die nur anzeigen. */
  hideInput?: boolean;
  autoItems: string[];
  customItems: CustomShoppingItem[];
  onAddCustomItem: (text: string) => void;
  onDeleteCustomItem: (id: string) => void;
  lang: Language;
}

/** Einkaufsliste im Design-System-Stil: Häkchen-Kästchen, „Auto"-Tag, Eingabefeld mit Plus-Button. */
export function EditableShoppingList({
  title,
  hint,
  hideInput = false,
  autoItems,
  customItems,
  onAddCustomItem,
  onDeleteCustomItem,
  lang,
}: EditableShoppingListProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [dismissedAuto, setDismissedAuto] = useState<Set<string>>(new Set());
  const [newItem, setNewItem] = useState("");

  function toggle(key: string) {
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function handleAdd() {
    const text = newItem.trim();
    if (!text) return;
    onAddCustomItem(text);
    setNewItem("");
  }

  const visibleAuto = autoItems.filter((item) => !dismissedAuto.has(item));
  const isEmpty = visibleAuto.length === 0 && customItems.length === 0;

  return (
    <div className="card shop">
      <div className="card-h">{title ?? t("Einkaufsliste", lang)}</div>
      {hint && <div className="shelp" style={{ margin: "0 0 8px", padding: 0 }}>{hint}</div>}

      {visibleAuto.map((item) => {
        const key = `auto:${item}`;
        const on = !!checked[key];
        return (
          <div key={key} className="it">
            <button className={`check ${on ? "on" : ""}`} onClick={() => toggle(key)} aria-label={item} />
            <span style={on ? { color: "var(--muted)", textDecoration: "line-through" } : undefined}>{item}</span>
            <span className="tag-auto">{t("Auto", lang)}</span>
            <button
              className="rm"
              style={{ marginLeft: 8 }}
              onClick={() => setDismissedAuto((prev) => new Set(prev).add(item))}
              aria-label={t("Entfernen", lang)}
            >
              ×
            </button>
          </div>
        );
      })}

      {customItems.map((ci) => {
        const key = `custom:${ci.id}`;
        const on = !!checked[key];
        return (
          <div key={key} className="it">
            <button className={`check ${on ? "on" : ""}`} onClick={() => toggle(key)} aria-label={ci.text} />
            <span style={on ? { color: "var(--muted)", textDecoration: "line-through" } : undefined}>{ci.text}</span>
            <button
              className="rm"
              style={{ marginLeft: "auto" }}
              onClick={() => onDeleteCustomItem(ci.id)}
              aria-label={t("Entfernen", lang)}
            >
              ×
            </button>
          </div>
        );
      })}

      {isEmpty && (
        <p style={{ fontSize: "0.8125rem", color: "var(--muted)", padding: "6px 0" }}>
          {t("Deine Einkaufsliste ist leer.", lang)}
        </p>
      )}

      {!hideInput && (
      <div className="addfield">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder={t("Eigenes Produkt hinzufügen…", lang)}
        />
        <button onClick={handleAdd} disabled={!newItem.trim()} style={{ opacity: newItem.trim() ? 1 : 0.4 }}>
          +
        </button>
      </div>
      )}
    </div>
  );
}
