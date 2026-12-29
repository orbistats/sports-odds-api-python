// Local mock of the two feed routes. Synthetic data only; not the real service.
const http = require("http");
const { WebSocketServer } = require("ws");
const messages = require("../sample-data/messages.json");

const PORT = process.env.PORT || 8080;
const after = (since) => messages.filter((m) => m.version > Number(since || 0));
const last = messages[messages.length - 1].version;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const send = (code, body) => {
    res.writeHead(code, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };
  if (url.pathname !== "/api/customer/provider-data") return send(404, { ok: false });
  if (!req.headers["x-customer-key"]) return send(401, { ok: false });
  const list = after(url.searchParams.get("since"));
  send(200, { total: list.length, cursor: last, messages: list.map(({ version, ...m }) => m) });
});

new WebSocketServer({ server, path: "/api/customer/ws" }).on("connection", (ws, req) => {
  if (!req.headers["x-customer-key"]) return ws.close(4401);
  const since = new URL(req.url, "http://localhost").searchParams.get("since");
  ws.send(JSON.stringify({ type: "hello", version: last }));
  for (const m of after(since)) {
    ws.send(JSON.stringify({ type: "provider-event", version: m.version, data: m.data }));
  }
});

server.listen(PORT, () => console.log(`Mock feed on http://localhost:${PORT}`));
