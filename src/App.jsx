import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, Search, RefreshCw, TrendingUp } from 'lucide-react';

const FALLBACK_DATA = {
  updated_at: "Dane podglądowe (uruchom scripts/fetch_nba.py lub GitHub Action)",
  season: "2026-27",
  standings: [
    { team_id: 1610612738, city: "Boston", name: "Celtics", conference: "East", wins: 24, losses: 7, win_pct: 0.774, home: "13-2", road: "11-5", l10: "8-2", streak: "W4", ppg: 119.4, opp_ppg: 108.2, diff: 11.2 },
    { team_id: 1610612739, city: "Cleveland", name: "Cavaliers", conference: "East", wins: 26, losses: 5, win_pct: 0.839, home: "15-1", road: "11-4", l10: "9-1", streak: "W6", ppg: 121.1, opp_ppg: 109.8, diff: 11.3 },
    { team_id: 1610612760, city: "Oklahoma City", name: "Thunder", conference: "West", wins: 25, losses: 5, win_pct: 0.833, home: "14-2", road: "11-3", l10: "9-1", streak: "W5", ppg: 116.8, opp_ppg: 103.5, diff: 13.3 },
    { team_id: 1610612743, city: "Denver", name: "Nuggets", conference: "West", wins: 19, losses: 11, win_pct: 0.633, home: "11-4", road: "8-7", l10: "7-3", streak: "W2", ppg: 118.2, opp_ppg: 114.9, diff: 3.3 },
    { team_id: 1610612761, city: "Toronto", name: "Raptors", conference: "East", wins: 12, losses: 19, win_pct: 0.387, home: "8-7", road: "4-12", l10: "4-6", streak: "L1", ppg: 111.5, opp_ppg: 116.4, diff: -4.9 },
  ],
  recent_games: [
    { game_id: "001", date: "2026-12-29", team_abbr: "BOS", matchup: "BOS vs. TOR", wl: "W", pts: 124, reb: 46, ast: 29, fg3m: 18 },
    { game_id: "002", date: "2026-12-29", team_abbr: "TOR", matchup: "TOR @ BOS", wl: "L", pts: 106, reb: 41, ast: 23, fg3m: 10 },
    { game_id: "003", date: "2026-12-29", team_abbr: "DEN", matchup: "DEN @ OKC", wl: "L", pts: 111, reb: 43, ast: 26, fg3m: 11 },
    { game_id: "004", date: "2026-12-29", team_abbr: "OKC", matchup: "OKC vs. DEN", wl: "W", pts: 119, reb: 45, ast: 27, fg3m: 15 },
  ]
};

export default function App() {
  const [tab, setTab] = useState('standings');
  const [data, setData] = useState(null);
  const [isFallback, setIsFallback] = useState(false);
  const [confFilter, setConfFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/nba_data.json')
      .then((res) => {
        if (!res.ok) throw new Error('Brak pliku');
        return res.json();
      })
      .then((json) => {
        if (json.standings && json.standings.length > 0) {
          setData(json);
          setIsFallback(false);
        } else {
          setData(FALLBACK_DATA);
          setIsFallback(true);
        }
      })
      .catch(() => {
        setData(FALLBACK_DATA);
        setIsFallback(true);
      });
  }, []);

  const filteredStandings = useMemo(() => {
    if (!data?.standings) return [];
    return data.standings
      .filter((t) => confFilter === 'ALL' || t.conference.toUpperCase() === confFilter)
      .filter((t) => `${t.city} ${t.name}`.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => b.win_pct - a.win_pct);
  }, [data, confFilter, search]);

  const filteredGames = useMemo(() => {
    if (!data?.recent_games) return [];
    return data.recent_games.filter((g) =>
      `${g.team_abbr} ${g.matchup}`.toLowerCase().includes(search.toLowerCase())
    );
  }, [data, search]);

  if (!data) {
    return (
      <div style={{ minHeight: '100vh', background: '#0b1120', color: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, sans-serif' }}>
        <RefreshCw size={24} style={{ marginRight: 10 }} /> Ładowanie NBA BukOver...
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0b1120', color: '#f8fafc', fontFamily: 'system-ui, -apple-system, sans-serif', paddingBottom: 80 }}>
      <header style={{ background: '#0f172a', borderBottom: '1px solid #1e293b', padding: '14px 16px', position: 'sticky', top: 0, zIndex: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: 680, margin: '0 auto' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, letterSpacing: -0.5 }}>
              NBA <span style={{ color: '#22c55e' }}>BukOver</span>
            </h1>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
              Sezon {data.season} • {data.updated_at}
            </div>
          </div>
          <span style={{
            fontSize: 10, fontWeight: 700, padding: '4px 8px', borderRadius: 999,
            background: isFallback ? 'rgba(245, 158, 11, 0.15)' : 'rgba(34, 197, 94, 0.15)',
            color: isFallback ? '#fbbf24' : '#4ade80',
            border: `1px solid ${isFallback ? 'rgba(245, 158, 11, 0.3)' : 'rgba(34, 197, 94, 0.3)'}`
          }}>
            {isFallback ? 'TRYB DEMO' : 'LIVE JSON'}
          </span>
        </div>
      </header>

      <main style={{ maxWidth: 680, margin: '0 auto', padding: '14px 12px' }}>
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <Search size={16} color="#64748b" style={{ position: 'absolute', left: 12, top: 12 }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tab === 'standings' ? 'Szukaj drużyny (np. Celtics, Raptors)...' : 'Szukaj meczu lub skrótu (np. BOS, TOR)...'}
            style={{ width: '100%', boxSizing: 'border-box', background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '10px 12px 10px 36px', color: '#f8fafc', fontSize: 14, outline: 'none' }}
          />
        </div>

        {tab === 'standings' && (
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              {['ALL', 'EAST', 'WEST'].map((c) => (
                <button
                  key={c}
                  onClick={() => setConfFilter(c)}
                  style={{ flex: 1, padding: '8px 0', borderRadius: 8, border: '1px solid #334155', background: confFilter === c ? '#22c55e' : '#1e293b', color: confFilter === c ? '#052e16' : '#cbd5e1', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}
                >
                  {c === 'ALL' ? 'Cała liga' : c === 'EAST' ? 'Wschód' : 'Zachód'}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {filteredStandings.map((t, idx) => (
                <div key={t.team_id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 12, color: '#64748b', fontWeight: 700, width: 20 }}>#{idx + 1}</span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>{t.city} {t.name}</div>
                        <div style={{ fontSize: 11, color: '#94a3b8' }}>
                          Bilans: <strong style={{ color: '#f8fafc' }}>{t.wins}-{t.losses}</strong> ({(t.win_pct * 100).toFixed(1)}%)
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: 11, fontWeight: 800, padding: '3px 7px', borderRadius: 6, background: String(t.streak).startsWith('W') ? 'rgba(34,197,94,0.18)' : 'rgba(239,68,68,0.18)', color: String(t.streak).startsWith('W') ? '#4ade80' : '#f87171' }}>
                        {t.streak}
                      </span>
                      <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 4 }}>L10: {t.l10}</div>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, background: '#0f172a', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                    <div><div style={{ fontSize: 10, color: '#64748b' }}>DOM / WYJ</div><div style={{ fontSize: 12, fontWeight: 600 }}>{t.home} / {t.road}</div></div>
                    <div><div style={{ fontSize: 10, color: '#64748b' }}>PPG (Atak)</div><div style={{ fontSize: 12, fontWeight: 700, color: '#38bdf8' }}>{t.ppg.toFixed(1)}</div></div>
                    <div><div style={{ fontSize: 10, color: '#64748b' }}>OPP (Obrona)</div><div style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b' }}>{t.opp_ppg.toFixed(1)}</div></div>
                    <div><div style={{ fontSize: 10, color: '#64748b' }}>DIFF</div><div style={{ fontSize: 12, fontWeight: 800, color: t.diff >= 0 ? '#4ade80' : '#f87171' }}>{t.diff > 0 ? `+${t.diff.toFixed(1)}` : t.diff.toFixed(1)}</div></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'games' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filteredGames.map((g, i) => (
              <div key={`${g.game_id}-${g.team_abbr}-${i}`} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{g.matchup}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>{g.date}</div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 800, padding: '3px 8px', borderRadius: 6, background: g.wl === 'W' ? 'rgba(34,197,94,0.18)' : 'rgba(239,68,68,0.18)', color: g.wl === 'W' ? '#4ade80' : '#f87171' }}>
                    {g.wl} • {g.pts} PKT
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, background: '#0f172a', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                  <div><div style={{ fontSize: 10, color: '#64748b' }}>PTS</div><div style={{ fontSize: 13, fontWeight: 700 }}>{g.pts}</div></div>
                  <div><div style={{ fontSize: 10, color: '#64748b' }}>REB</div><div style={{ fontSize: 13, fontWeight: 700 }}>{g.reb}</div></div>
                  <div><div style={{ fontSize: 10, color: '#64748b' }}>AST</div><div style={{ fontSize: 13, fontWeight: 700 }}>{g.ast}</div></div>
                  <div><div style={{ fontSize: 10, color: '#64748b' }}>3PM</div><div style={{ fontSize: 13, fontWeight: 700, color: '#22c55e' }}>{g.fg3m}</div></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#0f172a', borderTop: '1px solid #1e293b', display: 'flex', justifyContent: 'space-around', padding: '10px 0 12px', zIndex: 30 }}>
        <button onClick={() => setTab('standings')} style={{ background: 'none', border: 'none', color: tab === 'standings' ? '#22c55e' : '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
          <TrendingUp size={20} /><span>Tabela & Trendy</span>
        </button>
        <button onClick={() => setTab('games')} style={{ background: 'none', border: 'none', color: tab === 'games' ? '#22c55e' : '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
          <Calendar size={20} /><span>Ostatnie mecze</span>
        </button>
      </nav>
    </div>
  );
}