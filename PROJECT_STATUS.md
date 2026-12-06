# Dashboard Acadèmic (Adaptació Primària) - Estat i Documentació

## 1. Descripció i Especificacions del Projecte
- **Objectiu principal**: Aplicació web interactiva per a la visualització i anàlisi estadística de dades acadèmiques, originalment dissenyada per a conservatoris de música (v3.4.0) i en procés d'adaptació per a dades d'escola primària.
- **Públic destinatari / Usuaris**: Equips directius, caps d'estudis, professorat i personal administratiu de centres educatius (conservatoris i escola primària en l'adaptació actual).
- **Stack tecnològic**:
  - Frontend: React `^18.3.1`, React DOM `^18.3.1`, Vite `^6.0.3` (`base: '/Dashboard-academic/'`), Tailwind CSS `^3.4.17` + PostCSS + Autoprefixer.
  - Visualització i exportació: Recharts `^2.10.3`, jsPDF `^3.0.4`, jspdf-autotable `^5.0.2`, html2canvas `^1.4.1`.
  - Desplegament: GitHub Actions (`.github/workflows/deploy.yml`) cap a GitHub Pages en fer push a `main`.
  - Idiomes: Bilingüe Castellà (`es`) / Valencià (`va`).
- **Arquitectura i fitxers clau**:
  - `src/DashboardAcademico.jsx`: Component principal monolític (~4.384 línies) que gestiona l'estat global (dades per trimestre, correlacions, agrupacions, metadades, llindars configurables i vistes).
  - `src/services/primariaDataProcessor.js`: Pre-processador específic per a CSV de primària (`preprocesarCSVCPrimaria`) que transforma un CSV en format ample (notes per alumne, filtrant `dimension === 'FINAL'` i `trimester === '1T'`) al format multi-secció (`#METADATA`, `#ESTADISTICAS`, `#CORRELACIONES`, `#AGRUPACIONES`) amb `Centro;Escola Primària`, `Trimestre;1EV` i `CursoAcademico;2025-2026`.
  - `src/services/csvParser.js`, `src/services/dataProcessor.js`, `src/services/dataIO.js`, `src/services/pdfGenerator.js`: Importació/exportació CSV i JSON, processament d'estructures i generació d'informes PDF.
  - `src/hooks/`: `useKPICalculation.js`, `useDifficultyAnalysis.js`, `useStatisticalCalculations.js`.
  - `src/components/`: Components d'interfície organitzats en `common/`, `kpi/`, `layout/`, `modals/` i `pdf/`.
  - `src/constants.js`, `src/translations.js`, `src/utils.js`, `src/utils/`: Diccionaris de traducció, llindars per defecte, formatadors i validadors.
  - `public/data/`: Plantilles Excel (`ANALIZADOR_ELEMENTAL_V2.xlsx`, `ANALIZADOR_PROFESIONAL_v2.xlsx`) i `ejemplo.json`.
  - `README.md` i `CLAUDE.md`: Documentació original del projecte base de conservatori.

## 2. Estat Actual i Punt de Control (Darrera sessió: 2026-02-15)
- **Estat general**: En desenvolupament (adaptació funcional per a escola primària sobre la base de Dashboard Acadèmic v3.4.0, amb arbre de treball net a `git`).
- **Funcionalitats completades**:
  - [x] Càrrega inicial i adaptació per a escola primària (`0c4d8c3`).
  - [x] Correcció de sintaxi al pre-processador de dades `src/services/primariaDataProcessor.js` (`43a35c6`).
  - [x] Configuració del `base: '/Dashboard-academic/'` a `vite.config.js` per a GitHub Pages (`21a5eaf`).
  - [x] Simplificació de la interfície a `src/DashboardAcademico.jsx` i `src/components/layout/Sidebar.jsx` per a dades d'escola primària (`ab67881`).
  - [x] Eliminació d'un `useEffect` obsolet a `src/DashboardAcademico.jsx` que provocava un bloqueig/crash (`e6dddee`).
- **Punt exacte on ens hem quedat**:
  - El darrer commit (`e6dddee`, 2026-02-15) va resoldre un crash eliminant un `useEffect` obsolet a `src/DashboardAcademico.jsx`, després d'haver simplificat la UI (`ab67881`) i ajustat la ruta base per a GitHub Pages (`21a5eaf`). El pre-processador `preprocesarCSVCPrimaria` actualment extreu notes finals del primer trimestre (`dimension === 'FINAL' && trimester === '1T'`), genera estadístiques sota `Nivel: 'GLOBAL'` i deixa buides les seccions `#CORRELACIONES` i `#AGRUPACIONES`.
- **Decisions tècniques i incidències conegudes**:
  - `src/services/primariaDataProcessor.js` té fixats a codi (`hardcoded`) els valors `Trimestre;1EV`, `CursoAcademico;2025-2026` i `Centro;Escola Primària`, i filtra únicament `trimester === '1T'`.
  - `README.md` i `CLAUDE.md` encara descriuen l'arquitectura i el funcionament original de conservatoris (EEM/EPM) i les plantilles Excel de música.
  - Existeix el fitxer de còpia `src/DashboardAcademico.jsx.backup` dins `src/`.

## 3. Full de Ruta d'Implementació (Roadmap / Propers Passos)
- **Tasques immediates per a la següent sessió**:
  - [ ] Verificar el comportament de la càrrega de CSV de primària i dels gràfics després del fix `e6dddee` (executant `npm run dev` / `npm run build`).
  - [ ] Revisar si `src/services/primariaDataProcessor.js` ha de suportar múltiples trimestres (`2T`, `3T`) i nivells/cursos concrets en lloc de fixar `1T` i `GLOBAL`.
  - [ ] Decidir si s'ha d'eliminar el fitxer `src/DashboardAcademico.jsx.backup` i actualitzar `README.md` / `CLAUDE.md` per reflectir l'adaptació a primària.
- **Millores futures i backlog**:
  - [ ] Calcular correlacions i agrupacions al pre-processador de primària si es volen habilitar les vistes corresponents.
  - [ ] Substituir les referències i plantilles de conservatori (`ANALIZADOR_ELEMENTAL_V2.xlsx`, `ANALIZADOR_PROFESIONAL_v2.xlsx`) per plantilles o exemples propis de primària.
