import React, { useCallback, useMemo, useRef, useState } from "react";
import ReactFlow, {
  addEdge,
  Background,
  Connection,
  ConnectionMode,
  Controls,
  MarkerType,
  MiniMap,
  type Edge as RFEdge,
  type ReactFlowInstance,
  useEdgesState,
  useNodesState
} from "react-flow-renderer";
import toast, { Toaster } from "react-hot-toast";

import { NodesPanel } from "./components/NodesPanel";
import { SettingsPanel } from "./components/SettingsPanel";
import { TextNode } from "./nodes/TextNode";
import {
  createTextNode,
  REACT_FLOW_DND_TYPE,
  TEXT_NODE_TYPE_ID
} from "./utils/constants";
import { validateFlow } from "./utils/validation";
import type { ChatbotEdge, ChatbotNode } from "./types/flow";

// Mapping between React Flow node type ids and our custom components.
const nodeTypes = {
  [TEXT_NODE_TYPE_ID]: TextNode
};

// Keeps node ids unique across the session without needing external state.
const useIdGenerator = () => {
  const counterRef = useRef(1);

  return useCallback(() => {
    const current = counterRef.current;
    counterRef.current += 1;
    return String(current);
  }, []);
};

const App: React.FC = () => {
  const generateId = useIdGenerator();

  const [nodes, setNodes, onNodesChange] = useNodesState<ChatbotNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<ChatbotEdge>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [reactFlowInstance, setReactFlowInstance] =
    useState<ReactFlowInstance | null>(null);

  // Stable callback used by custom nodes when they are clicked.
  const handleSelectNode = useCallback((id: string) => {
    setSelectedNodeId(id);
  }, []);

  // Keep node data consistent whenever nodes are created so that the
  // custom TextNode can signal selection back to this component.
  const attachNodeDataCallbacks = useCallback(
    (node: ChatbotNode): ChatbotNode => ({
      ...node,
      data: {
        ...node.data,
        onSelect: handleSelectNode
      }
    }),
    [handleSelectNode]
  );

  // Compute the currently selected node, if any.
  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === selectedNodeId),
    [nodes, selectedNodeId]
  );

  // When the React Flow canvas is mounted we keep a reference to its instance
  // so we can project screen coordinates into the flow's coordinate system.
  const handleInit = useCallback((instance: ReactFlowInstance) => {
    setReactFlowInstance(instance);
  }, []);

  // Enforce the "single outgoing edge per source handle" rule while connecting.
  const handleConnect = useCallback(
    (connection: Connection) => {
      setEdges((existingEdges: RFEdge[]) => {
        const hasOutgoingEdgeFromSource = existingEdges.some(
          (edge) =>
            edge.source === connection.source &&
            // If a specific sourceHandle is provided we ensure uniqueness per handle.
            (connection.sourceHandle
              ? edge.sourceHandle === connection.sourceHandle
              : true)
        );

        if (hasOutgoingEdgeFromSource) {
          toast.error("Each text node can have only one outgoing connection.", {
            id: "single-outgoing-edge"
          });
          return existingEdges;
        }

        // Guard against self-connections which usually don't make sense in flows.
        if (connection.source && connection.target && connection.source === connection.target) {
          toast.error("A node cannot connect to itself.", {
            id: "self-edge"
          });
          return existingEdges;
        }

        return addEdge(
          {
            ...connection,
            type: "smoothstep",
            animated: false,
            style: { stroke: "#38bdf8", strokeWidth: 2 },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: "#38bdf8"
            }
          },
          existingEdges
        ) as ChatbotEdge[];
      });
    },
    [setEdges]
  );

  // Allow the palette to start a drag operation. All we really need here is
  // to mark the drag as move; the important part is the MIME type + payload.
  const handlePaletteDragStart = useCallback(
    (event: React.DragEvent<HTMLDivElement>, nodeType: string) => {
      event.dataTransfer.setData(REACT_FLOW_DND_TYPE, nodeType);
      event.dataTransfer.effectAllowed = "move";
    },
    []
  );

  // Highlight when a valid drag is over the canvas.
  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  // Create a new node on the canvas at the drop location.
  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!reactFlowInstance) {
        return;
      }

      const nodeType = event.dataTransfer.getData(REACT_FLOW_DND_TYPE);
      if (!nodeType || nodeType !== TEXT_NODE_TYPE_ID) {
        return;
      }

      const bounds = (
        event.target as HTMLDivElement
      ).getBoundingClientRect();

      // Translate DOM coordinates to the internal React Flow coordinate system.
      const position = reactFlowInstance.project({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top
      });

      const id = generateId();

      const newNode = attachNodeDataCallbacks(
        createTextNode({
          id,
          position,
          onSelect: handleSelectNode
        })
      );

      setNodes((previous) => [...previous, newNode]);
      setSelectedNodeId(id);
    },
    [
      attachNodeDataCallbacks,
      generateId,
      handleSelectNode,
      reactFlowInstance,
      setNodes
    ]
  );

  // Clear selection when the user clicks on empty canvas.
  const handlePaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  // Keep the selected node's text in sync as the user types inside SettingsPanel.
  const handleSelectedNodeTextChange = useCallback(
    (value: string) => {
      if (!selectedNodeId) return;

      setNodes((existingNodes) =>
        existingNodes.map((node) =>
          node.id === selectedNodeId
            ? {
                ...node,
                data: {
                  ...node.data,
                  text: value,
                  onSelect: handleSelectNode
                }
              }
            : node
        )
      );
    },
    [handleSelectNode, selectedNodeId, setNodes]
  );

  // Run business validation and show a toast with the result.
  const handleSave = useCallback(() => {
    const result = validateFlow(nodes, edges);

    if (!result.isValid) {
      toast.error(result.errorMessage ?? "Flow is invalid.", {
        id: "flow-invalid"
      });
      return;
    }

    toast.success("Flow saved successfully.", {
      id: "flow-valid"
    });
  }, [edges, nodes]);

  return (
    <div className="app-root">
      {/* Top app header with Save action */}
      <header className="app-header">
        <div className="app-title">
          <h1>Chatbot Flow Builder</h1>
          <span>Design linear chatbot flows using message nodes.</span>
        </div>
        <div className="app-actions">
          <div className="pill">
            {nodes.length} node{nodes.length === 1 ? "" : "s"},{" "}
            {edges.length} connection{edges.length === 1 ? "" : "s"}
          </div>
          <button type="button" className="save-button" onClick={handleSave}>
            <span className="save-button-icon">◎</span>
            <span>Save flow</span>
          </button>
        </div>
      </header>

      <main className="layout">
        {/* Left side: Nodes palette or Settings panel depending on selection */}
        {selectedNode ? (
          <SettingsPanel
            selectedNode={selectedNode}
            onBack={() => setSelectedNodeId(null)}
            onChangeText={handleSelectedNodeTextChange}
          />
        ) : (
          <NodesPanel onDragStart={handlePaletteDragStart} />
        )}

        {/* Right side: React Flow canvas */}
        <section className="canvas-wrapper">
          <ReactFlow
            nodes={nodes.map(attachNodeDataCallbacks)}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={handleConnect}
            onInit={handleInit}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onPaneClick={handlePaneClick}
            nodeTypes={nodeTypes}
            connectionMode={ConnectionMode.Loose}
            fitView
            fitViewOptions={{ padding: 0.2 }}
          >
            <Background gap={18} size={1} color="#1f2933" />
            <MiniMap
              nodeColor={() => "#38bdf8"}
              nodeStrokeColor="#0f172a"
              nodeBorderRadius={8}
            />
            <Controls />
          </ReactFlow>

          {nodes.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-inner">
                <span className="empty-state-dot" />
                <span>Drag a “Message Node” from the left to get started.</span>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Toasts for validation and edge rule feedback */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#020617",
            color: "#e2e8f0",
            borderRadius: "999px",
            border: "1px solid #1e293b",
            boxShadow: "0 18px 40px rgba(15, 23, 42, 0.7)",
            padding: "8px 14px",
            fontSize: "13px"
          }
        }}
      />
    </div>
  );
};

export default App;

