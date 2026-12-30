import json
import os
import time
from datetime import datetime
from nba_api.stats.endpoints import leaguestandingsv3, leaguegamefinder
from nba_api.stats.static import teams

OUTPUT_PATH = "public/nba_data.json"
SEASON = "2026-27"

def safe_call(fn, *args, **kwargs):
    for attempt in range(3):
        try:
            time.sleep(1.2)
            return fn(*args, **kwargs)
        except Exception as e:
            print(f"Próba {attempt + 1} nieudana: {e}")
            time.sleep(3)
    return None

def main():
    os.makedirs("public", exist_ok=True)
    print(f"Start pobierania danych dla sezonu {SEASON}...")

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

    games_ep = safe_call(
        leaguegamefinder.LeagueGameFinder,
        season_nullable=SEASON,
        league_id_nullable="00",
        season_type_nullable="Regular Season"
    )
    recent_games = []
    if games_ep:
        df_g = games_ep.get_data_frames()[0]
        df_g = df_g.sort_values("GAME_DATE", ascending=False).head(80)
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

    payload = {
        "updated_at": datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"),
        "season": SEASON,
        "teams_meta": teams.get_teams(),
        "standings": standings_list,
        "recent_games": recent_games,
    }

    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    print(f"Zapisano dane do {OUTPUT_PATH} ({len(standings_list)} drużyn, {len(recent_games)} wpisów meczowych).")

if __name__ == "__main__":
    main()