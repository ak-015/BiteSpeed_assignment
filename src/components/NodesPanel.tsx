import React from "react";
import { NodeTypeId } from "../types/flow";
import { REACT_FLOW_DND_TYPE, TEXT_NODE_TYPE_ID } from "../utils/constants";

interface NodesPanelProps {
  // Called when a palette item starts dragging so the canvas
  // can later read which node type to create.
  onDragStart: (
    event: React.DragEvent<HTMLDivElement>,
    nodeType: NodeTypeId
  ) => void;
}

// Sidebar palette listing all node types that can be added to the canvas.
// Designed to be extensible: adding new node types is as simple as
// appending to the "availableNodes" array.
export const NodesPanel: React.FC<NodesPanelProps> = ({ onDragStart }) => {
  const availableNodes: Array<{
    id: NodeTypeId;
    label: string;
    description: string;
  }> = [
    {
      id: TEXT_NODE_TYPE_ID,
      label: "Message Node",
      description: "Drag to canvas to add a text message."
    }
  ];

  return (
    <aside className="panel">
      <div className="panel-header">
        <div>
          <div className="panel-title">Nodes</div>
          <div className="panel-subtitle">Drag a node onto the canvas</div>
        </div>
        <span className="badge badge-accent">Builder</span>
      </div>

      <div className="panel-body">
        <div className="nodes-list">
          {availableNodes.map((node) => (
            <div
              key={node.id}
              className="node-palette-item"
              draggable
              onDragStart={(event) => {
                // Mark this drag operation as a React Flow node so
                // the canvas can create the correct node on drop.
                event.dataTransfer.setData(REACT_FLOW_DND_TYPE, node.id);
                event.dataTransfer.effectAllowed = "move";
                onDragStart(event, node.id);
              }}
            >
              <div className="node-palette-item-label">{node.label}</div>
              <div className="node-palette-item-meta">
                <span>{node.description}</span>
                <span className="badge">Text</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};

