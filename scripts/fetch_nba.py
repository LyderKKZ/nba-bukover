import json
import os
import sys
import time
import urllib.request
from datetime import datetime
from nba_api.stats.endpoints import (
    leaguestandingsv3,
    leaguegamefinder,
    leaguedashplayerstats,
    scoreboardv2,
    leaguegamelog,
)
from nba_api.stats.static import teams

OUTPUT_PATH = "public/nba_data.json"
SEASON = "2026-27"


def safe_call(fn, *args, **kwargs):
    kwargs.setdefault("timeout", 60)
    for attempt in range(3):
        try:
            time.sleep(1.5)
            return fn(*args, **kwargs)
        except Exception as e:
            print(f"Próba {attempt + 1} nieudana: {e}")
            time.sleep(5)
    return None


def fetch_injuries():
    """Pobiera aktualne statusy kontuzji z publicznego API ESPN (bez klucza)."""
    url = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/injuries"
    injuries_map = {}
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=15) as resp:
            raw = json.loads(resp.read().decode("utf-8"))
        for team_block in raw.get("injuries", []):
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
                    injuries_map[name] = {
                        "status": short_status,
                        "detail": comment[:80],
                    }
    except Exception as e:
        print(f"Nie udało się pobrać kontuzji: {e}")
    return injuries_map


def main():
    os.makedirs("public", exist_ok=True)
    today_str = datetime.utcnow().strftime("%Y-%m-%d")
    print(f"Start pobierania danych dla sezonu {SEASON} (data: {today_str})...")

    # 1. Tabela i bilanse wszystkich 30 drużyn
    standings_ep = safe_call(leaguestandingsv3.LeagueStandingsV3, season=SEASON)
    standings_list = []
    if standings_ep:
        df_st = standings_ep.get_data_frames()[0]
        for _, row in df_st.iterrows():
            standings_list.append({
                "team_id": int(row["TeamID"]),
                "city": row["TeamCity"],
                "name": row["TeamName"],
                "conference": row["Conference"],
                "wins": int(row["WINS"]),
                "losses": int(row["LOSSES"]),
                "win_pct": float(row["WinPCT"]),
                "home": row["HOME"],
                "road": row["ROAD"],
                "l10": row["L10"],
                "streak": row["strCurrentStreak"],
                "ppg": float(row["PointsPG"]),
                "opp_ppg": float(row["OppPointsPG"]),
                "diff": float(row["DiffPointsPG"]),
            })

    # 2. Dzisiejszy terminarz (mecze na dany dzień)
    sb_ep = safe_call(scoreboardv2.ScoreboardV2, game_date=today_str)
    today_games = []
    if sb_ep:
        df_games = sb_ep.get_data_frames()[0]
        for _, row in df_games.iterrows():
            today_games.append({
                "game_id": row["GAME_ID"],
                "home_team_id": int(row["HOME_TEAM_ID"]),
                "visitor_team_id": int(row["VISITOR_TEAM_ID"]),
                "status": str(row["GAME_STATUS_TEXT"]).strip(),
            })

    # 3. Ostatnie 150 wpisów meczowych drużyn
    games_ep = safe_call(
        leaguegamefinder.LeagueGameFinder,
        season_nullable=SEASON,
        league_id_nullable="00",
        season_type_nullable="Regular Season",
    )
    recent_games = []
    if games_ep:
        df_g = games_ep.get_data_frames()[0]
        df_g = df_g.sort_values("GAME_DATE", ascending=False).head(150)
        for _, row in df_g.iterrows():
            recent_games.append({
                "game_id": row["GAME_ID"],
                "date": row["GAME_DATE"],
                "team_abbr": row["TEAM_ABBREVIATION"],
                "matchup": row["MATCHUP"],
                "wl": row["WL"],
                "pts": int(row["PTS"]) if row["PTS"] is not None else 0,
                "reb": int(row["REB"]) if row["REB"] is not None else 0,
                "ast": int(row["AST"]) if row["AST"] is not None else 0,
                "fg3m": int(row["FG3M"]) if row["FG3M"] is not None else 0,
            })

    # 4. WSZYSCY aktywni zawodnicy w lidze
    players_ep = safe_call(
        leaguedashplayerstats.LeagueDashPlayerStats,
        season=SEASON,
        per_mode_detailed="PerGame",
    )
    players_list = []
    if players_ep:
        df_p = players_ep.get_data_frames()[0]
        df_p = df_p[df_p["GP"] >= 1].sort_values(
            ["TEAM_ABBREVIATION", "PTS"], ascending=[True, False]
        )
        for _, row in df_p.iterrows():
            pts = float(row["PTS"])
            reb = float(row["REB"])
            ast = float(row["AST"])
            players_list.append({
                "id": int(row["PLAYER_ID"]),
                "name": row["PLAYER_NAME"],
                "team": row["TEAM_ABBREVIATION"],
                "team_id": int(row["TEAM_ID"]),
                "gp": int(row["GP"]),
                "min": round(float(row["MIN"]), 1),
                "pts": round(pts, 1),
                "reb": round(reb, 1),
                "ast": round(ast, 1),
                "fg3m": round(float(row["FG3M"]), 1),
                "pra": round(pts + reb + ast, 1),
            })

    # 5. GAME LOGI (ostatnie 15 meczów każdego zawodnika)
    logs_ep = safe_call(
        leaguegamelog.LeagueGameLog,
        season=SEASON,
        player_or_team_abbreviation="P",
        season_type_all_star="Regular Season",
    )
    player_logs = {}
    if logs_ep:
        df_l = logs_ep.get_data_frames()[0]
        df_l = df_l.sort_values("GAME_DATE", ascending=False)
        for _, row in df_l.iterrows():
            pid = str(int(row["PLAYER_ID"]))
            if pid not in player_logs:
                player_logs[pid] = []
            if len(player_logs[pid]) < 15:
                pts = int(row["PTS"]) if row["PTS"] is not None else 0
                reb = int(row["REB"]) if row["REB"] is not None else 0
                ast = int(row["AST"]) if row["AST"] is not None else 0
                fg3m = int(row["FG3M"]) if row["FG3M"] is not None else 0
                matchup = str(row["MATCHUP"])
                opp = matchup.split(" ")[-1] if " " in matchup else matchup
                player_logs[pid].append({
                    "date": str(row["GAME_DATE"])[5:],
                    "opp": opp,
                    "wl": str(row["WL"]),
                    "pts": pts,
                    "reb": reb,
                    "ast": ast,
                    "fg3m": fg3m,
                    "pra": pts + reb + ast,
                    "min": int(row["MIN"]) if row["MIN"] is not None else 0,
                })

    # 6. Kontuzje (ESPN)
    injuries_map = fetch_injuries()

    # ZABEZPIECZENIE: Nie nadpisuj dobrego pliku pustymi danymi z API
    if len(standings_list) == 0 or len(players_list) == 0:
        print(
            f"BŁĄD: Puste dane z API (standings={len(standings_list)}, "
            f"players={len(players_list)}). Przerywam bez nadpisywania {OUTPUT_PATH}!"
        )
        sys.exit(1)

    payload = {
        "updated_at": datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"),
        "season": SEASON,
        "today_date": today_str,
        "today_games": today_games,
        "teams_meta": teams.get_teams(),
        "standings": standings_list,
        "recent_games": recent_games,
        "players": players_list,
        "player_logs": player_logs,
        "injuries": injuries_map,
    }

    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    print(
        f"Zapisano: {len(today_games)} meczów dziś, {len(standings_list)} drużyn, "
        f"{len(players_list)} graczy, logi dla {len(player_logs)} graczy, "
        f"{len(injuries_map)} kontuzji."
    )


if __name__ == "__main__":
    main()