import { Agent } from "./Agent.ts";
import { createRngState, randomInt } from "../../sim-core/src/index.ts";

export class RandomAgent extends Agent {
  constructor(seed = "random-agent") {
    super("RandomAgent");
    this.rngState = createRngState(seed);
  }

  pick(items) {
    if (!items.length) throw new Error("RandomAgent cannot pick from an empty list.");
    const roll = randomInt(this.rngState, items.length);
    this.rngState = roll.rngState;
    return items[roll.value];
  }

  chooseAction(observation, legalActions) {
    return this.pick(legalActions);
  }

  choosePromptResponse(observation, prompt) {
    if (prompt.promptType === "SEARCH_DECK") {
      const countRoll = randomInt(this.rngState, prompt.max - prompt.min + 1);
      this.rngState = countRoll.rngState;
      const count = prompt.min + countRoll.value;
      const choices = [...prompt.validChoices];
      const selected = [];
      while (selected.length < count && choices.length > 0) {
        const roll = randomInt(this.rngState, choices.length);
        this.rngState = roll.rngState;
        selected.push(choices.splice(roll.value, 1)[0].instanceId);
      }
      return { promptId: prompt.promptId, selectedInstanceIds: selected };
    }
    return { promptId: prompt.promptId };
  }
}
