import { Agent } from "./Agent.ts";

function handCard(observation, instanceId) {
  return observation.players.self.hand.find((card) => card.instanceId === instanceId);
}

function activeId(observation) {
  return observation.players.self.active?.instanceId;
}

function actionByType(legalActions, type) {
  return legalActions.find((action) => action.type === type);
}

export class SimpleHeuristicAgent extends Agent {
  constructor() {
    super("SimpleHeuristicAgent");
  }

  chooseAction(observation, legalActions) {
    if (!legalActions.length) throw new Error("SimpleHeuristicAgent received no legal actions.");

    if (legalActions[0].type === "CHOOSE_ACTIVE") {
      return [...legalActions].sort((a, b) => {
        const ca = handCard(observation, a.payload.handInstanceId);
        const cb = handCard(observation, b.payload.handInstanceId);
        return (cb?.hp || 0) - (ca?.hp || 0);
      })[0];
    }

    const setupBench = legalActions.find((action) => {
      if (action.type !== "PLAY_BASIC_TO_BENCH") return false;
      return observation.players.self.bench.length < 5;
    });
    if (setupBench) return setupBench;

    const attachToActive = legalActions.find((action) => action.type === "ATTACH_ENERGY" && action.payload.targetInstanceId === activeId(observation));
    if (attachToActive) return attachToActive;

    const evolveActive = legalActions.find((action) => action.type === "EVOLVE_POKEMON" && action.payload.targetInstanceId === activeId(observation));
    if (evolveActive) return evolveActive;
    const evolveAny = actionByType(legalActions, "EVOLVE_POKEMON");
    if (evolveAny) return evolveAny;

    const supporter = legalActions.find((action) => action.type === "PLAY_SUPPORTER" && action.payload.effectId === "DRAW_3");
    if (supporter) return supporter;

    const searchBench = legalActions.find((action) => action.type === "PLAY_ITEM" && action.payload.effectId === "SEARCH_BASIC_TO_BENCH");
    if (searchBench && observation.players.self.bench.length < 5) return searchBench;

    const drawItem = legalActions.find((action) => action.type === "PLAY_ITEM" && action.payload.effectId === "DRAW_2");
    if (drawItem) return drawItem;

    const attack = actionByType(legalActions, "ATTACK");
    if (attack) return attack;

    const finishSetup = actionByType(legalActions, "FINISH_SETUP_BENCH");
    if (finishSetup) return finishSetup;

    const mulliganMax = [...legalActions].filter((action) => action.type === "MULLIGAN_BONUS_DRAW").sort((a, b) => b.payload.count - a.payload.count)[0];
    if (mulliganMax) return mulliganMax;

    return actionByType(legalActions, "END_TURN") || legalActions[0];
  }

  choosePromptResponse(observation, prompt) {
    if (prompt.promptType === "SEARCH_DECK") {
      const best = [...prompt.validChoices].sort((a, b) => (b.hp || 0) - (a.hp || 0))[0];
      return {
        promptId: prompt.promptId,
        selectedInstanceIds: best ? [best.instanceId] : []
      };
    }
    return { promptId: prompt.promptId };
  }
}
