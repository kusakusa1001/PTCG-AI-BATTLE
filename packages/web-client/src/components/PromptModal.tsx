import { useMemo, useState } from "react";

export function PromptModal({ prompt, onSubmit, busy }: { prompt: any; onSubmit: (response: any) => void; busy: boolean }) {
  const [selected, setSelected] = useState<string[]>([]);
  const choices = prompt?.validChoices || [];

  useMemo(() => {
    setSelected([]);
  }, [prompt?.promptId]);

  if (!prompt || prompt.promptType !== "SEARCH_DECK") return null;

  function toggle(id: string) {
    setSelected((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= prompt.max) return current;
      return [...current, id];
    });
  }

  return (
    <div className="modal-backdrop">
      <div className="prompt-modal">
        <h2>{prompt.message}</h2>
        <div className="choice-list">
          {choices.map((choice: any) => (
            <button className={selected.includes(choice.instanceId) ? "selected" : ""} key={choice.instanceId} onClick={() => toggle(choice.instanceId)}>
              {choice.name} {choice.hp ? `HP ${choice.hp}` : ""}
            </button>
          ))}
        </div>
        <button disabled={busy || selected.length < prompt.min} onClick={() => onSubmit({ selectedInstanceIds: selected })}>
          Submit
        </button>
      </div>
    </div>
  );
}
