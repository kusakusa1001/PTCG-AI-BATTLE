import { getObservationState } from "../../sim-core/src/index.ts";
import { defaultMatchStore } from "./matchStore.ts";
import fs from "node:fs";

function json(response, statusCode, body) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
  });
  response.end(JSON.stringify(body));
}

function html(response, statusCode, body) {
  response.writeHead(statusCode, {
    "Content-Type": "text/html; charset=utf-8"
  });
  response.end(body);
}

async function readJson(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString("utf8");
  return text ? JSON.parse(text) : {};
}

export async function handleRequest(request, response, store = defaultMatchStore) {
  if (request.method === "OPTIONS") return json(response, 200, {});
  const url = new URL(request.url, "http://127.0.0.1");
  const parts = url.pathname.split("/").filter(Boolean);
  try {
    if (request.method === "GET" && parts.length === 0) {
      const indexPath = new URL("../public/index.html", import.meta.url);
      return html(response, 200, fs.readFileSync(indexPath, "utf8"));
    }
    if (request.method === "GET" && parts.length === 1 && parts[0] === "health") {
      return json(response, 200, { ok: true });
    }
    if (request.method === "POST" && parts.length === 1 && parts[0] === "matches") {
      const body = await readJson(request);
      const created = store.createMatch(body);
      return json(response, 200, {
        matchId: created.match.matchId,
        observation: created.observation
      });
    }
    if (request.method === "GET" && parts.length === 1 && parts[0] === "matches") {
      return json(response, 200, { matches: store.listMatches() });
    }
    if (parts[0] === "matches" && parts[1]) {
      const matchId = parts[1];
      const playerId = url.searchParams.get("playerId") || "P1";
      if (request.method === "GET" && parts.length === 2) {
        const match = store.getMatch(matchId);
        return json(response, 200, {
          matchId,
          observation: getObservationState(match.state, playerId)
        });
      }
      if (request.method === "POST" && parts[2] === "actions") {
        const body = await readJson(request);
        const observation = store.submitAction(matchId, body.action, body.playerId || body.action?.playerId || "P1");
        return json(response, 200, { matchId, observation });
      }
      if (request.method === "POST" && parts[2] === "prompts" && parts[3]) {
        const body = await readJson(request);
        const observation = store.submitPrompt(matchId, body.playerId || playerId, parts[3], body.response || body);
        return json(response, 200, { matchId, observation });
      }
      if (request.method === "GET" && parts[2] === "replay") {
        return json(response, 200, store.getReplay(matchId));
      }
      if (request.method === "POST" && parts[2] === "ai-step") {
        const match = store.getMatch(matchId);
        const { runAiMove } = await import("./runAiMove.ts");
        runAiMove(match, 1);
        return json(response, 200, { matchId, observation: getObservationState(match.state, playerId) });
      }
    }
    return json(response, 404, { error: "Not found" });
  } catch (error) {
    return json(response, 400, { error: error.message || String(error) });
  }
}
