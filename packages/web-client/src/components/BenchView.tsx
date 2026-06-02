import { ActivePokemonView } from "./ActivePokemonView";

export function BenchView({ bench }: { bench: any[] }) {
  return (
    <div className="bench">
      <h3>Bench</h3>
      <div className="bench-slots">
        {bench.map((pokemon) => (
          <ActivePokemonView key={pokemon.instanceId} label="" pokemon={pokemon} compact />
        ))}
        {Array.from({ length: Math.max(0, 5 - bench.length) }).map((_, index) => (
          <div className="empty-slot" key={`empty-${index}`}>Empty</div>
        ))}
      </div>
    </div>
  );
}
