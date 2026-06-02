import { ActivePokemonView } from "./ActivePokemonView";
import { BenchView } from "./BenchView";
import { HandView } from "./HandView";

export function PlayerPanel({ player }: { player: any }) {
  return (
    <section className="player-panel self-panel">
      <div className="zone-title">
        <h2>My Board</h2>
        <span>Deck {player.deckCount}</span>
        <span>Prize {player.prizeCount}</span>
        <span>Discard {player.discard.length}</span>
      </div>
      <div className="battle-row">
        <ActivePokemonView label="My Active" pokemon={player.active} />
        <BenchView bench={player.bench} />
      </div>
      <HandView hand={player.hand} />
    </section>
  );
}
