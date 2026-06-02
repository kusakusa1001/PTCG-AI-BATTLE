# Rulebook Summary for MVP

Source file: `docs/rulebook/PTCG_Advanced_Rules_Ver_3_1_0.pdf`

PDF text extraction succeeded for the relevant opening sections. The MVP scope is also constrained by the supplied project brief. This summary focuses on rules needed by the first playable engine.

## Implemented Core Rules

- Attack use follows the formal outline: declare attack, check attacker status and energy, calculate damage, apply damage, resolve knockouts, then enter Pokémon Checkup.
- First player cannot attack on their first turn.
- First player cannot play Supporter on their first turn; the second player can play Supporter on their own first turn.
- Both players cannot evolve during their own first turn.
- Newly played and newly evolved Pokémon cannot evolve again in the same turn.
- Damage calculation is structured as base damage, attack text modifiers, attacker modifiers, weakness, resistance, defender modifiers, final damage, and damage counters.
- Retreat requires Bench, enough attached Energy, no Sleep or Paralysis, and one Retreat per turn.
- Evolution preserves damage, attached Energy, Tool, attached cards, and evolution stack, while clearing status.
- Item and Supporter cards go to discard after use.
- Manual Energy attachment is separated from effect attachment by source.
- Knockout moves the Pokémon, evolution stack, attached Energy, Tool, and attached cards to discard, then awards Prize cards.
- Terminal checks include all Prize cards taken, no Pokémon in play, and deck-out at turn start.
- Pokémon Checkup exists as `BETWEEN_TURNS_CHECKUP`, with poison and burn damage minimally modeled.
- Deck search is private to the searching player and shuffles deterministically afterward.

## Reserved Structures

- Special Energy rules.
- Tool and Stadium full effects.
- Abilities and continuous replacement effects.
- Confusion coin flips and complete special condition behavior.
- Complex simultaneous trigger ordering.
- Full card text parser.
