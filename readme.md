## BiteSpeed Chatbot Flow Builder – Frontend

Production-ready React implementation of the BiteSpeed Chatbot Flow Builder task.
The app lets you visually design simple chatbot flows using **Text Message nodes**.

---

## Tech Stack

- React 18 with **Vite**
- **TypeScript**
- **React Flow** (`react-flow-renderer`)
- `react-hot-toast` for non-blocking toasts
- CSS-only styling (no UI framework) for a clean, minimal, modern UI
- Package manager: **pnpm**

---

## Features

### 1. Text Message Node

- Single node type: **Text Message Node**
- Multiple nodes allowed
- Nodes are added by **drag & drop** from the left panel
- Each Text Node:
  - Has editable text
  - Has **1 Source Handle** (right side)
  - Has **1 Target Handle** (left side)
- Source handle rule:
  - **At most one outgoing edge** allowed per node
- Target handle rule:
  - **Multiple incoming edges** allowed

### 2. Nodes Panel

- Left sidebar listing available node types
- Currently only **“Message Node”**
- Drag a node and drop it on the canvas to create it
- Implementation is extensible: adding a new node type is just adding to a central list and node mapping

### 3. Edges

- Connect nodes visually in the canvas
- Smooth step edges with arrow markers
- Edge validation:
  - When connecting:
    - If a node already has an outgoing edge from its source handle, the new edge is **rejected** and a toast is shown
  - Self-loops (node connected to itself) are also rejected

### 4. Settings Panel

- When a node is selected:
  - Left panel switches from **Nodes Panel** → **Settings Panel**
  - Shows:
    - Back button
    - Text input field bound to the selected node text
- Changes in the input update the selected node in **real time**

### 5. Save Button & Flow Validation

- Global **“Save flow”** button in the header
- On click:
  - Runs centralized validation logic
  - Shows **toast** instead of alert
  - Flow is considered **invalid** when:
    - More than one node exists **and**
    - More than one node has **no incoming edge** (i.e. is not connected as a target)
  - Otherwise the flow is considered **valid** and success toast is shown

### 6. UX / UI details

- Clean, minimal, dark theme with subtle gradients
- Smooth hover/selection transitions
- Selected node is visually highlighted with:
  - Brighter border
  - Glow and slight lift (transform)
- Empty-state hint overlay when no nodes exist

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

## File-by-file Notes

- `main.tsx`
  - Bootstraps React, wraps the tree in `ReactFlowProvider`, and mounts `App` into `#root`.
- `App.tsx`
  - Orchestrates nodes/edges state, drag & drop, selection, edge constraints, and save validation.
  - Renders left panel (nodes/settings), React Flow canvas, and `Toaster` for toasts.
- `nodes/TextNode.tsx`
  - Custom React Flow node for a text message.
  - Contains visual styling and click handling to notify selection.
- `components/NodesPanel.tsx`
  - Sidebar listing available node types.
  - Starts drag operations and encodes node type into `dataTransfer`.
- `components/SettingsPanel.tsx`
  - Replaces nodes panel when a node is selected.
  - Exposes a text input bound to the selected node text.
- `utils/constants.ts`
  - Centralized constants: node type ids, DnD MIME type, default text, and node factory.
- `utils/validation.ts`
  - Pure, testable business validation logic for save button.
- `types/flow.ts`
  - Shared types for nodes, edges, and validation results.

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

## Deployment Instructions (Vercel)

1. **Push the project to a Git repository** (GitHub / GitLab / Bitbucket).
2. Go to [Vercel](https://vercel.com) and click **“New Project”**.
3. Import your repository.
4. When asked for framework / build settings:
   - Framework preset: **Vite**
   - Build command: `pnpm build`
   - Output directory: `dist`
   - Install command (if needed): `pnpm install`
5. Click **Deploy**.
6. After deployment finishes, you’ll get a production URL for the flow builder.

Vercel automatically detects Vite and uses sensible defaults, so no extra configuration files are required.

---

## Notes & Possible Extensions

- Adding new node types:
  - Extend `NodeTypeId` union in `types/flow.ts`.
  - Create a new custom node component in `nodes/`.
  - Register it in `nodeTypes` map in `App.tsx`.
  - Add it to the `availableNodes` list in `NodesPanel.tsx`.
- Additional validation:
  - Enforce a single root entry node.
  - Check for unreachable nodes or cycles.
- Layout improvements:
  - Auto-layout / snapping
  - Zoom presets or fit-to-selection.
