import React from "react";
import ReactDOM from "react-dom/client";
import { ReactFlowProvider } from "react-flow-renderer";
import App from "./App";
import "./styles.css";

// Entry point: wrap the app with ReactFlowProvider so all children
// can access React Flow context (for drag/drop, node updates, etc.)
ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ReactFlowProvider>
      <App />
    </ReactFlowProvider>
  </React.StrictMode>
);

