import type { ChatbotEdge, ChatbotNode, FlowValidationResult } from "../types/flow";

// Core business rule validation for the chatbot flow.
//
// - We allow any number of nodes/edges at the React Flow level.
// - On "Save", we enforce the BiteSpeed requirement:
//   If more than one node exists AND more than one node has no incoming edge,
//   the flow is considered invalid.
export const validateFlow = (
  nodes: ChatbotNode[],
  edges: ChatbotEdge[]
): FlowValidationResult => {
  if (nodes.length === 0) {
    // Empty canvas is treated as a no-op rather than an error.
    return {
      isValid: true,
      details: { totalNodes: 0, unconnectedNodeIds: [] }
    };
  }

  // Compute the set of node ids that have at least one incoming edge.
  const nodesWithIncoming = new Set<string>();
  edges.forEach((edge) => {
    if (edge.target) {
      nodesWithIncoming.add(edge.target);
    }
  });

  // Nodes that do not appear as a target are considered "unconnected".
  const unconnectedNodes = nodes.filter((node) => !nodesWithIncoming.has(node.id));

  // Business rule: invalid if more than one node AND more than one unconnected.
  if (nodes.length > 1 && unconnectedNodes.length > 1) {
    return {
      isValid: false,
      errorMessage:
        "Flow invalid: when multiple nodes exist, only one node may have no incoming connection.",
      details: {
        totalNodes: nodes.length,
        unconnectedNodeIds: unconnectedNodes.map((n) => n.id)
      }
    };
  }

  return {
    isValid: true,
    details: {
      totalNodes: nodes.length,
      unconnectedNodeIds: unconnectedNodes.map((n) => n.id)
    }
  };
};

