export function calculateDamage(state, attackContext) {
  const attack = attackContext.attack;
  const attacker = attackContext.attacker;
  const defender = attackContext.defender;
  const steps = [];
  let damage = attack.damage || 0;
  steps.push({ step: "BASE_DAMAGE", damage });

  for (const modifier of attack.damageModifiers || []) {
    if (modifier.type === "ADD") damage += modifier.amount;
    if (modifier.type === "MULTIPLY") damage *= modifier.amount;
    if (modifier.type === "SUBTRACT") damage -= modifier.amount;
    steps.push({ step: "ATTACK_TEXT_MODIFIER", modifier, damage });
    if (damage <= 0) return { damage: 0, steps, placedDamageCounters: 0 };
  }

  for (const effect of attacker.temporaryEffects || []) {
    if (effect.kind === "ATTACKER_DAMAGE_MODIFIER") {
      damage += effect.amount;
      steps.push({ step: "ATTACKER_MODIFIER", effect, damage });
      if (damage <= 0) return { damage: 0, steps, placedDamageCounters: 0 };
    }
  }

  if (!attack.ignoreWeakness && defender.card.weakness && defender.card.weakness.type === attacker.card.type) {
    damage *= defender.card.weakness.multiplier || 2;
    steps.push({ step: "WEAKNESS", damage });
  } else {
    steps.push({ step: "WEAKNESS_SKIPPED", damage });
  }

  if (!attack.ignoreResistance && defender.card.resistance && defender.card.resistance.type === attacker.card.type) {
    damage -= defender.card.resistance.amount || 30;
    steps.push({ step: "RESISTANCE", damage });
    if (damage <= 0) return { damage: 0, steps, placedDamageCounters: 0 };
  } else {
    steps.push({ step: "RESISTANCE_SKIPPED", damage });
  }

  if (!attack.ignoreDefenderEffects) {
    for (const effect of defender.temporaryEffects || []) {
      if (effect.kind === "DEFENDER_DAMAGE_MODIFIER") {
        damage += effect.amount;
        steps.push({ step: "DEFENDER_MODIFIER", effect, damage });
        if (damage <= 0) return { damage: 0, steps, placedDamageCounters: 0 };
      }
    }
  }

  damage = Math.max(0, damage);
  steps.push({ step: "FINAL_DAMAGE", damage });
  steps.push({ step: "PLACE_DAMAGE_COUNTERS", counters: Math.floor(damage / 10) });
  return { damage, steps, placedDamageCounters: Math.floor(damage / 10) };
}
