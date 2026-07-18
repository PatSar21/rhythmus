import { useState } from "react";
import { t } from "../lib/i18n";
import type { CustomShoppingItem, Language } from "../lib/types";

interface EditableShoppingListProps {
  autoItems: string[];
  customItems: CustomShoppingItem[];
  onAddCustomItem: (text: string) => void;
  onDeleteCustomItem: (id: string) => void;
  lang: Language;
}

export function EditableShoppingList({ autoItems, customItems, onAddCustomItem, onDeleteCustomItem, lang }: EditableShoppingListProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [dismissedAuto, setDismissedAuto] = useState<Set<string>>(new Set());
  const [newItem, setNewItem] = useState("");

  function toggle(key: string) {
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function dismissAuto(item: string) {
    setDismissedAuto((prev) => new Set(prev).add(item));
  }

  function handleAdd() {
    const text = newItem.trim();
    if (!text) return;
    onAddCustomItem(text);
    setNewItem("");
  }

  const visibleAuto = autoItems.filter((item) => !dismissedAuto.has(item));

  return (
    <div className="rounded-2xl border border-ink/8 bg-surface p-2">
      {visibleAuto.map((item) => {
        const key = `auto:${item}`;
        return (
          <div key={key} className="flex items-center gap-2 rounded-lg px-2.5 py-2.5 hover:bg-ink/5">
            <label className="flex flex-1 items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={!!checked[key]}
                onChange={() => toggle(key)}
                className="h-4 w-4 accent-accent"
              />
              <span className={checked[key] ? "text-ink-soft line-through" : "text-ink"}>{item}</span>
            </label>
            <button
              onClick={() => dismissAuto(item)}
              aria-label={t("Entfernen", lang)}
              className="text-ink-soft transition-colors hover:text-ink"
            >
              ×
            </button>
          </div>
        );
      })}

      {customItems.map((ci) => {
        const key = `custom:${ci.id}`;
        return (
          <div key={key} className="flex items-center gap-2 rounded-lg px-2.5 py-2.5 hover:bg-ink/5">
            <label className="flex flex-1 items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={!!checked[key]}
                onChange={() => toggle(key)}
                className="h-4 w-4 accent-accent"
              />
              <span className={checked[key] ? "text-ink-soft line-through" : "text-ink"}>{ci.text}</span>
            </label>
            <button
              onClick={() => onDeleteCustomItem(ci.id)}
              aria-label={t("Entfernen", lang)}
              className="text-ink-soft transition-colors hover:text-ink"
            >
              ×
            </button>
          </div>
        );
      })}

      {visibleAuto.length === 0 && customItems.length === 0 && (
        <p className="px-2.5 py-2.5 text-sm text-ink-soft">{t("Deine Einkaufsliste ist leer.", lang)}</p>
      )}

      <div className="mt-1 flex items-center gap-2 border-t border-ink/10 px-2.5 pt-2.5">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder={t("Eigenen Artikel hinzufügen …", lang)}
          className="flex-1 bg-transparent py-1.5 text-sm text-ink outline-none placeholder:text-ink-soft"
        />
        <button
          onClick={handleAdd}
          disabled={!newItem.trim()}
          className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-accent-ink transition-opacity active:opacity-90 disabled:opacity-40"
        >
          {t("Hinzufügen", lang)}
        </button>
      </div>
    </div>
  );
}
