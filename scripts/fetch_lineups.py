import json
import os
import urllib.request
from datetime import datetime

OUTPUT_PATH = "public/lineups.json"


def fetch_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main():
    os.makedirs("public", exist_ok=True)
    result = {
        "updated_at": datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"),
        "games": [],
        "injuries": {},
    }

    try:
        sb = fetch_json("https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard")
        for ev in sb.get("events", []):
            comp = (ev.get("competitions") or [{}])[0]
            teams_info = []
            for c in comp.get("competitors", []):
                t = c.get("team", {})
                teams_info.append({
                    "abbr": t.get("abbreviation", ""),
                    "home_away": c.get("homeAway", ""),
                    "score": c.get("score", "0"),
                })
            result["games"].append({
                "name": ev.get("shortName", ""),
                "date": ev.get("date", ""),
                "status": ev.get("status", {}).get("type", {}).get("shortDetail", ""),
                "teams": teams_info,
            })
    except Exception as e:
        print(f"Błąd pobierania scoreboardu ESPN: {e}")

    try:
        inj = fetch_json("https://site.api.espn.com/apis/site/v2/sports/basketball/nba/injuries")
        for team_block in inj.get("injuries", []):
            for item in team_block.get("injuries", []):
                athlete = item.get("athlete", {})
                name = athlete.get("displayName", "").strip().lower()
                status_raw = str(item.get("status", "")).upper()
                if "OUT" in status_raw:
                    short_status = "OUT"
                elif "DOUBTFUL" in status_raw:
                    short_status = "D"
                elif "QUESTIONABLE" in status_raw or "DAY-TO-DAY" in status_raw:
                    short_status = "GTD"
                else:
                    short_status = status_raw[:3] if status_raw else "INJ"
                comment = item.get("shortComment", "") or item.get("longComment", "")
                if name:
                    result["injuries"][name] = {
                        "status": short_status,
                        "detail": comment[:100],
                    }
    except Exception as e:
        print(f"Błąd pobierania kontuzji ESPN: {e}")

    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    print(
        f"Zapisano {OUTPUT_PATH}: {len(result['games'])} meczów, "
        f"{len(result['injuries'])} statusów kontuzji."
    )


if __name__ == "__main__":
    main()
