import type { ChatbotNode, ChatbotNodeData } from "../types/flow";

// React Flow node type id used by our Text Message node implementation.
export const TEXT_NODE_TYPE_ID = "textNode";

// Drag-and-drop MIME type for palette → canvas interaction.
// Using a custom type avoids clashing with other drag sources.
export const REACT_FLOW_DND_TYPE = "application/reactflow";

// Default text for newly created message nodes.
export const DEFAULT_MESSAGE_TEXT = "New message";

// Convenience helper to produce an empty flow.
export const createInitialFlow = (): {
  nodes: ChatbotNode[];
  edges: ChatbotEdge[];
} => ({
  nodes: [],
  edges: []
});

// Local type alias to avoid circular imports in this small utility file.
export type ChatbotEdge = import("../types/flow").ChatbotEdge;

// Utility to keep node data wiring consistent whenever we create a new node.
export const createTextNode = (params: {
  id: string;
  position: { x: number; y: number };
  text?: string;
  onSelect?: (id: string) => void;
}): ChatbotNode => {
  const { id, position, text = DEFAULT_MESSAGE_TEXT, onSelect } = params;

  const data: ChatbotNodeData = {
    text,
    onSelect
  };

  return {
    id,
    type: TEXT_NODE_TYPE_ID,
    position,
    data
  };
};

