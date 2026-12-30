import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, Search, RefreshCw, TrendingUp, Users, Star, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';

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
  teams_meta: [
    { id: 1610612738, abbreviation: "BOS", full_name: "Boston Celtics" },
    { id: 1610612739, abbreviation: "CLE", full_name: "Cleveland Cavaliers" },
    { id: 1610612760, abbreviation: "OKC", full_name: "Oklahoma City Thunder" },
    { id: 1610612743, abbreviation: "DEN", full_name: "Denver Nuggets" },
    { id: 1610612761, abbreviation: "TOR", full_name: "Toronto Raptors" },
  ],
  recent_games: [
    { game_id: "001", date: "2026-12-29", team_abbr: "BOS", matchup: "BOS vs. TOR", wl: "W", pts: 124, reb: 46, ast: 29, fg3m: 18 },
    { game_id: "002", date: "2026-12-29", team_abbr: "TOR", matchup: "TOR @ BOS", wl: "L", pts: 106, reb: 41, ast: 23, fg3m: 10 },
    { game_id: "003", date: "2026-12-29", team_abbr: "DEN", matchup: "DEN @ OKC", wl: "L", pts: 111, reb: 43, ast: 26, fg3m: 11 },
    { game_id: "004", date: "2026-12-29", team_abbr: "OKC", matchup: "OKC vs. DEN", wl: "W", pts: 119, reb: 45, ast: 27, fg3m: 15 },
  ],
  players: [
    { id: 1, name: "Nikola Jokic", team: "DEN", team_id: 1610612743, gp: 29, min: 36.4, pts: 30.2, reb: 13.1, ast: 9.8, fg3m: 2.1, pra: 53.1 },
    { id: 2, name: "Shai Gilgeous-Alexander", team: "OKC", team_id: 1610612760, gp: 30, min: 34.1, pts: 31.4, reb: 5.5, ast: 6.2, fg3m: 2.0, pra: 43.1 },
    { id: 3, name: "Jayson Tatum", team: "BOS", team_id: 1610612738, gp: 28, min: 36.2, pts: 28.5, reb: 8.9, ast: 5.6, fg3m: 3.7, pra: 43.0 },
    { id: 4, name: "Scottie Barnes", team: "TOR", team_id: 1610612761, gp: 25, min: 34.8, pts: 20.4, reb: 8.1, ast: 6.9, fg3m: 1.5, pra: 35.4 },
    { id: 5, name: "Donovan Mitchell", team: "CLE", team_id: 1610612739, gp: 30, min: 32.5, pts: 24.8, reb: 4.6, ast: 4.9, fg3m: 3.8, pra: 34.3 },
    { id: 6, name: "RJ Barrett", team: "TOR", team_id: 1610612761, gp: 26, min: 33.6, pts: 22.7, reb: 6.4, ast: 5.8, fg3m: 1.9, pra: 34.9 },
  ]
};

export default function App() {
  const [tab, setTab] = useState('standings');
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [data, setData] = useState(null);
  const [isFallback, setIsFallback] = useState(false);
  const [confFilter, setConfFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('pts');
  const [search, setSearch] = useState('');
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem('bukover_watchlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('bukover_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    fetch('/nba_data.json')
      .then((res) => {
        if (!res.ok) throw new Error('Brak pliku');
        return res.json();
      })
      .then((json) => {
        if (json.standings && json.standings.length > 0) {
          setData({
            ...json,
            players: json.players && json.players.length > 0 ? json.players : FALLBACK_DATA.players
          });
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

  const toggleWatch = (player) => {
    setWatchlist((prev) => {
      const exists = prev.find((p) => p.id === player.id);
      if (exists) return prev.filter((p) => p.id !== player.id);
      return [{ ...player, note: '' }, ...prev];
    });
  };

  const updateNote = (id, note) => {
    setWatchlist((prev) => prev.map((p) => (p.id === id ? { ...p, note } : p)));
  };

  const getTeamAbbr = (teamId) => {
    const meta = (data?.teams_meta || []).find((m) => m.id === teamId);
    return meta ? meta.abbreviation : '';
  };

  const filteredPlayers = useMemo(() => {
    const list = data?.players || [];
    return [...list]
      .filter((p) => `${p.name} ${p.team}`.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => (b[sortBy] ?? 0) - (a[sortBy] ?? 0));
  }, [data, search, sortBy]);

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

  const teamRoster = useMemo(() => {
    if (!selectedTeam || !data?.players) return [];
    const abbr = getTeamAbbr(selectedTeam.team_id);
    return data.players
      .filter((p) => p.team_id === selectedTeam.team_id || (abbr && p.team === abbr))
      .sort((a, b) => (b[sortBy] ?? 0) - (a[sortBy] ?? 0));
  }, [selectedTeam, data, sortBy]);

  const teamRecentGames = useMemo(() => {
    if (!selectedTeam || !data?.recent_games) return [];
    const abbr = getTeamAbbr(selectedTeam.team_id);
    if (!abbr) return [];
    return data.recent_games.filter((g) => g.team_abbr === abbr).slice(0, 8);
  }, [selectedTeam, data]);

  if (!data) {
    return (
      <div style={{ minHeight: '100vh', background: '#0b1120', color: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, sans-serif' }}>
        <RefreshCw size={24} style={{ marginRight: 10 }} /> Ładowanie NBA BukOver...
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0b1120', color: '#f8fafc', fontFamily: 'system-ui, -apple-system, sans-serif', paddingBottom: 86 }}>
      {/* HEADER */}
      <header style={{ background: '#0f172a', borderBottom: '1px solid #1e293b', padding: '14px 16px', position: 'sticky', top: 0, zIndex: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: 680, margin: '0 auto' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, letterSpacing: -0.5 }}>
              NBA <span style={{ color: '#22c55e' }}>BukOver</span>
            </h1>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
              Sezon {data.season} • {data.players?.length || 0} graczy • {data.updated_at}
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
        {/* TEAM DETAIL VIEW */}
        {selectedTeam ? (
          <div>
            <button
              onClick={() => setSelectedTeam(null)}
              style={{
                display: 'flex', alignItems: 'center', gap: 4, background: '#1e293b', border: '1px solid #334155',
                color: '#f8fafc', borderRadius: 8, padding: '8px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer', marginBottom: 12
              }}
            >
              <ChevronLeft size={16} /> Wróć do tabeli
            </button>

            <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 14, marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>
                    {selectedTeam.city} {selectedTeam.name}
                  </h2>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                    {selectedTeam.conference === 'East' ? 'Wschód' : 'Zachód'} • Bilans: <strong style={{ color: '#f8fafc' }}>{selectedTeam.wins}-{selectedTeam.losses}</strong> ({(selectedTeam.win_pct * 100).toFixed(1)}%)
                  </div>
                </div>
                <span style={{
                  fontSize: 12, fontWeight: 800, padding: '4px 9px', borderRadius: 6,
                  background: String(selectedTeam.streak).startsWith('W') ? 'rgba(34,197,94,0.18)' : 'rgba(239,68,68,0.18)',
                  color: String(selectedTeam.streak).startsWith('W') ? '#4ade80' : '#f87171'
                }}>
                  {selectedTeam.streak}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, background: '#0f172a', padding: 10, borderRadius: 8, textAlign: 'center' }}>
                <div><div style={{ fontSize: 10, color: '#64748b' }}>DOM / WYJ</div><div style={{ fontSize: 12, fontWeight: 700 }}>{selectedTeam.home} / {selectedTeam.road}</div></div>
                <div><div style={{ fontSize: 10, color: '#64748b' }}>PPG</div><div style={{ fontSize: 13, fontWeight: 800, color: '#38bdf8' }}>{selectedTeam.ppg.toFixed(1)}</div></div>
                <div><div style={{ fontSize: 10, color: '#64748b' }}>OPP PPG</div><div style={{ fontSize: 13, fontWeight: 800, color: '#f59e0b' }}>{selectedTeam.opp_ppg.toFixed(1)}</div></div>
                <div><div style={{ fontSize: 10, color: '#64748b' }}>DIFF</div><div style={{ fontSize: 13, fontWeight: 800, color: selectedTeam.diff >= 0 ? '#4ade80' : '#f87171' }}>{selectedTeam.diff > 0 ? `+${selectedTeam.diff.toFixed(1)}` : selectedTeam.diff.toFixed(1)}</div></div>
              </div>
            </div>

            <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8, color: '#cbd5e1' }}>
              Skład drużyny ({teamRoster.length} zawodników)
            </div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 10, overflowX: 'auto' }}>
              {[
                { key: 'pts', label: 'PTS' }, { key: 'reb', label: 'REB' }, { key: 'ast', label: 'AST' },
                { key: 'fg3m', label: '3PM' }, { key: 'pra', label: 'PRA' }, { key: 'min', label: 'MIN' },
              ].map((s) => (
                <button
                  key={s.key}
                  onClick={() => setSortBy(s.key)}
                  style={{
                    flex: 1, minWidth: 48, padding: '6px', borderRadius: 8, border: '1px solid #334155',
                    background: sortBy === s.key ? '#22c55e' : '#1e293b',
                    color: sortBy === s.key ? '#052e16' : '#cbd5e1',
                    fontWeight: 800, fontSize: 10, cursor: 'pointer'
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
              {teamRoster.length === 0 ? (
                <div style={{ background: '#1e293b', borderRadius: 10, padding: 14, fontSize: 12, color: '#94a3b8', textAlign: 'center' }}>
                  Brak zawodników dla tej drużyny w aktualnym pliku JSON.
                </div>
              ) : (
                teamRoster.map((p) => {
                  const isSaved = watchlist.some((w) => w.id === p.id);
                  return (
                    <div key={p.id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 14 }}>{p.name}</div>
                          <div style={{ fontSize: 11, color: '#94a3b8' }}>{p.gp} meczów • {p.min} min</div>
                        </div>
                        <button
                          onClick={() => toggleWatch(p)}
                          style={{
                            background: isSaved ? 'rgba(250, 204, 21, 0.18)' : '#0f172a',
                            border: `1px solid ${isSaved ? '#facc15' : '#334155'}`,
                            color: isSaved ? '#facc15' : '#94a3b8',
                            borderRadius: 6, padding: '4px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, fontWeight: 700
                          }}
                        >
                          <Star size={12} fill={isSaved ? '#facc15' : 'none'} />
                          {isSaved ? 'OK' : 'Obserwuj'}
                        </button>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, background: '#0f172a', padding: 6, borderRadius: 6, textAlign: 'center' }}>
                        <div><div style={{ fontSize: 9, color: '#64748b' }}>PTS</div><div style={{ fontSize: 12, fontWeight: 800, color: sortBy === 'pts' ? '#22c55e' : '#f8fafc' }}>{p.pts}</div></div>
                        <div><div style={{ fontSize: 9, color: '#64748b' }}>REB</div><div style={{ fontSize: 12, fontWeight: 700, color: sortBy === 'reb' ? '#22c55e' : '#f8fafc' }}>{p.reb}</div></div>
                        <div><div style={{ fontSize: 9, color: '#64748b' }}>AST</div><div style={{ fontSize: 12, fontWeight: 700, color: sortBy === 'ast' ? '#22c55e' : '#f8fafc' }}>{p.ast}</div></div>
                        <div><div style={{ fontSize: 9, color: '#64748b' }}>3PM</div><div style={{ fontSize: 12, fontWeight: 700, color: sortBy === 'fg3m' ? '#22c55e' : '#38bdf8' }}>{p.fg3m}</div></div>
                        <div><div style={{ fontSize: 9, color: '#64748b' }}>PRA</div><div style={{ fontSize: 12, fontWeight: 800, color: sortBy === 'pra' ? '#22c55e' : '#f59e0b' }}>{p.pra}</div></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {teamRecentGames.length > 0 && (
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8, color: '#cbd5e1' }}>
                  Ostatnie mecze drużyny
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {teamRecentGames.map((g, i) => (
                    <div key={`${g.game_id}-${i}`} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{g.matchup}</div>
                        <div style={{ fontSize: 10, color: '#94a3b8' }}>{g.date} • REB: {g.reb} • AST: {g.ast} • 3PM: {g.fg3m}</div>
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 800, padding: '3px 7px', borderRadius: 6, background: g.wl === 'W' ? 'rgba(34,197,94,0.18)' : 'rgba(239,68,68,0.18)', color: g.wl === 'W' ? '#4ade80' : '#f87171' }}>
                        {g.wl} {g.pts}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            {tab !== 'watchlist' && (
              <div style={{ position: 'relative', marginBottom: 12 }}>
                <Search size={16} color="#64748b" style={{ position: 'absolute', left: 12, top: 12 }} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    tab === 'players'
                      ? 'Szukaj zawodnika lub klubu (np. Jokic, TOR)...'
                      : tab === 'standings'
                      ? 'Szukaj drużyny (kliknij, aby zobaczyć skład)...'
                      : 'Szukaj meczu lub skrótu (np. BOS, TOR)...'
                  }
                  style={{ width: '100%', boxSizing: 'border-box', background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '10px 12px 10px 36px', color: '#f8fafc', fontSize: 14, outline: 'none' }}
                />
              </div>
            )}

            {/* TAB: PLAYERS */}
            {tab === 'players' && (
              <div>
                <div style={{ display: 'flex', gap: 6, marginBottom: 12, overflowX: 'auto' }}>
                  {[
                    { key: 'pts', label: 'PTS' }, { key: 'reb', label: 'REB' }, { key: 'ast', label: 'AST' },
                    { key: 'fg3m', label: '3PM' }, { key: 'pra', label: 'PRA' }, { key: 'min', label: 'MIN' },
                  ].map((s) => (
                    <button
                      key={s.key}
                      onClick={() => setSortBy(s.key)}
                      style={{
                        flex: 1, minWidth: 52, padding: '8px 6px', borderRadius: 8, border: '1px solid #334155',
                        background: sortBy === s.key ? '#22c55e' : '#1e293b',
                        color: sortBy === s.key ? '#052e16' : '#cbd5e1',
                        fontWeight: 800, fontSize: 11, cursor: 'pointer'
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {filteredPlayers.map((p) => {
                    const isSaved = watchlist.some((w) => w.id === p.id);
                    return (
                      <div key={p.id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 15 }}>{p.name}</div>
                            <div style={{ fontSize: 11, color: '#94a3b8' }}>
                              {p.team} • {p.gp} meczów • {p.min} min/mecz
                            </div>
                          </div>
                          <button
                            onClick={() => toggleWatch(p)}
                            style={{
                              background: isSaved ? 'rgba(250, 204, 21, 0.18)' : '#0f172a',
                              border: `1px solid ${isSaved ? '#facc15' : '#334155'}`,
                              color: isSaved ? '#facc15' : '#94a3b8',
                              borderRadius: 8, padding: '6px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700
                            }}
                          >
                            <Star size={14} fill={isSaved ? '#facc15' : 'none'} />
                            {isSaved ? 'Zapisano' : 'Obserwuj'}
                          </button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6, background: '#0f172a', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                          <div><div style={{ fontSize: 10, color: '#64748b' }}>PTS</div><div style={{ fontSize: 13, fontWeight: 800, color: sortBy === 'pts' ? '#22c55e' : '#f8fafc' }}>{p.pts}</div></div>
                          <div><div style={{ fontSize: 10, color: '#64748b' }}>REB</div><div style={{ fontSize: 13, fontWeight: 700, color: sortBy === 'reb' ? '#22c55e' : '#f8fafc' }}>{p.reb}</div></div>
                          <div><div style={{ fontSize: 10, color: '#64748b' }}>AST</div><div style={{ fontSize: 13, fontWeight: 700, color: sortBy === 'ast' ? '#22c55e' : '#f8fafc' }}>{p.ast}</div></div>
                          <div><div style={{ fontSize: 10, color: '#64748b' }}>3PM</div><div style={{ fontSize: 13, fontWeight: 700, color: sortBy === 'fg3m' ? '#22c55e' : '#38bdf8' }}>{p.fg3m}</div></div>
                          <div><div style={{ fontSize: 10, color: '#64748b' }}>PRA</div><div style={{ fontSize: 13, fontWeight: 800, color: sortBy === 'pra' ? '#22c55e' : '#f59e0b' }}>{p.pra}</div></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB: STANDINGS */}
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
                    <div
                      key={t.team_id}
                      onClick={() => setSelectedTeam(t)}
                      style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 12, cursor: 'pointer' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 12, color: '#64748b', fontWeight: 700, width: 20 }}>#{idx + 1}</span>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 4 }}>
                              {t.city} {t.name} <ChevronRight size={15} color="#64748b" />
                            </div>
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

            {/* TAB: GAMES */}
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

            {/* TAB: WATCHLIST */}
            {tab === 'watchlist' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {watchlist.length === 0 ? (
                  <div style={{ background: '#1e293b', border: '1px dashed #334155', borderRadius: 12, padding: 24, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
                    Nie masz jeszcze żadnych obserwowanych zawodników. Kliknij gwiazdkę <strong>Obserwuj</strong> przy wybranym graczu, żeby dodać tu swoje typy i notatki.
                  </div>
                ) : (
                  watchlist.map((p) => (
                    <div key={p.id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 15 }}>{p.name} <span style={{ color: '#94a3b8', fontSize: 12 }}>({p.team})</span></div>
                          <div style={{ fontSize: 11, color: '#22c55e', fontWeight: 600 }}>
                            {p.pts} PTS • {p.reb} REB • {p.ast} AST • PRA {p.pra}
                          </div>
                        </div>
                        <button
                          onClick={() => toggleWatch(p)}
                          style={{ background: 'rgba(239,68,68,0.15)', border: 'none', color: '#f87171', borderRadius: 8, padding: 6, cursor: 'pointer' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={p.note || ''}
                        onChange={(e) => updateNote(p.id, e.target.value)}
                        placeholder="Twoja notatka (np. Over 24.5 pkt, limit minut...)"
                        style={{ width: '100%', boxSizing: 'border-box', background: '#0f172a', border: '1px solid #334155', borderRadius: 8, padding: '8px 10px', color: '#f8fafc', fontSize: 12, outline: 'none' }}
                      />
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* BOTTOM NAVIGATION */}
      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#0f172a', borderTop: '1px solid #1e293b', display: 'flex', justifyContent: 'space-around', padding: '10px 0 12px', zIndex: 30 }}>
        <button onClick={() => { setSelectedTeam(null); setTab('standings'); }} style={{ background: 'none', border: 'none', color: tab === 'standings' ? '#22c55e' : '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 600, cursor: 'pointer' }}>
          <TrendingUp size={19} /><span>Tabela</span>
        </button>
        <button onClick={() => { setSelectedTeam(null); setTab('players'); }} style={{ background: 'none', border: 'none', color: tab === 'players' ? '#22c55e' : '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 600, cursor: 'pointer' }}>
          <Users size={19} /><span>Zawodnicy</span>
        </button>
        <button onClick={() => { setSelectedTeam(null); setTab('games'); }} style={{ background: 'none', border: 'none', color: tab === 'games' ? '#22c55e' : '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 600, cursor: 'pointer' }}>
          <Calendar size={19} /><span>Mecze</span>
        </button>
        <button onClick={() => { setSelectedTeam(null); setTab('watchlist'); }} style={{ background: 'none', border: 'none', color: tab === 'watchlist' ? '#22c55e' : '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 600, cursor: 'pointer' }}>
          <Star size={19} /><span>Moje ({watchlist.length})</span>
        </button>
      </nav>
    </div>
  );
}