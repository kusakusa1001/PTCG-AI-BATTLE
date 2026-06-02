export class Agent {
  constructor(name = "Agent") {
    this.name = name;
  }

  chooseAction(observation, legalActions) {
    if (!legalActions.length) throw new Error(`${this.name} received no legal actions.`);
    return legalActions[0];
  }

  choosePromptResponse(observation, prompt) {
    if (!prompt) throw new Error(`${this.name} received no prompt.`);
    if (prompt.promptType === "SEARCH_DECK") {
      const first = prompt.validChoices[0];
      return {
        promptId: prompt.promptId,
        selectedInstanceIds: first ? [first.instanceId] : []
      };
    }
    return { promptId: prompt.promptId };
  }
}
