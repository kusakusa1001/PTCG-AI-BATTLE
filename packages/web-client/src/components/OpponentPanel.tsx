import { ActivePokemonView } from "./ActivePokemonView";
import { BenchView } from "./BenchView";

export function OpponentPanel({ player }: { player: any }) {
  return (
    <section className="player-panel opponent-panel">
      <div className="zone-title">
        <h2>Opponent</h2>
        <span>Hand {player.handCount}</span>
        <span>Deck {player.deckCount}</span>
        <span>Prize {player.prizeCount}</span>
        <span>Discard {player.discard.length}</span>
      </div>
      <div className="battle-row">
        <ActivePokemonView label="Opponent Active" pokemon={player.active} />
        <BenchView bench={player.bench} />
      </div>
    </section>
  );
}
