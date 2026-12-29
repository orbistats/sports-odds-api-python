<img width="1672" height="941" alt="Emerald Odds API Toolkit Banners" src="https://github.com/user-attachments/assets/b8469a9f-c5ed-4aaa-bae6-a89ba37e351a" />

# Orbistats Live Feed Starter: Live Scores and Odds API Examples (Python, Node.js)

Runnable examples for consuming the [Orbistats Sports Data API](https://orbistats.com/api/sports-data-api.html): pull live scores and odds over REST, stream updates over WebSocket, and resume safely after a disconnect. A local mock server lets you try everything **without an API key**.

> These are educational integration examples, not an official SDK. The mock server and sample data are synthetic.

## Contents

- [How it works](#how-it-works)
- [Quickstart](#quickstart)
- [Use your own key](#use-your-own-key)
- [Feed basics](#feed-basics)
- [Troubleshooting](#troubleshooting)
- [Coverage](#coverage)
- [Resources](#resources)

## How it works

```mermaid
flowchart LR
    A[Orbistats feed] -->|REST + cursor| B[python/poll.py]
    A -->|WebSocket + version| C[node/stream.js]
    B --> D[(Saved checkpoint)]
    C --> D
    D -->|resume with since| A
```

## Quickstart

You need Node.js 18+ and Python 3.9+.

```bash
git clone https://github.com/orbistats/orbistats-live-feed-starter.git
cd orbistats-live-feed-starter
npm install
npm run mock
```

In a second terminal:

```bash
python python/poll.py     # REST
npm run stream            # WebSocket
```

Press `Ctrl+C` to stop. Delete `.rest_cursor` and `.ws_version` to replay from the start.

## Use your own key

[Request access](https://orbistats.com/request-access.html), then set the values issued to you:

```bash
rm -f .rest_cursor .ws_version
export ORBISTATS_BASE_URL="YOUR_BASE_URL"
export ORBISTATS_KEY="YOUR_CUSTOMER_KEY"
```

Keep the key on your server. Never put it in browser or mobile code.

## Feed basics

| Route | Use | Resume with |
| --- | --- | --- |
| `GET /api/customer/provider-data` | REST batches | `since=<cursor>` |
| `/api/customer/ws` | Live push | `since=<version>` |

Both examples authenticate with the `X-Customer-Key` header. See the [quickstart](https://docs.orbistats.com/getting-started/quickstart.html), [WebSocket example](https://docs.orbistats.com/code-examples/websocket-example.html) and [API reference](https://docs.orbistats.com/api-reference/) for parameters and fields.

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| **401 / close code 4401** | Missing or wrong key | Check `ORBISTATS_KEY` |
| **403 / close code 4403** | Source or scope not enabled | Confirm your account coverage |
| **No messages** | Nothing new since the checkpoint | Delete the checkpoint file to replay |
| **Repeated reconnects** | Network or host problem | Check `ORBISTATS_BASE_URL` |

## Coverage

Orbistats lists 13 sport categories, including [football](https://orbistats.com/sports/football.html), [cricket](https://orbistats.com/sports/cricket.html), [basketball](https://orbistats.com/sports/basketball.html) and [tennis](https://orbistats.com/sports/tennis.html). Availability varies by sport, competition, data type and account, so confirm it before you build.

## Resources

- [Live Scores API](https://orbistats.com/api/live-scores-api.html)
- [Sports Odds API](https://orbistats.com/api/odds-api.html)
- [WebSocket Sports Data API](https://orbistats.com/api/websocket-api.html)
- [Orbistats API documentation](https://docs.orbistats.com/)
- [Pricing](https://orbistats.com/pricing.html)

## License

Code is MIT licensed. The license does not grant rights to Orbistats feed data; see [data licensing](https://orbistats.com/data-licensing.html).
