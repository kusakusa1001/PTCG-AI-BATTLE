import { useEffect, useMemo, useState } from "react";
import { createMatch, loadMatch, submitAction, submitPrompt } from "./api";
import { BoardView } from "./components/BoardView";
import { ActionPanel } from "./components/ActionPanel";
import { GameLogView } from "./components/GameLogView";
import { PromptModal } from "./components/PromptModal";
import { ReplayView } from "./components/ReplayView";

export function App() {
  const [matchId, setMatchId] = useState("");
  const [mode, setMode] = useState("human_vs_random");
  const [seed, setSeed] = useState("demo-seed");
  const [observation, setObservation] = useState<any>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const legalActions = useMemo(() => observation?.legalActions || [], [observation]);

  async function startMatch() {
    setBusy(true);
    setError("");
    try {
      const data = await createMatch(mode, seed || "demo-seed");
      setMatchId(data.matchId);
      setObservation(data.observation);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function refresh() {
    if (!matchId) return;
    const data = await loadMatch(matchId);
    setObservation(data.observation);
  }

  async function onAction(action: any) {
    if (!matchId) return;
    setBusy(true);
    setError("");
    try {
      const data = await submitAction(matchId, action, observation.playerId);
      setObservation(data.observation);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function onPrompt(response: any) {
    if (!matchId || !observation?.pendingPrompt) return;
    setBusy(true);
    setError("");
    try {
      const data = await submitPrompt(matchId, observation.pendingPrompt.promptId, response, observation.playerId);
      setObservation(data.observation);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    startMatch();
  }, []);

  return (
    <main className="app-shell">
      <header className="top-bar">
        <div>
          <h1>PTCG AI Platform</h1>
          <p>Rules-engine MVP</p>
        </div>
        <div className="controls">
          <select value={mode} onChange={(event) => setMode(event.target.value)}>
            <option value="human_vs_random">Human vs Random</option>
            <option value="human_vs_heuristic">Human vs Heuristic</option>
            <option value="ai_vs_ai_random">AI vs AI Random</option>
            <option value="ai_vs_ai_heuristic">AI vs AI Heuristic</option>
          </select>
          <input value={seed} onChange={(event) => setSeed(event.target.value)} aria-label="Seed" />
          <button onClick={startMatch} disabled={busy}>New Match</button>
          <button onClick={refresh} disabled={!matchId || busy}>Refresh</button>
        </div>
      </header>

      {error && <div className="error">{error}</div>}

      {observation ? (
        <section className="layout">
          <div className="main-column">
            <BoardView observation={observation} />
            <ActionPanel legalActions={legalActions} onAction={onAction} busy={busy} />
          </div>
          <aside className="side-column">
            <GameLogView log={observation.log} />
            {matchId && <ReplayView matchId={matchId} />}
          </aside>
          <PromptModal prompt={observation.pendingPrompt} onSubmit={onPrompt} busy={busy} />
        </section>
      ) : (
        <div className="empty-state">Creating match...</div>
      )}
    </main>
  );
}
