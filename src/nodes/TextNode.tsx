import React, { memo, useCallback } from "react";
import {
  Handle,
  Position,
  type NodeProps
} from "react-flow-renderer";
import type { ChatbotNodeData } from "../types/flow";

// Custom React Flow node representing a single text message in the chatbot flow.
// All visual concerns for the node live here so the rest of the app
// can treat nodes as plain data.
const TextNodeComponent: React.FC<NodeProps<ChatbotNodeData>> = (props) => {
  const { id, data, selected } = props;

  // Notify the application layer that this node is now the active selection.
  const handleClick = useCallback(() => {
    if (data.onSelect) {
      data.onSelect(id);
    }
  }, [data, id]);

  return (
    <>
      {/* Target handle (left) accepts multiple incoming edges */}
      <Handle type="target" position={Position.Left} />

      <div
        className={`node-text ${selected ? "node-text-selected" : ""}`}
        onClick={handleClick}
      >
        <div className="node-text-header">
          <span className="node-text-tag">Message</span>
          <span className="node-text-badge">Text Node</span>
        </div>
        <div className="node-text-body">{data.text}</div>
        <div className="node-text-footer">
          <span className="node-dot" />
        </div>
      </div>

      {/* Source handle (right) allows exactly one outgoing edge.
          The restriction itself is enforced by validation in App.tsx. */}
      <Handle type="source" position={Position.Right} />
    </>
  );
};

// Memoization keeps large graphs snappy by avoiding unnecessary re-renders.
export const TextNode = memo(TextNodeComponent);

