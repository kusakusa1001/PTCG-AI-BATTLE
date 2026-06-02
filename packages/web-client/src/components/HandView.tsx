export function HandView({ hand }: { hand: any[] }) {
  return (
    <div className="hand-row">
      {hand.map((card) => (
        <div className="card-block hand-card" key={card.instanceId}>
          <strong>{card.name}</strong>
          <span>{card.cardType}</span>
          {card.hp && <span>HP {card.hp}</span>}
          {card.pokemonStage && <span>{card.pokemonStage}</span>}
          {card.trainerSubtype && <span>{card.trainerSubtype}</span>}
        </div>
      ))}
    </div>
  );
}
