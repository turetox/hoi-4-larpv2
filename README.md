# Atlante Politico Mondiale — 1WW, 2WW ed Era Moderna

Archivio storico-politico comparato e applicazione web interattiva dedicata alla politica mondiale e a tutti i **197 Stati sovrani e riconosciuti** (193 Stati membri ONU + Città del Vaticano, Palestina, Taiwan e Kosovo) attraverso tre epoche fondamentali:

- **Prima Guerra Mondiale (1914–1918)**
- **Seconda Guerra Mondiale (1939–1945)**
- **Era Moderna e Contemporanea (1945–2026)**

## Contenuto della Repository

- `docs/` — **Archivio documentale completo in Markdown** (202 file):
  - `docs/README.md` — Indice generale e ripartizione regionale
  - `docs/epoche/` — Saggi globali sulla geopolitica e sulle ideologie in 1WW, 2WW ed Era Moderna
  - `docs/ideologie/tassonomia-ideologie.md` — Enciclopedia comparata delle 12 famiglie ideologiche
  - `docs/stati/<regione>/<stato>.md` — Dossier individuale per ciascuno dei 197 Stati con correnti ideologiche, partiti ed esponenti storici e contemporanei
- `src/` — Applicazione web interattiva (React + TypeScript + Tailwind CSS) con ricerca per Stato/ideologia/partito/esponente, confronto sincronico e diacronico, statistiche ideologiche e visualizzatore integrato della repository Markdown
- `scripts/generate-docs.ts` — Generatore deterministico dei file Markdown in `docs/` a partire dal dataset tipizzato

## Comandi Principali

```bash
npm install
npm run dev
npm run build
npx tsx --test src/lib/atlasEngine.test.ts
npx tsx scripts/generate-docs.ts
```
