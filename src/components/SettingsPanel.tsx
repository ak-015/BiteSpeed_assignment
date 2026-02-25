import React, { ChangeEvent } from "react";
import type { ChatbotNode } from "../types/flow";

interface SettingsPanelProps {
  // Currently selected node; when undefined we fall back to the NodesPanel.
  selectedNode?: ChatbotNode;
  // Called when the user wants to go back to the nodes palette.
  onBack: () => void;
  // Called whenever the message text changes so the parent can update state.
  onChangeText: (value: string) => void;
}

// Settings panel that appears when a node is selected.
// For now it only exposes the message text, but the layout is prepared
// for future fields (e.g. quick replies, metadata, etc.).
export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  selectedNode,
  onBack,
  onChangeText
}) => {
  if (!selectedNode) {
    return null;
  }

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChangeText(event.target.value);
  };

  return (
    <aside className="panel">
      <div className="panel-header">
        <button type="button" className="back-button" onClick={onBack}>
          <span>←</span>
          <span>Back</span>
        </button>
        <span className="badge">Settings</span>
      </div>

      <div className="panel-body">
        <div className="panel-subtitle">
          Editing node <strong>#{selectedNode.id}</strong>
        </div>

        <div className="settings-field">
          <label className="settings-label" htmlFor="message-text">
            Message text
          </label>
          <input
            id="message-text"
            className="settings-input"
            type="text"
            value={selectedNode.data.text}
            onChange={handleInputChange}
            placeholder="Type the message shown to the user…"
          />
          <div className="settings-helper">
            Changes are applied in real time to the selected node.
          </div>
        </div>
      </div>
    </aside>
  );
};

