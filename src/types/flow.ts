import type { Edge, Node } from "react-flow-renderer";

// Identifier for the supported node types in the builder.
// Having a central type union makes it easy to extend later.
export type NodeTypeId = "textNode";

// Custom data stored on each chatbot node.
export interface ChatbotNodeData {
  // Human‑readable text displayed inside the node bubble.
  text: string;
  // Optional callback used by the custom node to tell the app it was selected.
  onSelect?: (id: string) => void;
}

// Strongly‑typed React Flow node and edge for this app.
export type ChatbotNode = Node<ChatbotNodeData>;
export type ChatbotEdge = Edge;

// Result of running flow validation before saving.
export interface FlowValidationResult {
  isValid: boolean;
  errorMessage?: string;
  details?: {
    totalNodes: number;
    unconnectedNodeIds: string[];
  };
}

