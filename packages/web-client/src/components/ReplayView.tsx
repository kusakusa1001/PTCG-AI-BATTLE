import { useState } from "react";
import { loadReplay } from "../api";

export function ReplayView({ matchId }: { matchId: string }) {
  const [replay, setReplay] = useState<any>(null);
  const [step, setStep] = useState(0);

  async function load() {
    const data = await loadReplay(matchId);
    setReplay(data);
    setStep(0);
  }

  const current = replay?.publicObservationsByStep?.[step];

  return (
    <section className="replay-view">
      <div className="zone-title">
        <h2>Replay</h2>
        <button onClick={load}>Load</button>
      </div>
      {replay && (
        <>
          <div className="stepper">
            <button onClick={() => setStep(Math.max(0, step - 1))}>Back</button>
            <span>{step + 1} / {replay.publicObservationsByStep.length}</span>
            <button onClick={() => setStep(Math.min(replay.publicObservationsByStep.length - 1, step + 1))}>Next</button>
          </div>
          <pre>{JSON.stringify(current?.P1?.log?.slice(-1)?.[0] || current, null, 2)}</pre>
        </>
      )}
    </section>
  );
}
