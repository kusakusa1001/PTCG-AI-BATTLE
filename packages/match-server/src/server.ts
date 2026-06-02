import http from "node:http";
import { handleRequest } from "./routes.ts";

const port = Number(process.env.PORT || 8787);
const server = http.createServer((request, response) => {
  handleRequest(request, response);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`PTCG AI match server listening on http://127.0.0.1:${port}`);
});
