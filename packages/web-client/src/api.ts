const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8787";

async function request(path: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  const data = await response.json();
  if (!response.ok || data.error) {
    throw new Error(data.error || response.statusText);
  }
  return data;
}

export function createMatch(mode: string, seed: string) {
  return request("/matches", {
    method: "POST",
    body: JSON.stringify({ mode, seed })
  });
}

export function loadMatch(matchId: string, playerId = "P1") {
  return request(`/matches/${matchId}?playerId=${playerId}`);
}

export function submitAction(matchId: string, action: any, playerId = "P1") {
  return request(`/matches/${matchId}/actions`, {
    method: "POST",
    body: JSON.stringify({ action, playerId })
  });
}

export function submitPrompt(matchId: string, promptId: string, response: any, playerId = "P1") {
  return request(`/matches/${matchId}/prompts/${promptId}`, {
    method: "POST",
    body: JSON.stringify({ playerId, response })
  });
}

export function loadReplay(matchId: string) {
  return request(`/matches/${matchId}/replay`);
}
