export function ActivePokemonView({ label, pokemon, compact = false }: { label: string; pokemon: any; compact?: boolean }) {
  if (!pokemon) {
    return (
      <div className={`pokemon-card ${compact ? "compact" : ""}`}>
        {label && <h3>{label}</h3>}
        <span>No Pokémon</span>
      </div>
    );
  }
  return (
    <div className={`pokemon-card ${compact ? "compact" : ""}`}>
      {label && <h3>{label}</h3>}
      <strong>{pokemon.card.name}</strong>
      <span>{pokemon.card.pokemonStage} · HP {pokemon.card.hp}</span>
      <span>Damage {pokemon.damage}</span>
      <span>Energy {pokemon.attachedEnergyCount}</span>
      <span>Status {Object.entries(pokemon.status).filter(([, value]) => value).map(([key]) => key).join(", ") || "clear"}</span>
    </div>
  );
}
