import { Link } from "react-router-dom";
import { CYCLE_PHASES } from "../lib/content";
import { SubPage } from "../components/AppScreen";
import { useAppState } from "../context/AppState";
import { t } from "../lib/i18n";
import { HELP_CONTENT } from "../lib/helpContent";
import { SourceList } from "../components/Sources";
import { ALL_SOURCE_IDS } from "../lib/sources";
import { wissenLinkProps } from "../lib/openExternal";

export default function HelpPage() {
  const { profile } = useAppState();
  const lang = profile.language;
  const c = HELP_CONTENT[lang];

  return (
    <SubPage backTo="/" backLabel={c.backLabel} title={c.title} subtitle={c.subtitle}>
      {/* ===== DIE VIER ZYKLUSPHASEN ===== */}
      <section>
        <h2 className="pagesec">{c.phasesHeading}</h2>
        <p className="mt-1.5 text-[0.8125rem] text-ink-soft">{c.phasesIntro}</p>
        <div className="flex flex-col">
          {CYCLE_PHASES.map((phase) => (
            <div key={phase.id} className="card">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: phase.color }} />
                <h3 className="font-serif text-base font-bold text-ink">{t(phase.label, lang)}</h3>
                <span className="text-xs text-ink-soft">· {c.phaseDays[phase.id]}</span>
              </div>
              <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-ink-soft">{c.phaseText[phase.id]}</p>
            </div>
          ))}
        </div>
        <p className="mt-2.5 text-xs text-ink-soft">
          {c.phasesOutro}
          <Link to="/zyklus" className="text-[color:var(--coral-text)] underline underline-offset-2">
            {c.phasesLinkLabel}
          </Link>
          {c.phasesOutroAfter}
        </p>
      </section>

      {/* ===== SO FUNKTIONIERT'S ===== */}
      <section>
        <h2 className="pagesec">{c.howHeading}</h2>
        {c.how.map((item, i) => (
          <div key={item.title} className={i === 0 ? "mt-4 rounded-2xl bg-surface p-4" : "card"}>
            <h3 className="font-medium text-ink">{item.title}</h3>
            <p className="mt-1.5 text-[0.8125rem] text-ink-soft">{item.text}</p>
          </div>
        ))}
      </section>

      {/* ===== FAQ ===== */}
      <section>
        <h2 className="pagesec">{c.faqHeading}</h2>
        <div className="flex flex-col">
          {c.faq.map((item) => (
            <FaqItem key={item.q} question={item.q}>
              <p>
                {item.a}
                {item.link && (
                  <Link to={item.link.to} className="text-[color:var(--coral-text)] underline underline-offset-2">
                    {item.link.label}
                  </Link>
                )}
                {item.aAfter}
              </p>
            </FaqItem>
          ))}
        </div>
      </section>

      {/* ===== WISSEN =====
          Bewusst ein <a> und kein <Link>: /wissen sind statische Seiten
          ausserhalb des Routers – im Web wie in der nativen App, wo sie als
          echte Dateien im Paket liegen und offline funktionieren. */}
      <section>
        <h2 className="pagesec">{c.knowledgeHeading}</h2>
        <a {...wissenLinkProps("/wissen/")} className="card block no-underline">
          <h3 className="font-medium text-ink">{c.knowledgeTitle}</h3>
          <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-ink-soft">{c.knowledgeText}</p>
          <span className="mt-2.5 inline-block text-[0.8125rem] font-medium text-[color:var(--coral-text)]">{c.knowledgeLinkLabel}</span>
        </a>
      </section>

      {/* ===== QUELLEN ===== */}
      <section style={{ borderTop: "1px solid var(--line)", paddingTop: 18, marginTop: 8 }}>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{c.sourcesHeading}</h2>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{c.sourcesIntro}</p>
        <SourceList ids={ALL_SOURCE_IDS} />
        <p className="mt-3 text-xs text-ink-soft">
          {c.sourcesNote}
          {new Date().toLocaleDateString(c.dateLocale, { day: "numeric", month: "long", year: "numeric" })}
          {c.sourcesNoteAfter}
        </p>
      </section>

      <section className="mt-4">
        <div className="card">
          <div className="card-h">{c.contactHeading}</div>
          <p className="text-[0.8125rem] leading-relaxed text-ink-soft">
            {c.contactText}
            <a href="mailto:contact@rhythmus.app" style={{ color: "var(--purple-text)", textDecoration: "underline" }}>
              contact@rhythmus.app
            </a>
          </p>
        </div>
      </section>
    </SubPage>
  );
}

function FaqItem({ question, children }: { question: string; children: React.ReactNode }) {
  return (
    <details className="card group">
      <summary className="cursor-pointer list-none font-medium text-ink marker:content-none">
        <span className="flex items-center justify-between gap-3">
          {question}
          <span className="shrink-0 text-ink-soft transition-transform group-open:rotate-45">+</span>
        </span>
      </summary>
      <div className="mt-2.5 text-[0.8125rem] leading-relaxed text-ink-soft">{children}</div>
    </details>
  );
}
