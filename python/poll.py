"""Pull the Orbistats feed over REST and resume from a saved cursor. Standard library only."""
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

BASE_URL = os.environ.get("ORBISTATS_BASE_URL", "http://localhost:8080").rstrip("/")
KEY = os.environ.get("ORBISTATS_KEY", "demo-key")
CURSOR_FILE = Path(os.environ.get("CURSOR_FILE", ".rest_cursor"))


def fetch(since):
    query = urllib.parse.urlencode({"limit": 50, "since": since})
    request = urllib.request.Request(
        f"{BASE_URL}/api/customer/provider-data?{query}",
        headers={"X-Customer-Key": KEY},
    )
    with urllib.request.urlopen(request, timeout=15) as response:
        return json.load(response)


def describe(message):
    data = message.get("data") or {}
    line = f'[{data.get("dataType")}] {data.get("name")}'
    score = data.get("score")
    if isinstance(score, dict):  # score is "" on odds messages
        line += f'  {score.get("totalHomeScore")}-{score.get("totalAwayScore")}'
    for market in data.get("markets") or []:
        if not market.get("open"):
            continue
        prices = ", ".join(
            f'{b.get("name")} {b["price"]}' for b in market.get("bets") or [] if b.get("price")
        )
        line += f'  | {market.get("providerMarket")}: {prices}'
    return line


def main():
    since = CURSOR_FILE.read_text().strip() if CURSOR_FILE.exists() else "0"
    once = os.environ.get("ONCE") == "1"
    while True:
        try:
            body = fetch(since)
            for message in body.get("messages", []):
                print(describe(message))
            since = str(body.get("cursor", since))
            CURSOR_FILE.write_text(since)  # saved only after the batch is processed
        except urllib.error.HTTPError as error:
            if error.code in (401, 403):
                raise SystemExit(f"Access denied ({error.code}). Check your key and coverage.")
            print(f"HTTP {error.code}, retrying")
        except (urllib.error.URLError, TimeoutError) as error:
            print(f"Network problem: {error}, retrying")
        if once:
            break
        time.sleep(5)


if __name__ == "__main__":
    main()
