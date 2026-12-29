// Stream the Orbistats feed over WebSocket with resume and backoff.
const fs = require("fs");
const WebSocket = require("ws");

const BASE = (process.env.ORBISTATS_BASE_URL || "http://localhost:8080").replace(/\/$/, "");
const KEY = process.env.ORBISTATS_KEY || "demo-key";
const FILE = process.env.VERSION_FILE || ".ws_version";

let version = fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").trim() : "0";
let delay = 1000;

function connect() {
  const url = new URL(BASE.replace(/^http/, "ws") + "/api/customer/ws");
  url.searchParams.set("since", version);
  // Header auth keeps the key out of URLs and server logs.
  const socket = new WebSocket(url, { headers: { "x-customer-key": KEY } });

  socket.on("message", (raw) => {
    let frame;
    try { frame = JSON.parse(raw); } catch { return console.warn("Bad frame skipped"); }
    if (frame.type !== "provider-event") return; // hello, keep-alive, pong
    const d = frame.data || {};
    console.log(`v${frame.version} [${d.dataType}] ${d.name}`);
    version = String(frame.version);
    fs.writeFileSync(FILE, version); // saved after the event is handled
    delay = 1000;
  });

  socket.on("error", (err) => console.warn("Socket error:", err.message));
  socket.on("close", (code) => {
    if (code === 4401 || code === 4403) {
      console.error(`Access denied (${code}). Check your key and coverage.`);
      process.exit(1);
    }
    const wait = Math.round(delay * (0.8 + Math.random() * 0.4));
    console.log(`Disconnected, reconnecting in ${wait} ms`);
    delay = Math.min(delay * 2, 30000);
    setTimeout(connect, wait);
  });
}

connect();
