import { partitionFocus } from "../lib/lifeStageFocus";
import { t } from "../lib/i18n";
import type { Language } from "../lib/types";

const TINTS = ["ic-coral", "ic-orange", "ic-blue", "ic-purple"];

/**
 * Hinweise einer Lebensphase – allgemein Geltendes oben, Sonderfälle darunter
 * und als solche gekennzeichnet.
 *
 * Vorher standen in den Kernjahren drei Zeilen gleichberechtigt untereinander,
 * alle mit demselben Symbol und unter der Überschrift „Dein Trainingsfokus":
 * ohne Kinderwunsch, Schwangerschaft, Postpartum. Wer weder schwanger ist noch
 * stillt, las zwei Absätze über etwas, das sie nicht betrifft – ohne dass die
 * Seite das kenntlich machte.
 *
 * Es wird bewusst nichts weggelassen: Die App fragt nicht, ob jemand schwanger
 * ist, also darf sie es auch nicht annehmen. Sie sagt jetzt nur dazu, für wen
 * eine Zeile gilt.
 */
export function FocusList({
  items,
  icon,
  lang,
}: {
  items: string[];
  /** Festes Symbol oder eines je Zeile (bekommt den deutschen Originaltext). */
  icon: string | ((text: string) => string);
  lang: Language;
}) {
  const { general, conditional } = partitionFocus(items);

  return (
    <>
      {general.map((item, i) => (
        <div key={item.text} className="row">
          <div className={`dot ${TINTS[i % TINTS.length]}`}>{typeof icon === "function" ? icon(item.text) : icon}</div>
          <div className="t">
            <b style={{ fontWeight: 500, lineHeight: 1.45 }}>{t(item.text, lang)}</b>
          </div>
        </div>
      ))}

      {conditional.length > 0 && (
        <div className="condwrap">
          <div className="condhead">{t("Nur wenn das gerade auf dich zutrifft", lang)}</div>
          {conditional.map((item) => (
            <div key={item.text} className="row">
              <div className="t">
                <span className="condtag">{t(item.scenario as string, lang)}</span>
                <span style={{ lineHeight: 1.45 }}>{t(item.text, lang)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
