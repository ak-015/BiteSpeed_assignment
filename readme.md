## BiteSpeed Chatbot Flow Builder – Frontend

Production-ready React implementation of the BiteSpeed Chatbot Flow Builder task.
The app lets you visually design simple chatbot flows using **Text Message nodes**.

> DEPLOYED URL: https://ak015.vercel.app/

---

## Tech Stack

- React 18 with **Vite**
- **TypeScript**
- **React Flow** (`react-flow-renderer`)
- `react-hot-toast` for non-blocking toasts
- CSS-only styling (no UI framework) for a clean, minimal, modern UI
- Package manager: **pnpm**

---

## Running the Project Locally

### 1. Install dependencies

```bash
pnpm install
```

### 2. Start the dev server

```bash
pnpm dev
```

Then open the URL printed in the terminal (by default `http://localhost:5173`).

### 3. Build for production

```bash
pnpm build
```

### 4. Preview the production build

```bash
pnpm preview
```

---

## Folder Structure

```text
.
├─ index.html
├─ package.json
├─ tsconfig.json
├─ vite.config.ts
└─ src
   ├─ main.tsx
   ├─ App.tsx
   ├─ styles.css
   ├─ components
   │  ├─ NodesPanel.tsx
   │  └─ SettingsPanel.tsx
   ├─ nodes
   │  └─ TextNode.tsx
   ├─ utils
   │  ├─ constants.ts
   │  └─ validation.ts
   └─ types
      └─ flow.ts
```

---

## Architecture Overview

### React Flow integration

- Core canvas is built with **React Flow** (`ReactFlow` component in `App.tsx`).
- Uses **`useNodesState`** and **`useEdgesState`** hooks:
  - `nodes` and `edges` are the single source of truth
  - Change handlers from these hooks are passed directly to `ReactFlow`
- `ReactFlowProvider` wraps the app in `main.tsx` to provide context for drag/drop.

### Node type system

- All supported node types are defined via **`NodeTypeId`** union in `types/flow.ts`.
- Mapping from node type id → component is centralized in `App.tsx`:
  - `textNode` → `TextNode` (custom React Flow node component)
- Custom node data is strongly typed via `ChatbotNodeData` (text + selection callback).

### Centralized state management

- `App.tsx` owns:
  - `nodes` / `edges` (via React Flow hooks)
  - `selectedNodeId`
  - `reactFlowInstance` (for coordinate projection)
- **TextNode** components are stateless presentational views:
  - Receive `text` and `selected` from React Flow
  - Inform `App` about selection via `data.onSelect(id)`
- `SettingsPanel` receives the currently selected node and callbacks:
  - `onBack` → clears selection
  - `onChangeText` → updates the corresponding node’s `data.text`

### Validation and business rules

- `utils/validation.ts` implements `validateFlow(nodes, edges)`:
  - Computes which nodes have incoming edges
  - Derives the list of unconnected nodes
  - Invalid when:
    - `nodes.length > 1` **and**
    - `unconnectedNodes.length > 1`
  - Returns a `FlowValidationResult` with error message and details
- `App.tsx`’s **Save** handler calls `validateFlow` and shows a toast.

### Edge constraints

- Outgoing edge rule is enforced in `App.tsx` `handleConnect`:
  - Before adding an edge, the existing edge list is checked
  - If an edge with the same `source` (and optional `sourceHandle`) already exists:
    - The new edge is **not** added
    - Error toast is shown: “Each text node can have only one outgoing connection.”
- Self-connections (source == target) are also rejected with a toast.

### Drag & drop flow

1. User drags from `NodesPanel`:
   - `NodesPanel` sets `dataTransfer` with a custom MIME type (`application/reactflow`) and the node type id.
2. User drops over the React Flow canvas:
   - `onDrop` in `App.tsx` reads the MIME type and node type id.
   - Uses `reactFlowInstance.project()` to convert screen coordinates to canvas coordinates.
   - Creates a new `ChatbotNode` via `createTextNode` and pushes it into `nodes`.
   - Automatically selects the newly created node.

---
