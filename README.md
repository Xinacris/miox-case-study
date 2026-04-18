# AI-Powered Claim Orchestrator

A fully responsive insurance claim tracking dashboard built with React, TypeScript, and a modern stack.

## Getting Started

```bash
npm install
npm run dev   # http://localhost:5173
npm run build
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + TypeScript (Vite) |
| Styling | Tailwind CSS 3 + shadcn/ui primitives |
| State | Zustand (persisted via `localStorage`) |
| Data Fetching | TanStack React Query |
| Validation | Zod (discriminated union on `title`) |
| Drag & Drop | @dnd-kit/core + @dnd-kit/sortable |
| i18n | react-i18next + browser language detector |
| AI | Google Gemini 2.0 Flash (`@google/generative-ai`) |

## Project Structure

```
src/
├── components/
│   ├── ChipGrid.tsx          # Main grid with drag-and-drop sortable nodes
│   ├── StepChip.tsx           # Individual process step chip (droppable target)
│   ├── StepNodeCircle.tsx     # Step number badge with status color
│   ├── Hero.tsx               # Header with progress ring + claim summary
│   ├── StatusPill.tsx         # Status indicator pill
│   ├── ProgressRing.tsx       # Animated SVG progress ring
│   ├── InsertBar.tsx          # Insert note/attachment control
│   ├── focus/
│   │   ├── FocusPanel.tsx     # Detail panel for selected step/node
│   │   ├── focusBodies.tsx    # Registry pattern — body components per step type
│   │   ├── BodyRow.tsx        # Reusable key-value row
│   │   └── AIAccordion.tsx    # "Explain with AI" expandable section
│   └── ui/                   # shadcn/ui primitives (skeleton, etc.)
├── store/
│   └── claimStore.ts          # Zustand store (nodes, dark mode, language, AI state)
├── hooks/
│   └── useClaimData.ts        # React Query hook for claim data
├── lib/
│   ├── gemini.ts              # Gemini API client (explain + analyze)
│   ├── schemas.ts             # Zod schemas for API validation
│   ├── stepUtils.ts           # Step kind/status helpers
│   └── utils.ts               # cn() utility
├── types/
│   └── claim.ts               # TypeScript types (ProcessDetail, DynamicNode, etc.)
├── i18n/
│   ├── index.ts               # i18next configuration
│   └── locales/               # EN + TR translation files
├── data/
│   └── claim-data.json        # Claim data source
├── App.tsx                    # Root layout + routing logic
└── main.tsx                   # Entry point
```

## Design Decisions

### Registry Pattern for Polymorphic Nodes
Each `processDetails` entry has a different shape. Instead of `if/else` or `switch` chains, a `bodyRegistry` map in `src/components/focus/focusBodies.tsx` maps the `title` field to its dedicated React component. Adding a new node type requires only: a new component + one registry entry. Zero changes to the renderer.

### Zod for API Validation
`ClaimDataSchema` (discriminated union on `title`) validates the JSON at fetch time via TanStack React Query. Any structural mismatch surfaces immediately rather than silently propagating as `undefined` deep in the UI.

### Zustand + localStorage Persistence
Zustand manages all client-side state with the `persist` middleware. Three values survive page refresh via `localStorage`:
- `dynamicNodes` — user-inserted Information Notes and Additional Attachments, keyed by their `insertedAt` process index so they appear inline in the correct position.
- `darkMode` — user's theme preference.
- `language` — selected UI language (EN/TR).

Additional transient state:
- `aiState` — per-node AI explanation state (loading/result), avoiding prop-drilling across the component tree.
- `selectedStepId` — currently focused step in the timeline.

### Drag & Drop with @dnd-kit
Dynamic nodes support full drag-and-drop reordering via `@dnd-kit/core` + `@dnd-kit/sortable`:
- **Flat rendering** — all sortable items are rendered as direct siblings in a single container so dnd-kit's `verticalListSortingStrategy` can properly track positions and calculate CSS transforms.
- **DragOverlay** — a presentational clone of the dragged item follows the cursor with a ring + scale effect, while the original goes semi-transparent (opacity-30).
- **arrayMove** — reordering uses dnd-kit's `arrayMove` utility for correct index-safe array operations.
- **Cross-row drops** — dropping a dynamic node onto a process step chip updates its `insertedAt` to move it to that step's row.
- **PointerSensor** with an 8px activation distance prevents accidental drags from triggering during clicks.

### Dark Mode
Full dark mode support toggled via the header button. The preference is persisted in `localStorage` through Zustand's persist middleware. All components use Tailwind's `dark:` variants for consistent theming.

### Mobile-First Responsive Layout
- **Mobile (<768px):** Single column, ChipGrid renders in a 2-column grid, FocusPanel stacks below.
- **Tablet (md–xl):** ChipGrid expands to 4 columns for a compact overview.
- **Desktop (≥1280px):** Sidebar layout via `xl:grid-cols-[420px_1fr]` — ChipGrid on the left, FocusPanel on the right.

All interactive elements use full-width tap targets and `active:scale` micro-interactions for touch-friendliness.

### Dynamic Node Management
Users can insert "Information Notes" or "Additional Attachments" between any two process steps via the `+` insert button (visible on row hover for desktop, below selected chip on mobile). Each dynamic node:
- Appears inline in the ChipGrid at its `insertedAt` position.
- Can be dragged and dropped to reorder using `@dnd-kit` with smooth overlay animations.
- Can be edited (notes) or have files uploaded (attachments).
- Can be removed with a single click.
- Persists across page refresh via Zustand + localStorage.

### Internationalization (i18n)
Built-in support for Turkish (TR) and English (EN) using `react-i18next`. 
- The system defaults to the user's OS language via `i18next-browser-languagedetector`.
- If the system language is neither English nor Turkish, it gracefully falls back to English.
- Language preference is persisted across page refreshes.
- Language can be toggled manually via the header button.

### AI Features (Gemini 2.0 Flash)
Powered by `@google/generative-ai` with graceful fallback to hardcoded responses when no API key is configured.

- **Explain with AI** — per-step accordion that sends the step's full data payload to Gemini 2.0 Flash and returns a plain-language explanation of the insurance jargon. Each step's title + data fields are included as context.
- **AI Document Analyzer** — validates uploaded files via Gemini. Image files (JPG/PNG) are read as base64 and sent as multimodal input for content analysis. PDF/non-image files are analyzed by file name heuristics. Used in both the Deduction Reason step (Occupational Certificate upload) and user-added Additional Attachment nodes.

To enable AI features, create a `.env` file in the project root:
```
VITE_GEMINI_API_KEY=your_api_key_here
```

## What I'd Improve with More Time

1. **Notification system** — toast feedback for save/delete/upload actions (e.g. `sonner`).
2. **E2E tests** — Playwright tests covering the insert/remove/drag-drop/AI flow.
3. **Accessibility** — full `aria-expanded`, `role="menu"`, and keyboard navigation for dropdowns and accordions.
4. **Streaming responses** — stream Gemini output token-by-token for a real-time typing effect in the AI accordion.
5. **Undo/redo** — `zustand/middleware` temporal for reversible node operations.

## AI Tools Used

- **Claude Code (claude-sonnet-4-6)** — architected and implemented the full project (components, store, schemas, registry pattern).
- **Claude Design** — generated 4 alternative UI/layout concepts for the dashboard; I evaluated and selected the final direction from those options.
- **Gemini 2.0 Flash** — integrated as the runtime AI engine for step explanations and document validation.
