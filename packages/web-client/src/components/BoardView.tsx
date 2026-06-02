import { PlayerPanel } from "./PlayerPanel";
import { OpponentPanel } from "./OpponentPanel";

export function BoardView({ observation }: { observation: any }) {
  return (
    <section className="board">
      <div className="status-strip">
        <span>Match: {observation.phase}</span>
        <span>Turn {observation.turnNumber}</span>
        <span>Current: {observation.currentPlayerId}</span>
        <span>Starting: {observation.startingPlayerId}</span>
        {observation.winner && <strong>Winner: {observation.winner}</strong>}
        {observation.isDraw && <strong>Draw</strong>}
      </div>
      <OpponentPanel player={observation.players.opponent} />
      <PlayerPanel player={observation.players.self} />
    </section>
  );
}
