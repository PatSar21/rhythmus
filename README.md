# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.


## Tests

```bash
npm test          # einmal durchlaufen
npm run test:watch
```

Abgedeckt ist bisher `src/lib/cycle.ts` — die Zyklus- und Eisprungrechnung, an
der jede Seite der App hängt. Die Tests prüfen Eigenschaften über den ganzen
Eingabebereich (Zykluslänge 21–45, Periodendauer 2–9), nicht nur einzelne
Beispielwerte: Phasensummen ergeben die Zykluslänge, keine negativen Längen, das
Eisprungfenster rutscht nie in die Menstruation, und der Zyklustag hängt nicht
von der Uhrzeit ab.

Gegengeprüft: Mit der alten, fehlerhaften Regel schlagen drei dieser Tests fehl.
