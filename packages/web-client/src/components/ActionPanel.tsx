import { ChevronRight } from "lucide-react";

function labelFor(action: any) {
  if (action.type === "MULLIGAN_BONUS_DRAW") return `Draw ${action.payload.count}`;
  if (action.type === "RESPOND_TO_PROMPT") return "Respond";
  if (action.payload?.effectId) return `${action.type}: ${action.payload.effectId}`;
  return action.type.replaceAll("_", " ");
}

export function ActionPanel({ legalActions, onAction, busy }: { legalActions: any[]; onAction: (action: any) => void; busy: boolean }) {
  return (
    <section className="action-panel">
      <div className="zone-title">
        <h2>Legal Actions</h2>
        <span>{legalActions.length}</span>
      </div>
      <div className="action-grid">
        {legalActions.map((action, index) => (
          <button key={`${action.type}-${index}-${JSON.stringify(action.payload)}`} disabled={busy || action.type === "RESPOND_TO_PROMPT"} onClick={() => onAction(action)}>
            <ChevronRight size={16} />
            {labelFor(action)}
          </button>
        ))}
      </div>
    </section>
  );
}
