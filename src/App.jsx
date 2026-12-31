import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Search,
  RefreshCw,
  TrendingUp,
  Users,
  Star,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Swords,
  BarChart3,
  Flame,
  X,
  Zap,
} from 'lucide-react';

const FALLBACK_DATA = {
  updated_at: 'Dane podglądowe',
  season: '2026-27',
  today_date: '2026-12-31',
  today_games: [
    { game_id: 't1', visitor_team_id: 1610612761, home_team_id: 1610612738, status: '01:30 CET' },
    { game_id: 't2', visitor_team_id: 1610612743, home_team_id: 1610612760, status: '02:00 CET' },
  ],
  standings: [
    { team_id: 1610612738, city: 'Boston', name: 'Celtics', conference: 'East', wins: 24, losses: 7, win_pct: 0.774, home: '13-2', road: '11-5', l10: '8-2', streak: 'W4', ppg: 119.4, opp_ppg: 108.2, diff: 11.2 },
    { team_id: 1610612739, city: 'Cleveland', name: 'Cavaliers', conference: 'East', wins: 26, losses: 5, win_pct: 0.839, home: '15-1', road: '11-4', l10: '9-1', streak: 'W6', ppg: 121.1, opp_ppg: 109.8, diff: 11.3 },
    { team_id: 1610612760, city: 'Oklahoma City', name: 'Thunder', conference: 'West', wins: 25, losses: 5, win_pct: 0.833, home: '14-2', road: '11-3', l10: '9-1', streak: 'W5', ppg: 116.8, opp_ppg: 103.5, diff: 13.3 },
    { team_id: 1610612743, city: 'Denver', name: 'Nuggets', conference: 'West', wins: 19, losses: 11, win_pct: 0.633, home: '11-4', road: '8-7', l10: '7-3', streak: 'W2', ppg: 118.2, opp_ppg: 114.9, diff: 3.3 },
    { team_id: 1610612761, city: 'Toronto', name: 'Raptors', conference: 'East', wins: 12, losses: 19, win_pct: 0.387, home: '8-7', road: '4-12', l10: '4-6', streak: 'L1', ppg: 111.5, opp_ppg: 116.4, diff: -4.9 },
  ],
  teams_meta: [
    { id: 1610612738, abbreviation: 'BOS', full_name: 'Boston Celtics' },
    { id: 1610612739, abbreviation: 'CLE', full_name: 'Cleveland Cavaliers' },
    { id: 1610612760, abbreviation: 'OKC', full_name: 'Oklahoma City Thunder' },
    { id: 1610612743, abbreviation: 'DEN', full_name: 'Denver Nuggets' },
    { id: 1610612761, abbreviation: 'TOR', full_name: 'Toronto Raptors' },
  ],
  recent_games: [
    { game_id: '001', date: '2026-12-30', team_abbr: 'BOS', matchup: 'BOS vs. TOR', wl: 'W', pts: 124, reb: 46, ast: 29, fg3m: 18 },
    { game_id: '002', date: '2026-12-30', team_abbr: 'TOR', matchup: 'TOR @ BOS', wl: 'L', pts: 106, reb: 41, ast: 23, fg3m: 10 },
    { game_id: '003', date: '2026-12-29', team_abbr: 'DEN', matchup: 'DEN @ OKC', wl: 'L', pts: 111, reb: 43, ast: 26, fg3m: 11 },
    { game_id: '004', date: '2026-12-29', team_abbr: 'OKC', matchup: 'OKC vs. DEN', wl: 'W', pts: 119, reb: 45, ast: 27, fg3m: 15 },
  ],
  players: [
    { id: 1, name: 'Nikola Jokic', team: 'DEN', team_id: 1610612743, gp: 29, min: 36.4, pts: 30.2, reb: 13.1, ast: 9.8, fg3m: 2.1, pra: 53.1 },
    { id: 2, name: 'Shai Gilgeous-Alexander', team: 'OKC', team_id: 1610612760, gp: 30, min: 34.1, pts: 31.4, reb: 5.5, ast: 6.2, fg3m: 2.0, pra: 43.1 },
    { id: 3, name: 'Jayson Tatum', team: 'BOS', team_id: 1610612738, gp: 28, min: 36.2, pts: 28.5, reb: 8.9, ast: 5.6, fg3m: 3.7, pra: 43.0 },
    { id: 4, name: 'Scottie Barnes', team: 'TOR', team_id: 1610612761, gp: 25, min: 34.8, pts: 20.4, reb: 8.1, ast: 6.9, fg3m: 1.5, pra: 35.4 },
    { id: 5, name: 'Donovan Mitchell', team: 'CLE', team_id: 1610612739, gp: 30, min: 32.5, pts: 24.8, reb: 4.6, ast: 4.9, fg3m: 3.8, pra: 34.3 },
    { id: 6, name: 'RJ Barrett', team: 'TOR', team_id: 1610612761, gp: 26, min: 33.6, pts: 22.7, reb: 6.4, ast: 5.8, fg3m: 1.9, pra: 34.9 },
  ],
  player_logs: {
    '1': [
      { date: '12-29', opp: 'OKC', wl: 'L', pts: 34, reb: 14, ast: 10, fg3m: 2, pra: 58, min: 38 },
      { date: '12-27', opp: 'CLE', wl: 'W', pts: 29, reb: 12, ast: 9, fg3m: 1, pra: 50, min: 35 },
      { date: '12-25', opp: 'PHX', wl: 'W', pts: 27, reb: 15, ast: 11, fg3m: 3, pra: 53, min: 37 },
      { date: '12-22', opp: 'NOP', wl: 'W', pts: 31, reb: 11, ast: 8, fg3m: 2, pra: 50, min: 36 },
      { date: '12-20', opp: 'POR', wl: 'L', pts: 26, reb: 13, ast: 9, fg3m: 1, pra: 48, min: 35 },
      { date: '12-18', opp: 'SAC', wl: 'W', pts: 35, reb: 14, ast: 12, fg3m: 3, pra: 61, min: 39 },
      { date: '12-15', opp: 'LAC', wl: 'W', pts: 28, reb: 10, ast: 7, fg3m: 2, pra: 45, min: 34 },
      { date: '12-13', opp: 'WAS', wl: 'W', pts: 40, reb: 16, ast: 8, fg3m: 3, pra: 64, min: 36 },
      { date: '12-11', opp: 'ATL', wl: 'L', pts: 24, reb: 12, ast: 11, fg3m: 1, pra: 47, min: 37 },
      { date: '12-09', opp: 'CHI', wl: 'W', pts: 32, reb: 15, ast: 9, fg3m: 2, pra: 56, min: 36 },
    ],
  },
  injuries: {
    'scottie barnes': { status: 'GTD', detail: 'Ankle (dane podglądowe)' },
  },
};

const STAT_LABELS = {
  pts: 'PTS',
  reb: 'REB',
  ast: 'AST',
  fg3m: '3PM',
  pra: 'PRA',
  pr: 'P+R',
  pa: 'P+A',
  ra: 'R+A',
  min: 'MIN',
};

const getStatValue = (obj, stat) => {
  if (!obj) return 0;
  if (stat === 'pr') return Number(((obj.pts ?? 0) + (obj.reb ?? 0)).toFixed(1));
  if (stat === 'pa') return Number(((obj.pts ?? 0) + (obj.ast ?? 0)).toFixed(1));
  if (stat === 'ra') return Number(((obj.reb ?? 0) + (obj.ast ?? 0)).toFixed(1));
  if (stat === 'pra') {
    return obj.pra !== undefined
      ? Number(obj.pra)
      : Number(((obj.pts ?? 0) + (obj.reb ?? 0) + (obj.ast ?? 0)).toFixed(1));
  }
  return Number(obj[stat] ?? 0);
};

const getYesterdayStr = (todayStr) => {
  if (!todayStr) return null;
  const d = new Date(`${todayStr}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};

export default function App() {
  const [tab, setTab] = useState('games');
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [dailyStat, setDailyStat] = useState('pts');
  const [propStat, setPropStat] = useState('pts');
  const [propLine, setPropLine] = useState(20.5);
  const [propOdds, setPropOdds] = useState('1.85');
  const [awayTeamId, setAwayTeamId] = useState(null);
  const [homeTeamId, setHomeTeamId] = useState(null);
  const [showAllMatchupPlayers, setShowAllMatchupPlayers] = useState(false);
  const [data, setData] = useState(null);
  const [isFallback, setIsFallback] = useState(false);
  const [confFilter, setConfFilter] = useState('ALL');
  const [standingsSort, setStandingsSort] = useState('win_pct');
  const [sortBy, setSortBy] = useState('pts');
  const [hotOnly, setHotOnly] = useState(false);
  const [search, setSearch] = useState('');

  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem('bukover_watchlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [coupons, setCoupons] = useState(() => {
    try {
      const saved = localStorage.getItem('bukover_coupons');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [newCouponTitle, setNewCouponTitle] = useState('');
  const [newCouponStake, setNewCouponStake] = useState('');
  const [newCouponOdds, setNewCouponOdds] = useState('');
  const [showCouponForm, setShowCouponForm] = useState(false);

  useEffect(() => {
    localStorage.setItem('bukover_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem('bukover_coupons', JSON.stringify(coupons));
  }, [coupons]);

  useEffect(() => {
    fetch('/nba_data.json')
      .then((res) => {
        if (!res.ok) throw new Error('Brak pliku');
        return res.json();
      })
      .then((json) => {
        if (json.standings && json.standings.length > 0) {
          const loaded = {
            ...json,
            players: json.players && json.players.length > 0 ? json.players : FALLBACK_DATA.players,
            today_games: json.today_games || [],
            player_logs: json.player_logs || {},
            injuries: json.injuries || {},
          };
          setData(loaded);
          if (loaded.today_games.length > 0) {
            setAwayTeamId(loaded.today_games[0].visitor_team_id);
            setHomeTeamId(loaded.today_games[0].home_team_id);
          } else if (loaded.standings.length >= 2) {
            setAwayTeamId(loaded.standings[0].team_id);
            setHomeTeamId(loaded.standings[1].team_id);
          }
          setIsFallback(false);
        } else {
          setData(FALLBACK_DATA);
          setAwayTeamId(FALLBACK_DATA.today_games[0].visitor_team_id);
          setHomeTeamId(FALLBACK_DATA.today_games[0].home_team_id);
          setIsFallback(true);
        }
      })
      .catch(() => {
        setData(FALLBACK_DATA);
        setAwayTeamId(FALLBACK_DATA.today_games[0].visitor_team_id);
        setHomeTeamId(FALLBACK_DATA.today_games[0].home_team_id);
        setIsFallback(true);
      });
  }, []);

  const addCoupon = (e) => {
    e.preventDefault();
    if (!newCouponTitle.trim()) return;
    setCoupons((prev) => [
      {
        id: Date.now(),
        title: newCouponTitle.trim(),
        stake: newCouponStake,
        odds: newCouponOdds,
        result: 'pending',
        date: new Date().toLocaleDateString('pl-PL'),
      },
      ...prev,
    ]);
    setNewCouponTitle('');
    setNewCouponStake('');
    setNewCouponOdds('');
    setShowCouponForm(false);
  };

  const updateCoupon = (id, field, value) => {
    setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const removeCoupon = (id) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  };

  const getInjury = (name) => {
    if (!name || !data?.injuries) return null;
    return data.injuries[name.trim().toLowerCase()] || null;
  };

  const renderInjuryBadge = (name) => {
    const inj = getInjury(name);
    if (!inj) return null;
    const isOut = inj.status === 'OUT';
    return (
      <span
        title={inj.detail || inj.status}
        style={{
          fontSize: 9,
          fontWeight: 900,
          padding: '2px 5px',
          borderRadius: 4,
          background: isOut ? 'rgba(239, 68, 68, 0.22)' : 'rgba(245, 158, 11, 0.22)',
          color: isOut ? '#f87171' : '#fbbf24',
          border: `1px solid ${isOut ? 'rgba(239,68,68,0.4)' : 'rgba(245,158,11,0.4)'}`,
          marginLeft: 4,
          flexShrink: 0,
        }}
      >
        {inj.status}
      </span>
    );
  };

  const getL5Delta = (player, statKey = 'pts') => {
    const logs = data?.player_logs?.[String(player.id)] || [];
    if (logs.length < 3) return null;
    const last5 = logs.slice(0, 5);
    const avg5 = last5.reduce((sum, g) => sum + getStatValue(g, statKey), 0) / last5.length;
    const seasonAvg = getStatValue(player, statKey);
    return Number((avg5 - seasonAvg).toFixed(1));
  };

  const getTeamById = (teamId) => (data?.standings || []).find((t) => t.team_id === Number(teamId));

  const getTeamAbbr = (teamId) => {
    const meta = (data?.teams_meta || []).find((m) => m.id === Number(teamId));
    return meta ? meta.abbreviation : '';
  };

  const b2bTeams = useMemo(() => {
    const set = new Set();
    const yesterday = getYesterdayStr(data?.today_date);
    if (!yesterday || !data?.recent_games) return set;
    data.recent_games.forEach((g) => {
      if (g.date === yesterday && g.team_abbr) {
        set.add(g.team_abbr);
      }
    });
    return set;
  }, [data]);

  const isTeamB2B = (teamId) => {
    const abbr = getTeamAbbr(teamId);
    return abbr ? b2bTeams.has(abbr) : false;
  };

  const renderB2BBadge = (teamId) => {
    if (!isTeamB2B(teamId)) return null;
    return (
      <span
        title="Drużyna gra drugi mecz z rzędu (Back-to-Back)"
        style={{
          fontSize: 9,
          fontWeight: 900,
          padding: '1px 4px',
          borderRadius: 4,
          background: 'rgba(249, 115, 22, 0.2)',
          color: '#fb923c',
          border: '1px solid rgba(249, 115, 22, 0.4)',
          marginLeft: 4,
        }}
      >
        B2B
      </span>
    );
  };

  const getTeamPlayers = (teamId, limit = null) => {
    if (!data?.players || !teamId) return [];
    const abbr = getTeamAbbr(teamId);
    const list = [...data.players]
      .filter((p) => p.team_id === Number(teamId) || (abbr && p.team === abbr))
      .sort((a, b) => b.pts - a.pts);
    return limit ? list.slice(0, limit) : list;
  };

  const dailyPicks = useMemo(() => {
    if (!data?.today_games?.length || !data?.players?.length) return [];
    const picks = [];
    const deltaThreshold = dailyStat === 'pts' || dailyStat === 'pra' || dailyStat === 'pr' || dailyStat === 'pa' ? 1.5 : 0.6;
    const smallThreshold = 0;

    data.today_games.forEach((g) => {
      const away = getTeamById(g.visitor_team_id);
      const home = getTeamById(g.home_team_id);
      if (!away || !home) return;

      const checkSide = (players, opp, isOppB2B) => {
        players.slice(0, 4).forEach((p) => {
          if (getInjury(p.name)?.status === 'OUT') return;
          const delta = getL5Delta(p, dailyStat);
          const weakDef = opp.opp_ppg >= 115;
          let score = 0;
          const reasons = [];

          if (delta !== null && delta >= deltaThreshold) {
            score += 2;
            reasons.push(`Forma L5 +${delta}`);
          } else if (delta !== null && delta > smallThreshold) {
            score += 1;
            reasons.push(`L5 +${delta}`);
          }
          if (weakDef) {
            score += 2;
            reasons.push(`Słaba obrona rywala (${opp.opp_ppg.toFixed(1)})`);
          }
          if (isOppB2B) {
            score += 1;
            reasons.push(`Rywal w B2B`);
          }

          if (score >= 2) {
            picks.push({
              player: p,
              oppAbbr: getTeamAbbr(opp.team_id) || opp.name,
              val: getStatValue(p, dailyStat),
              score,
              reasons,
              delta,
            });
          }
        });
      };

      checkSide(getTeamPlayers(g.visitor_team_id, 4), home, isTeamB2B(g.home_team_id));
      checkSide(getTeamPlayers(g.home_team_id, 4), away, isTeamB2B(g.visitor_team_id));
    });

    return picks.sort((a, b) => b.score - a.score || (b.delta ?? 0) - (a.delta ?? 0)).slice(0, 6);
  }, [data, b2bTeams, dailyStat]);

  const getMatchupTips = (away, home, projTotal, awayTop, homeTop) => {
    if (!away || !home) return [];
    const tips = [];

    if (isTeamB2B(away.team_id)) {
      tips.push({
        type: 'warn',
        text: `${away.name} grają Back-to-Back (mecz wczoraj) — większe zmęczenie gości, możliwa gorsza obrona w 4Q.`,
      });
    }
    if (isTeamB2B(home.team_id)) {
      tips.push({
        type: 'warn',
        text: `${home.name} grają Back-to-Back (mecz wczoraj) — większe zmęczenie gospodarzy, możliwy odpoczynek weteranów.`,
      });
    }

    if (projTotal >= 232) {
      tips.push({
        type: 'over',
        text: `Wysokie tempo: szacowana suma to aż ${projTotal.toFixed(1)} pkt — warto szukać linii Over.`,
      });
    } else if (projTotal <= 214) {
      tips.push({
        type: 'under',
        text: `Defensywne starcie: szacowana suma to tylko ${projTotal.toFixed(1)} pkt — ostrożnie z wysokimi Overami.`,
      });
    }

    const diffGap = Math.abs(away.diff - home.diff);
    if (diffGap >= 10) {
      const fav = away.diff > home.diff ? away.name : home.name;
      tips.push({
        type: 'warn',
        text: `Duża różnica klasy (${fav} ma wyraźną przewagę w DIFF) — ryzyko blowoutu i krótszych minut liderów w 4Q.`,
      });
    } else if (diffGap <= 3.5) {
      tips.push({
        type: 'good',
        text: `Wyrównane zestawienie (zbliżone DIFF) — liderzy powinni zagrać pełne minuty do końca.`,
      });
    }

    if (home.opp_ppg >= 116) {
      tips.push({
        type: 'over',
        text: `Słaba obrona gospodarzy (${home.opp_ppg.toFixed(1)} traconych pkt/mecz) — sprzyja punktom liderów gości.`,
      });
    }
    if (away.opp_ppg >= 116) {
      tips.push({
        type: 'over',
        text: `Słaba obrona gości (${away.opp_ppg.toFixed(1)} traconych pkt/mecz) — sprzyja punktom liderów gospodarzy.`,
      });
    }

    const outAway = awayTop.filter((p) => getInjury(p.name)?.status === 'OUT');
    const outHome = homeTop.filter((p) => getInjury(p.name)?.status === 'OUT');
    outAway.forEach((p) => {
      tips.push({
        type: 'warn',
        text: `OUT u gości: ${p.name} (${p.pts} PTS) — więcej rzutów i minut przejmą pozostali liderzy ${away.name}.`,
      });
    });
    outHome.forEach((p) => {
      tips.push({
        type: 'warn',
        text: `OUT u gospodarzy: ${p.name} (${p.pts} PTS) — więcej rzutów i minut przejmą pozostali liderzy ${home.name}.`,
      });
    });

    return tips;
  };

  const openPlayer = (player, initialStat = 'pts') => {
    setSelectedPlayer(player);
    const stat = initialStat === 'min' ? 'pts' : initialStat;
    setPropStat(stat);
    const avg = getStatValue(player, stat);
    setPropLine(Math.max(0.5, Math.floor(avg) + 0.5));
  };

  const changePropStat = (stat) => {
    setPropStat(stat);
    if (selectedPlayer) {
      const avg = getStatValue(selectedPlayer, stat);
      setPropLine(Math.max(0.5, Math.floor(avg) + 0.5));
    }
  };

  const toggleWatch = (player, e) => {
    if (e) e.stopPropagation();
    setWatchlist((prev) => {
      const exists = prev.find((p) => p.id === player.id);
      if (exists) return prev.filter((p) => p.id !== player.id);
      return [{ ...player, note: '', stake: '', odds: '', result: 'pending' }, ...prev];
    });
  };

  const updateWatchItem = (id, field, value) => {
    setWatchlist((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const trackerStats = useMemo(() => {
    let won = 0;
    let lost = 0;
    let staked = 0;
    let profit = 0;
    const processItem = (item) => {
      const s = parseFloat(String(item.stake || '').replace(',', '.')) || 0;
      const o = parseFloat(String(item.odds || '').replace(',', '.')) || 0;
      if (item.result === 'W') {
        won += 1;
        if (s > 0 && o > 1) {
          staked += s;
          profit += s * (o - 1);
        }
      } else if (item.result === 'L') {
        lost += 1;
        if (s > 0) {
          staked += s;
          profit -= s;
        }
      }
    };
    watchlist.forEach(processItem);
    coupons.forEach(processItem);
    const settled = won + lost;
    const winRate = settled > 0 ? Math.round((won / settled) * 100) : 0;
    const roi = staked > 0 ? Math.round((profit / staked) * 100) : 0;
    return { won, lost, settled, winRate, profit, roi };
  }, [watchlist, coupons]);

  const filteredPlayers = useMemo(() => {
    const statKey = sortBy === 'min' ? 'pts' : sortBy;
    const list = (data?.players || []).filter((p) =>
      `${p.name} ${p.team}`.toLowerCase().includes(search.toLowerCase())
    );
    if (hotOnly) {
      return [...list]
        .map((p) => ({ ...p, l5Delta: getL5Delta(p, statKey) }))
        .filter((p) => p.l5Delta !== null && p.l5Delta > 0)
        .sort((a, b) => b.l5Delta - a.l5Delta);
    }
    return [...list].sort((a, b) => getStatValue(b, sortBy) - getStatValue(a, sortBy));
  }, [data, search, sortBy, hotOnly]);

  const filteredStandings = useMemo(() => {
    if (!data?.standings) return [];
    const base = data.standings
      .filter((t) => confFilter === 'ALL' || t.conference.toUpperCase() === confFilter)
      .filter((t) => `${t.city} ${t.name}`.toLowerCase().includes(search.toLowerCase()));
    if (standingsSort === 'opp_ppg') return [...base].sort((a, b) => b.opp_ppg - a.opp_ppg);
    if (standingsSort === 'ppg') return [...base].sort((a, b) => b.ppg - a.ppg);
    return [...base].sort((a, b) => b.win_pct - a.win_pct);
  }, [data, confFilter, search, standingsSort]);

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
      .sort((a, b) => getStatValue(b, sortBy) - getStatValue(a, sortBy));
  }, [selectedTeam, data, sortBy]);

  const teamRecentGames = useMemo(() => {
    if (!selectedTeam || !data?.recent_games) return [];
    const abbr = getTeamAbbr(selectedTeam.team_id);
    if (!abbr) return [];
    return data.recent_games.filter((g) => g.team_abbr === abbr).slice(0, 8);
  }, [selectedTeam, data]);

  const playerLogs = useMemo(() => {
    if (!selectedPlayer || !data?.player_logs) return [];
    return data.player_logs[String(selectedPlayer.id)] || [];
  }, [selectedPlayer, data]);

  const hitRateStats = useMemo(() => {
    const calc = (slice) => {
      if (!slice.length) return { hits: 0, total: 0, pct: 0 };
      const hits = slice.filter((g) => getStatValue(g, propStat) > propLine).length;
      return { hits, total: slice.length, pct: Math.round((hits / slice.length) * 100) };
    };
    return {
      l5: calc(playerLogs.slice(0, 5)),
      l10: calc(playerLogs.slice(0, 10)),
      l15: calc(playerLogs.slice(0, 15)),
    };
  }, [playerLogs, propStat, propLine]);

  const impliedProb = useMemo(() => {
    const num = parseFloat(String(propOdds).replace(',', '.'));
    if (!num || num <= 1) return null;
    return Math.round((1 / num) * 100);
  }, [propOdds]);

  const maxLogVal = useMemo(() => {
    const vals = playerLogs.map((g) => getStatValue(g, propStat));
    return Math.max(propLine * 1.25, ...vals, 5);
  }, [playerLogs, propStat, propLine]);

  const awayTeam = getTeamById(awayTeamId);
  const homeTeam = getTeamById(homeTeamId);
  const projectedAwayPts = awayTeam && homeTeam ? (awayTeam.ppg + homeTeam.opp_ppg) / 2 : 0;
  const projectedHomePts = awayTeam && homeTeam ? (homeTeam.ppg + awayTeam.opp_ppg) / 2 : 0;
  const projectedTotal = projectedAwayPts + projectedHomePts;
  const awayLeaders = getTeamPlayers(awayTeamId, 3);
  const homeLeaders = getTeamPlayers(homeTeamId, 3);
  const awayMatchupList = getTeamPlayers(awayTeamId, showAllMatchupPlayers ? null : 3);
  const homeMatchupList = getTeamPlayers(homeTeamId, showAllMatchupPlayers ? null : 3);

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
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img
              src="/icon.png"
              alt="NBA BukOver"
              style={{ width: 38, height: 38, borderRadius: 10, border: '1px solid #1e293b', objectFit: 'cover' }}
            />
            <div>
              <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, letterSpacing: -0.5 }}>
                NBA <span style={{ color: '#22c55e' }}>BukOver</span>
              </h1>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2, display: 'flex', alignItems: 'center', gap: 5 }}>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: isFallback ? '#f59e0b' : '#22c55e',
                    display: 'inline-block',
                  }}
                />
                Sezon {data.season} • {data.players?.length || 0} graczy • {data.updated_at}
              </div>
            </div>
          </div>
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              padding: '4px 8px',
              borderRadius: 999,
              background: isFallback ? 'rgba(245, 158, 11, 0.15)' : 'rgba(34, 197, 94, 0.15)',
              color: isFallback ? '#fbbf24' : '#4ade80',
              border: `1px solid ${isFallback ? 'rgba(245, 158, 11, 0.3)' : 'rgba(34, 197, 94, 0.3)'}`,
            }}
          >
            {isFallback ? 'TRYB DEMO' : 'LIVE JSON'}
          </span>
        </div>
      </header>

      <main style={{ maxWidth: 680, margin: '0 auto', padding: '14px 12px' }}>
        {/* PLAYER HIT RATE VIEW */}
        {selectedPlayer ? (
          <div>
            <button
              onClick={() => setSelectedPlayer(null)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                background: '#1e293b',
                border: '1px solid #334155',
                color: '#f8fafc',
                borderRadius: 8,
                padding: '8px 12px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                marginBottom: 12,
              }}
            >
              <ChevronLeft size={16} /> Wróć
            </button>

            <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 14, marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
                    {selectedPlayer.name} {renderInjuryBadge(selectedPlayer.name)}
                  </h2>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                    {selectedPlayer.team} • {selectedPlayer.gp} meczów • {selectedPlayer.min} min/mecz
                  </div>
                  {getInjury(selectedPlayer.name)?.detail && (
                    <div style={{ fontSize: 11, color: '#fbbf24', marginTop: 3 }}>
                      Raport: {getInjury(selectedPlayer.name).detail}
                    </div>
                  )}
                </div>
                <button
                  onClick={(e) => toggleWatch(selectedPlayer, e)}
                  style={{
                    background: watchlist.some((w) => w.id === selectedPlayer.id) ? 'rgba(250, 204, 21, 0.18)' : '#0f172a',
                    border: `1px solid ${watchlist.some((w) => w.id === selectedPlayer.id) ? '#facc15' : '#334155'}`,
                    color: watchlist.some((w) => w.id === selectedPlayer.id) ? '#facc15' : '#94a3b8',
                    borderRadius: 8,
                    padding: '6px 10px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  <Star size={14} fill={watchlist.some((w) => w.id === selectedPlayer.id) ? '#facc15' : 'none'} />
                  {watchlist.some((w) => w.id === selectedPlayer.id) ? 'Zapisano' : 'Obserwuj'}
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, background: '#0f172a', padding: 8, borderRadius: 8, textAlign: 'center', marginBottom: 10 }}>
                <div><div style={{ fontSize: 9, color: '#64748b' }}>PTS</div><div style={{ fontSize: 13, fontWeight: 800, color: propStat === 'pts' ? '#22c55e' : '#f8fafc' }}>{selectedPlayer.pts}</div></div>
                <div><div style={{ fontSize: 9, color: '#64748b' }}>REB</div><div style={{ fontSize: 13, fontWeight: 700, color: propStat === 'reb' ? '#22c55e' : '#f8fafc' }}>{selectedPlayer.reb}</div></div>
                <div><div style={{ fontSize: 9, color: '#64748b' }}>AST</div><div style={{ fontSize: 13, fontWeight: 700, color: propStat === 'ast' ? '#22c55e' : '#f8fafc' }}>{selectedPlayer.ast}</div></div>
                <div><div style={{ fontSize: 9, color: '#64748b' }}>3PM</div><div style={{ fontSize: 13, fontWeight: 700, color: propStat === 'fg3m' ? '#22c55e' : '#38bdf8' }}>{selectedPlayer.fg3m}</div></div>
                <div><div style={{ fontSize: 9, color: '#64748b' }}>PRA</div><div style={{ fontSize: 13, fontWeight: 800, color: propStat === 'pra' ? '#22c55e' : '#f59e0b' }}>{getStatValue(selectedPlayer, 'pra')}</div></div>
                <div><div style={{ fontSize: 9, color: '#64748b' }}>P+R</div><div style={{ fontSize: 13, fontWeight: 700, color: propStat === 'pr' ? '#22c55e' : '#cbd5e1' }}>{getStatValue(selectedPlayer, 'pr')}</div></div>
                <div><div style={{ fontSize: 9, color: '#64748b' }}>P+A</div><div style={{ fontSize: 13, fontWeight: 700, color: propStat === 'pa' ? '#22c55e' : '#cbd5e1' }}>{getStatValue(selectedPlayer, 'pa')}</div></div>
                <div><div style={{ fontSize: 9, color: '#64748b' }}>R+A</div><div style={{ fontSize: 13, fontWeight: 700, color: propStat === 'ra' ? '#22c55e' : '#cbd5e1' }}>{getStatValue(selectedPlayer, 'ra')}</div></div>
              </div>

              <div style={{ display: 'flex', gap: 5, marginBottom: 12, overflowX: 'auto' }}>
                {['pts', 'reb', 'ast', 'fg3m', 'pra', 'pr', 'pa', 'ra'].map((st) => (
                  <button
                    key={st}
                    onClick={() => changePropStat(st)}
                    style={{
                      flex: 1,
                      minWidth: 42,
                      padding: '7px 4px',
                      borderRadius: 8,
                      border: '1px solid #334155',
                      background: propStat === st ? '#22c55e' : '#0f172a',
                      color: propStat === st ? '#052e16' : '#cbd5e1',
                      fontWeight: 800,
                      fontSize: 10,
                      cursor: 'pointer',
                    }}
                  >
                    {STAT_LABELS[st]}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#0f172a', borderRadius: 10, padding: '8px 12px', marginBottom: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8' }}>Linia ({STAT_LABELS[propStat]}):</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button onClick={() => setPropLine((l) => Math.max(0.5, Number((l - 0.5).toFixed(1))))} style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #334155', background: '#1e293b', color: '#f8fafc', fontWeight: 800, cursor: 'pointer' }}>-</button>
                  <input type="number" step="0.5" value={propLine} onChange={(e) => setPropLine(parseFloat(e.target.value) || 0)} style={{ width: 58, textAlign: 'center', background: '#1e293b', border: '1px solid #22c55e', borderRadius: 6, padding: '5px', color: '#22c55e', fontWeight: 900, fontSize: 15, outline: 'none' }} />
                  <button onClick={() => setPropLine((l) => Number((l + 0.5).toFixed(1)))} style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #334155', background: '#1e293b', color: '#f8fafc', fontWeight: 800, cursor: 'pointer' }}>+</button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#0f172a', borderRadius: 10, padding: '8px 12px', marginBottom: 12, border: '1px solid #1e293b' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700 }}>Kurs:</span>
                  <input
                    type="text"
                    value={propOdds}
                    onChange={(e) => setPropOdds(e.target.value)}
                    placeholder="1.85"
                    style={{ width: 54, textAlign: 'center', background: '#1e293b', border: '1px solid #334155', borderRadius: 6, padding: '4px', color: '#f8fafc', fontWeight: 800, fontSize: 13, outline: 'none' }}
                  />
                </div>
                {impliedProb !== null && hitRateStats.l10.total > 0 ? (
                  <div style={{ fontSize: 11, fontWeight: 800, color: hitRateStats.l10.pct >= impliedProb ? '#4ade80' : '#f87171' }}>
                    {hitRateStats.l10.pct >= impliedProb ? '+VALUE' : 'BRAK VALUE'} ({hitRateStats.l10.pct}% vs {impliedProb}%)
                  </div>
                ) : (
                  <div style={{ fontSize: 10, color: '#64748b' }}>Wpisz kurs (np. 1.85)</div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
                {[
                  { label: 'L5', s: hitRateStats.l5 },
                  { label: 'L10', s: hitRateStats.l10 },
                  { label: 'L15', s: hitRateStats.l15 },
                ].map(({ label, s }) => (
                  <div key={label} style={{ background: '#0f172a', borderRadius: 10, padding: '8px 6px', textAlign: 'center', border: '1px solid #1e293b' }}>
                    <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 700 }}>{label} HIT RATE</div>
                    <div style={{ fontSize: 19, fontWeight: 900, color: s.total === 0 ? '#64748b' : s.pct >= 60 ? '#4ade80' : s.pct <= 40 ? '#f87171' : '#fbbf24' }}>
                      {s.total === 0 ? '-' : `${s.pct}%`}
                    </div>
                    <div style={{ fontSize: 10, color: '#64748b' }}>{s.hits}/{s.total} meczów</div>
                  </div>
                ))}
              </div>

              {playerLogs.length === 0 ? (
                <div style={{ background: '#0f172a', borderRadius: 10, padding: 18, textAlign: 'center', color: '#94a3b8', fontSize: 12 }}>
                  Brak zapisanych game logów dla tego zawodnika w pliku <code>nba_data.json</code>.
                </div>
              ) : (
                <div style={{ background: '#0f172a', borderRadius: 10, padding: '14px 10px 8px', position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: '#94a3b8', marginBottom: 12 }}>
                    <BarChart3 size={14} color="#22c55e" /> Ostatnie {playerLogs.length} meczów ({STAT_LABELS[propStat]})
                  </div>
                  <div style={{ position: 'relative', height: 150, display: 'flex', alignItems: 'flex-end', gap: 4, paddingBottom: 22 }}>
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: `${22 + Math.min(100, (propLine / maxLogVal) * 100) * 1.1}px`, borderTop: '2px dashed #facc15', zIndex: 2, pointerEvents: 'none' }}>
                      <span style={{ position: 'absolute', right: 0, top: -15, fontSize: 9, fontWeight: 800, background: '#facc15', color: '#0f172a', padding: '1px 4px', borderRadius: 3 }}>{propLine}</span>
                    </div>

                    {[...playerLogs].reverse().map((g, i) => {
                      const val = getStatValue(g, propStat);
                      const isOver = val > propLine;
                      const barHeight = Math.max(4, Math.min(115, (val / maxLogVal) * 115));
                      return (
                        <div key={`${g.date}-${i}`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', zIndex: 1 }}>
                          <div style={{ fontSize: 9, fontWeight: 800, color: isOver ? '#4ade80' : '#f87171', marginBottom: 2 }}>{val}</div>
                          <div style={{ width: '100%', maxWidth: 26, height: `${barHeight}px`, borderRadius: '4px 4px 0 0', background: isOver ? '#22c55e' : '#ef4444' }} />
                          <div style={{ fontSize: 8, color: '#94a3b8', marginTop: 4, position: 'absolute', bottom: -18, whiteSpace: 'nowrap' }}>{g.opp}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {playerLogs.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#cbd5e1' }}>Historia meczów</div>
                {playerLogs.map((g, i) => {
                  const val = getStatValue(g, propStat);
                  const isOver = val > propLine;
                  return (
                    <div key={`${g.date}-${i}`} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>
                          {g.date} • vs {g.opp} <span style={{ fontSize: 11, color: g.wl === 'W' ? '#4ade80' : '#f87171' }}>({g.wl})</span>
                        </div>
                        <div style={{ fontSize: 10, color: '#94a3b8' }}>MIN {g.min} • PTS {g.pts} • REB {g.reb} • AST {g.ast} • 3PM {g.fg3m}</div>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 900, padding: '3px 8px', borderRadius: 6, background: isOver ? 'rgba(34,197,94,0.18)' : 'rgba(239,68,68,0.18)', color: isOver ? '#4ade80' : '#f87171' }}>
                        {val} {isOver ? 'OVER' : 'UNDER'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : selectedTeam ? (
          /* TEAM DETAIL VIEW */
          <div>
            <button onClick={() => setSelectedTeam(null)} style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#1e293b', border: '1px solid #334155', color: '#f8fafc', borderRadius: 8, padding: '8px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer', marginBottom: 12 }}>
              <ChevronLeft size={16} /> Wróć do tabeli
            </button>

            <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 14, marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, display: 'flex', alignItems: 'center' }}>
                    {selectedTeam.city} {selectedTeam.name} {renderB2BBadge(selectedTeam.team_id)}
                  </h2>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                    {selectedTeam.conference === 'East' ? 'Wschód' : 'Zachód'} • Bilans: <strong style={{ color: '#f8fafc' }}>{selectedTeam.wins}-{selectedTeam.losses}</strong> ({(selectedTeam.win_pct * 100).toFixed(1)}%)
                  </div>
                </div>
                <span style={{ fontSize: 12, fontWeight: 800, padding: '4px 9px', borderRadius: 6, background: String(selectedTeam.streak).startsWith('W') ? 'rgba(34,197,94,0.18)' : 'rgba(239,68,68,0.18)', color: String(selectedTeam.streak).startsWith('W') ? '#4ade80' : '#f87171' }}>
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
              Skład drużyny ({teamRoster.length} zawodników) — kliknij gracza dla Hit Rate
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
              {teamRoster.map((p) => {
                const isSaved = watchlist.some((w) => w.id === p.id);
                return (
                  <div key={p.id} onClick={() => openPlayer(p, sortBy)} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: 10, cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                          {p.name} {renderInjuryBadge(p.name)} <ChevronRight size={14} color="#64748b" />
                        </div>
                        <div style={{ fontSize: 11, color: '#94a3b8' }}>{p.gp} meczów • {p.min} min</div>
                      </div>
                      <button onClick={(e) => toggleWatch(p, e)} style={{ background: isSaved ? 'rgba(250, 204, 21, 0.18)' : '#0f172a', border: `1px solid ${isSaved ? '#facc15' : '#334155'}`, color: isSaved ? '#facc15' : '#94a3b8', borderRadius: 6, padding: '4px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, fontWeight: 700 }}>
                        <Star size={12} fill={isSaved ? '#facc15' : 'none'} />
                        {isSaved ? 'OK' : 'Obserwuj'}
                      </button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, background: '#0f172a', padding: 6, borderRadius: 6, textAlign: 'center' }}>
                      <div><div style={{ fontSize: 9, color: '#64748b' }}>PTS</div><div style={{ fontSize: 12, fontWeight: 800 }}>{p.pts}</div></div>
                      <div><div style={{ fontSize: 9, color: '#64748b' }}>REB</div><div style={{ fontSize: 12, fontWeight: 700 }}>{p.reb}</div></div>
                      <div><div style={{ fontSize: 9, color: '#64748b' }}>AST</div><div style={{ fontSize: 12, fontWeight: 700 }}>{p.ast}</div></div>
                      <div><div style={{ fontSize: 9, color: '#64748b' }}>3PM</div><div style={{ fontSize: 12, fontWeight: 700, color: '#38bdf8' }}>{p.fg3m}</div></div>
                      <div><div style={{ fontSize: 9, color: '#64748b' }}>PRA</div><div style={{ fontSize: 12, fontWeight: 800, color: '#f59e0b' }}>{getStatValue(p, 'pra')}</div></div>
                    </div>
                  </div>
                );
              })}
            </div>

            {teamRecentGames.length > 0 && (
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8, color: '#cbd5e1' }}>Ostatnie mecze drużyny</div>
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
            {tab !== 'watchlist' && tab !== 'games' && (
              <div style={{ position: 'relative', marginBottom: 12 }}>
                <Search size={16} color="#64748b" style={{ position: 'absolute', left: 12, top: 12 }} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={tab === 'players' ? 'Szukaj zawodnika lub klubu (np. Jokic, TOR)...' : 'Szukaj drużyny (kliknij, aby zobaczyć skład)...'}
                  style={{ width: '100%', boxSizing: 'border-box', background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '10px 34px 10px 36px', color: '#f8fafc', fontSize: 14, outline: 'none' }}
                />
                {search && (
                  <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 8, top: 8, background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 4 }}>
                    <X size={16} />
                  </button>
                )}
              </div>
            )}

            {/* TAB: GAMES + DAILY PICKS + H2H MATCHUP */}
            {tab === 'games' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ background: 'linear-gradient(135deg, rgba(34,197,94,0.10), rgba(245,158,11,0.08))', border: '1px solid #334155', borderRadius: 14, padding: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800, color: '#fbbf24', marginBottom: 8, textTransform: 'uppercase' }}>
                    <Zap size={15} /> Overy dnia (Skaner)
                  </div>

                  {/* PRZEŁĄCZNIK KATEGORII */}
                  <div style={{ display: 'flex', gap: 5, marginBottom: 10, overflowX: 'auto', paddingBottom: 2 }}>
                    {['pts', 'reb', 'ast', 'fg3m', 'pra', 'pr', 'pa', 'ra'].map((st) => (
                      <button
                        key={st}
                        onClick={() => setDailyStat(st)}
                        style={{
                          flex: 1,
                          minWidth: 42,
                          padding: '6px 4px',
                          borderRadius: 7,
                          border: '1px solid #334155',
                          background: dailyStat === st ? '#22c55e' : '#0f172a',
                          color: dailyStat === st ? '#052e16' : '#cbd5e1',
                          fontWeight: 800,
                          fontSize: 10,
                          cursor: 'pointer',
                        }}
                      >
                        {STAT_LABELS[st]}
                      </button>
                    ))}
                  </div>

                  {dailyPicks.length > 0 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>
                      {dailyPicks.map((item) => (
                        <div
                          key={item.player.id}
                          onClick={() => openPlayer(item.player, dailyStat)}
                          style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 10, padding: 8, cursor: 'pointer' }}
                        >
                          <div style={{ fontSize: 12, fontWeight: 800, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.player.name}</span>
                          </div>
                          <div style={{ fontSize: 10, color: '#22c55e', fontWeight: 700, marginTop: 2 }}>
                            {item.val} {STAT_LABELS[dailyStat]} vs {item.oppAbbr}
                          </div>
                          <div style={{ fontSize: 9, color: '#94a3b8', marginTop: 2 }}>
                            {item.reasons.join(' • ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontSize: 11, color: '#94a3b8', textAlign: 'center', padding: '10px 4px' }}>
                      Brak silnych sygnałów dla kategorii {STAT_LABELS[dailyStat]} w dzisiejszych meczach.
                    </div>
                  )}
                </div>

                {data.today_games && data.today_games.length > 0 && (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.4 }}>
                      Dzisiejsze mecze ({data.today_date || 'Dziś'}) — kliknij, aby porównać
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>
                      {data.today_games.map((g) => {
                        const vAbbr = getTeamAbbr(g.visitor_team_id) || 'AWY';
                        const hAbbr = getTeamAbbr(g.home_team_id) || 'HOM';
                        const isActive = Number(awayTeamId) === g.visitor_team_id && Number(homeTeamId) === g.home_team_id;
                        return (
                          <button
                            key={g.game_id}
                            onClick={() => { setAwayTeamId(g.visitor_team_id); setHomeTeamId(g.home_team_id); }}
                            style={{ background: isActive ? 'rgba(34, 197, 94, 0.16)' : '#1e293b', border: `1px solid ${isActive ? '#22c55e' : '#334155'}`, borderRadius: 10, padding: '10px 8px', color: '#f8fafc', cursor: 'pointer', textAlign: 'center' }}
                          >
                            <div style={{ fontWeight: 800, fontSize: 14, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 3 }}>
                              <span>{vAbbr}</span>
                              {isTeamB2B(g.visitor_team_id) && <span style={{ fontSize: 8, color: '#fb923c' }}>B2B</span>}
                              <span style={{ color: '#64748b' }}>@</span>
                              <span>{hAbbr}</span>
                              {isTeamB2B(g.home_team_id) && <span style={{ fontSize: 8, color: '#fb923c' }}>B2B</span>}
                            </div>
                            <div style={{ fontSize: 10, color: isActive ? '#4ade80' : '#94a3b8', marginTop: 3 }}>{g.status}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 800, marginBottom: 12 }}>
                    <Swords size={16} color="#22c55e" /> Porównanie drużyn (H2H Matchup)
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 10, color: '#94a3b8', marginBottom: 4, display: 'flex', alignItems: 'center' }}>
                        GOŚĆ (Away) {renderB2BBadge(awayTeamId)}
                      </div>
                      <select value={awayTeamId || ''} onChange={(e) => setAwayTeamId(Number(e.target.value))} style={{ width: '100%', background: '#0f172a', border: '1px solid #334155', borderRadius: 8, padding: '8px', color: '#f8fafc', fontSize: 12, fontWeight: 700 }}>
                        {data.standings.map((t) => (<option key={t.team_id} value={t.team_id}>{t.city} {t.name}</option>))}
                      </select>
                    </div>
                    <div>
                      <div style={{ fontSize: 10, color: '#94a3b8', marginBottom: 4, display: 'flex', alignItems: 'center' }}>
                        GOSPODARZ (Home) {renderB2BBadge(homeTeamId)}
                      </div>
                      <select value={homeTeamId || ''} onChange={(e) => setHomeTeamId(Number(e.target.value))} style={{ width: '100%', background: '#0f172a', border: '1px solid #334155', borderRadius: 8, padding: '8px', color: '#f8fafc', fontSize: 12, fontWeight: 700 }}>
                        {data.standings.map((t) => (<option key={t.team_id} value={t.team_id}>{t.city} {t.name}</option>))}
                      </select>
                    </div>
                  </div>

                  {awayTeam && homeTeam && (
                    <>
                      <div style={{ background: 'linear-gradient(135deg, rgba(34,197,94,0.14), rgba(56,189,248,0.14))', border: '1px solid #334155', borderRadius: 10, padding: '10px 12px', textAlign: 'center', marginBottom: 10 }}>
                        <div style={{ fontSize: 10, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Szacowana suma punktów (Projected Total)</div>
                        <div style={{ fontSize: 26, fontWeight: 900, color: '#22c55e', lineHeight: 1.2, marginTop: 2 }}>{projectedTotal.toFixed(1)} PKT</div>
                        <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 2 }}>
                          {getTeamAbbr(awayTeam.team_id) || awayTeam.name}: <strong>{projectedAwayPts.toFixed(1)}</strong> • {getTeamAbbr(homeTeam.team_id) || homeTeam.name}: <strong>{projectedHomePts.toFixed(1)}</strong>
                        </div>
                      </div>

                      {getMatchupTips(awayTeam, homeTeam, projectedTotal, awayLeaders, homeLeaders).length > 0 && (
                        <div style={{ marginBottom: 12 }}>
                          {getMatchupTips(awayTeam, homeTeam, projectedTotal, awayLeaders, homeLeaders).map((tip, i) => (
                            <div
                              key={i}
                              style={{
                                fontSize: 11,
                                padding: '7px 10px',
                                borderRadius: 8,
                                marginBottom: 6,
                                background:
                                  tip.type === 'over'
                                    ? 'rgba(34,197,94,0.12)'
                                    : tip.type === 'under'
                                    ? 'rgba(56,189,248,0.12)'
                                    : tip.type === 'warn'
                                    ? 'rgba(245,158,11,0.12)'
                                    : 'rgba(148,163,184,0.12)',
                                border: '1px solid #334155',
                                color: '#e2e8f0',
                              }}
                            >
                              <strong>Tip:</strong> {tip.text}
                            </div>
                          ))}
                        </div>
                      )}

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 }}>
                        {[
                          { label: 'Bilans', a: `${awayTeam.wins}-${awayTeam.losses}`, h: `${homeTeam.wins}-${homeTeam.losses}` },
                          { label: 'Wyjazd / Dom', a: awayTeam.road, h: homeTeam.home },
                          { label: 'Ostatnie 10 (L10)', a: awayTeam.l10, h: homeTeam.l10 },
                          { label: 'Seria', a: awayTeam.streak, h: homeTeam.streak },
                          { label: 'PPG (Atak)', a: awayTeam.ppg.toFixed(1), h: homeTeam.ppg.toFixed(1), highlight: true, numA: awayTeam.ppg, numH: homeTeam.ppg },
                          { label: 'OPP PPG (Obrona)', a: awayTeam.opp_ppg.toFixed(1), h: homeTeam.opp_ppg.toFixed(1), highlightLow: true, numA: awayTeam.opp_ppg, numH: homeTeam.opp_ppg },
                          { label: 'DIFF (Bilans pkt)', a: awayTeam.diff > 0 ? `+${awayTeam.diff.toFixed(1)}` : awayTeam.diff.toFixed(1), h: homeTeam.diff > 0 ? `+${homeTeam.diff.toFixed(1)}` : homeTeam.diff.toFixed(1), highlight: true, numA: awayTeam.diff, numH: homeTeam.diff },
                        ].map((row) => (
                          <div key={row.label} style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1fr', alignItems: 'center', background: '#0f172a', padding: '7px 10px', borderRadius: 8, textAlign: 'center', fontSize: 12 }}>
                            <div style={{ fontWeight: 800, color: row.highlight ? (row.numA > row.numH ? '#4ade80' : '#f8fafc') : row.highlightLow ? (row.numA < row.numH ? '#4ade80' : '#f8fafc') : '#f8fafc' }}>{row.a}</div>
                            <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600 }}>{row.label}</div>
                            <div style={{ fontWeight: 800, color: row.highlight ? (row.numH > row.numA ? '#4ade80' : '#f8fafc') : row.highlightLow ? (row.numH < row.numA ? '#4ade80' : '#f8fafc') : '#f8fafc' }}>{row.h}</div>
                          </div>
                        ))}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <div style={{ fontSize: 11, fontWeight: 800, color: '#cbd5e1' }}>
                          {showAllMatchupPlayers ? 'Pełne składy obu drużyn' : 'Liderzy obu składów (TOP 3)'}
                        </div>
                        <button
                          onClick={() => setShowAllMatchupPlayers((v) => !v)}
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            padding: '4px 8px',
                            borderRadius: 6,
                            border: `1px solid ${showAllMatchupPlayers ? '#22c55e' : '#334155'}`,
                            background: showAllMatchupPlayers ? 'rgba(34, 197, 94, 0.16)' : '#0f172a',
                            color: showAllMatchupPlayers ? '#4ade80' : '#94a3b8',
                            cursor: 'pointer',
                          }}
                        >
                          {showAllMatchupPlayers ? 'Pokaż tylko TOP 3' : 'Pokaż cały skład'}
                        </button>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        {[
                          { title: getTeamAbbr(awayTeam.team_id) || awayTeam.name, list: awayMatchupList },
                          { title: getTeamAbbr(homeTeam.team_id) || homeTeam.name, list: homeMatchupList },
                        ].map((col) => (
                          <div key={col.title} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {col.list.map((p) => {
                              const isSaved = watchlist.some((w) => w.id === p.id);
                              const d = getL5Delta(p, 'pts');
                              return (
                                <div key={p.id} onClick={() => openPlayer(p, 'pts')} style={{ background: '#0f172a', borderRadius: 8, padding: 8, border: '1px solid #1e293b', cursor: 'pointer' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', overflow: 'hidden', maxWidth: 120 }}>
                                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</span>
                                      {renderInjuryBadge(p.name)}
                                    </div>
                                    <button onClick={(e) => toggleWatch(p, e)} style={{ background: 'none', border: 'none', color: isSaved ? '#facc15' : '#475569', cursor: 'pointer', padding: 0 }}>
                                      <Star size={12} fill={isSaved ? '#facc15' : 'none'} />
                                    </button>
                                  </div>
                                  <div style={{ fontSize: 10, color: '#22c55e', fontWeight: 700, marginTop: 2 }}>
                                    {p.pts} PTS • PRA {getStatValue(p, 'pra')}
                                    {d !== null && (
                                      <span style={{ marginLeft: 4, color: d > 0 ? '#4ade80' : '#f87171', fontSize: 9 }}>
                                        (L5 {d > 0 ? `+${d}` : d})
                                      </span>
                                    )}
                                  </div>
                                  <div style={{ fontSize: 9, color: '#94a3b8' }}>{p.reb} REB • {p.ast} AST • {p.fg3m} 3PM</div>
                                </div>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.4 }}>Ostatnie wyniki ligi</div>
                  <div style={{ position: 'relative', marginBottom: 8 }}>
                    <Search size={14} color="#64748b" style={{ position: 'absolute', left: 10, top: 10 }} />
                    <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filtruj po skrócie drużyny (np. BOS, TOR)..." style={{ width: '100%', boxSizing: 'border-box', background: '#1e293b', border: '1px solid #334155', borderRadius: 8, padding: '8px 30px 8px 32px', color: '#f8fafc', fontSize: 12, outline: 'none' }} />
                    {search && (
                      <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 6, top: 6, background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 2 }}>
                        <X size={14} />
                      </button>
                    )}
                  </div>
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
                </div>
              </div>
            )}

            {/* TAB: PLAYERS */}
            {tab === 'players' && (
              <div>
                <div style={{ display: 'flex', gap: 5, marginBottom: 8, overflowX: 'auto' }}>
                  {['pts', 'reb', 'ast', 'fg3m', 'pra', 'pr', 'pa', 'ra', 'min'].map((key) => (
                    <button key={key} onClick={() => setSortBy(key)} style={{ flex: 1, minWidth: 44, padding: '8px 5px', borderRadius: 8, border: '1px solid #334155', background: sortBy === key ? '#22c55e' : '#1e293b', color: sortBy === key ? '#052e16' : '#cbd5e1', fontWeight: 800, fontSize: 10, cursor: 'pointer' }}>
                      {STAT_LABELS[key]}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setHotOnly((h) => !h)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '8px 10px',
                    borderRadius: 10,
                    marginBottom: 12,
                    border: `1px solid ${hotOnly ? '#f59e0b' : '#334155'}`,
                    background: hotOnly ? 'rgba(245, 158, 11, 0.18)' : '#1e293b',
                    color: hotOnly ? '#fbbf24' : '#cbd5e1',
                    fontSize: 12,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  <Flame size={15} color={hotOnly ? '#fbbf24' : '#94a3b8'} />
                  {hotOnly ? `Pokazujesz: GORĄCA SERIA L5 (${STAT_LABELS[sortBy === 'min' ? 'pts' : sortBy]})` : 'Pokaż tylko graczy w formie (Hot L5 > średnia)'}
                </button>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {filteredPlayers.map((p) => {
                    const isSaved = watchlist.some((w) => w.id === p.id);
                    const deltaKey = sortBy === 'min' ? 'pts' : sortBy;
                    const delta = getL5Delta(p, deltaKey);
                    return (
                      <div key={p.id} onClick={() => openPlayer(p, deltaKey)} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 12, cursor: 'pointer' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                              {p.name} {renderInjuryBadge(p.name)}
                              {delta !== null && (
                                <span style={{ fontSize: 9, fontWeight: 800, padding: '2px 5px', borderRadius: 4, background: delta > 0 ? 'rgba(34,197,94,0.18)' : 'rgba(239,68,68,0.18)', color: delta > 0 ? '#4ade80' : '#f87171' }}>
                                  L5 {delta > 0 ? `+${delta}` : delta}
                                </span>
                              )}
                              <ChevronRight size={15} color="#64748b" />
                            </div>
                            <div style={{ fontSize: 11, color: '#94a3b8' }}>{p.team} • {p.gp} meczów • {p.min} min/mecz</div>
                          </div>
                          <button onClick={(e) => toggleWatch(p, e)} style={{ background: isSaved ? 'rgba(250, 204, 21, 0.18)' : '#0f172a', border: `1px solid ${isSaved ? '#facc15' : '#334155'}`, color: isSaved ? '#facc15' : '#94a3b8', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700 }}>
                            <Star size={14} fill={isSaved ? '#facc15' : 'none'} />
                            {isSaved ? 'Zapisano' : 'Obserwuj'}
                          </button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, background: '#0f172a', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                          <div><div style={{ fontSize: 9, color: '#64748b' }}>PTS</div><div style={{ fontSize: 13, fontWeight: 800, color: sortBy === 'pts' ? '#22c55e' : '#f8fafc' }}>{p.pts}</div></div>
                          <div><div style={{ fontSize: 9, color: '#64748b' }}>REB</div><div style={{ fontSize: 13, fontWeight: 700, color: sortBy === 'reb' ? '#22c55e' : '#f8fafc' }}>{p.reb}</div></div>
                          <div><div style={{ fontSize: 9, color: '#64748b' }}>AST</div><div style={{ fontSize: 13, fontWeight: 700, color: sortBy === 'ast' ? '#22c55e' : '#f8fafc' }}>{p.ast}</div></div>
                          <div><div style={{ fontSize: 9, color: '#64748b' }}>3PM</div><div style={{ fontSize: 13, fontWeight: 700, color: sortBy === 'fg3m' ? '#22c55e' : '#38bdf8' }}>{p.fg3m}</div></div>
                          <div><div style={{ fontSize: 9, color: '#64748b' }}>PRA</div><div style={{ fontSize: 13, fontWeight: 800, color: sortBy === 'pra' ? '#22c55e' : '#f59e0b' }}>{getStatValue(p, 'pra')}</div></div>
                          <div><div style={{ fontSize: 9, color: '#64748b' }}>P+R</div><div style={{ fontSize: 12, fontWeight: 700, color: sortBy === 'pr' ? '#22c55e' : '#cbd5e1' }}>{getStatValue(p, 'pr')}</div></div>
                          <div><div style={{ fontSize: 9, color: '#64748b' }}>P+A</div><div style={{ fontSize: 12, fontWeight: 700, color: sortBy === 'pa' ? '#22c55e' : '#cbd5e1' }}>{getStatValue(p, 'pa')}</div></div>
                          <div><div style={{ fontSize: 9, color: '#64748b' }}>R+A</div><div style={{ fontSize: 12, fontWeight: 700, color: sortBy === 'ra' ? '#22c55e' : '#cbd5e1' }}>{getStatValue(p, 'ra')}</div></div>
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
                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  {['ALL', 'EAST', 'WEST'].map((c) => (
                    <button key={c} onClick={() => setConfFilter(c)} style={{ flex: 1, padding: '8px 0', borderRadius: 8, border: '1px solid #334155', background: confFilter === c ? '#22c55e' : '#1e293b', color: confFilter === c ? '#052e16' : '#cbd5e1', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
                      {c === 'ALL' ? 'Cała liga' : c === 'EAST' ? 'Wschód' : 'Zachód'}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                  {[
                    { key: 'win_pct', label: 'Bilans' },
                    { key: 'opp_ppg', label: 'Najgorsza obrona' },
                    { key: 'ppg', label: 'Najlepszy atak' },
                  ].map((s) => (
                    <button
                      key={s.key}
                      onClick={() => setStandingsSort(s.key)}
                      style={{
                        flex: 1,
                        padding: '6px 4px',
                        borderRadius: 8,
                        border: `1px solid ${standingsSort === s.key ? '#f59e0b' : '#334155'}`,
                        background: standingsSort === s.key ? 'rgba(245, 158, 11, 0.16)' : '#0f172a',
                        color: standingsSort === s.key ? '#fbbf24' : '#94a3b8',
                        fontSize: 10,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {filteredStandings.map((t, idx) => (
                    <div key={t.team_id} onClick={() => setSelectedTeam(t)} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 12, cursor: 'pointer' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 12, color: '#64748b', fontWeight: 700, width: 20 }}>#{idx + 1}</span>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 4 }}>
                              {t.city} {t.name} {renderB2BBadge(t.team_id)} <ChevronRight size={15} color="#64748b" />
                            </div>
                            <div style={{ fontSize: 11, color: '#94a3b8' }}>Bilans: <strong style={{ color: '#f8fafc' }}>{t.wins}-{t.losses}</strong> ({(t.win_pct * 100).toFixed(1)}%)</div>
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
                        <div><div style={{ fontSize: 10, color: '#64748b' }}>PPG (Atak)</div><div style={{ fontSize: 12, fontWeight: standingsSort === 'ppg' ? 900 : 700, color: '#38bdf8' }}>{t.ppg.toFixed(1)}</div></div>
                        <div><div style={{ fontSize: 10, color: '#64748b' }}>OPP (Obrona)</div><div style={{ fontSize: 12, fontWeight: standingsSort === 'opp_ppg' ? 900 : 700, color: '#f59e0b' }}>{t.opp_ppg.toFixed(1)}</div></div>
                        <div><div style={{ fontSize: 10, color: '#64748b' }}>DIFF</div><div style={{ fontSize: 12, fontWeight: 800, color: t.diff >= 0 ? '#4ade80' : '#f87171' }}>{t.diff > 0 ? `+${t.diff.toFixed(1)}` : t.diff.toFixed(1)}</div></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: WATCHLIST + MOJE KUPONY + TRACKER ROI */}
            {tab === 'watchlist' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(watchlist.length > 0 || coupons.length > 0) && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 10, textAlign: 'center' }}>
                    <div>
                      <div style={{ fontSize: 9, color: '#94a3b8', fontWeight: 700 }}>TRAFIONE (W-L)</div>
                      <div style={{ fontSize: 15, fontWeight: 900, color: '#f8fafc' }}>{trackerStats.won}-{trackerStats.lost}</div>
                      <div style={{ fontSize: 9, color: '#64748b' }}>{trackerStats.winRate}% skuteczności</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 9, color: '#94a3b8', fontWeight: 700 }}>BILANS (PROFIT)</div>
                      <div style={{ fontSize: 15, fontWeight: 900, color: trackerStats.profit >= 0 ? '#4ade80' : '#f87171' }}>
                        {trackerStats.profit > 0 ? '+' : ''}{trackerStats.profit.toFixed(1)}
                      </div>
                      <div style={{ fontSize: 9, color: '#64748b' }}>jednostek / zł</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 9, color: '#94a3b8', fontWeight: 700 }}>ROI</div>
                      <div style={{ fontSize: 15, fontWeight: 900, color: trackerStats.roi >= 0 ? '#4ade80' : '#f87171' }}>
                        {trackerStats.roi > 0 ? '+' : ''}{trackerStats.roi}%
                      </div>
                      <div style={{ fontSize: 9, color: '#64748b' }}>z rozliczonych</div>
                    </div>
                  </div>
                )}

                {/* SEKCJA: MOJE KUPONY */}
                <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showCouponForm || coupons.length > 0 ? 10 : 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: '#f8fafc' }}>
                      Moje kupony ({coupons.length})
                    </div>
                    <button
                      onClick={() => setShowCouponForm((v) => !v)}
                      style={{
                        background: showCouponForm ? '#334155' : '#22c55e',
                        color: showCouponForm ? '#f8fafc' : '#052e16',
                        border: 'none',
                        borderRadius: 8,
                        padding: '6px 10px',
                        fontSize: 11,
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      {showCouponForm ? 'Anuluj' : '+ Dodaj kupon'}
                    </button>
                  </div>

                  {showCouponForm && (
                    <form onSubmit={addCoupon} style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: coupons.length > 0 ? 10 : 0, background: '#0f172a', padding: 10, borderRadius: 8 }}>
                      <input
                        type="text"
                        value={newCouponTitle}
                        onChange={(e) => setNewCouponTitle(e.target.value)}
                        placeholder="Typ / Kupon (np. BOS -4.5 lub Jokic over 29.5 + Tatum 3PM)"
                        required
                        style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 6, padding: '8px 10px', color: '#f8fafc', fontSize: 12, outline: 'none' }}
                      />
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 6 }}>
                        <input
                          type="text"
                          value={newCouponStake}
                          onChange={(e) => setNewCouponStake(e.target.value)}
                          placeholder="Stawka (np. 50)"
                          style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 6, padding: '6px 8px', color: '#f8fafc', fontSize: 11, outline: 'none' }}
                        />
                        <input
                          type="text"
                          value={newCouponOdds}
                          onChange={(e) => setNewCouponOdds(e.target.value)}
                          placeholder="Kurs (np. 2.15)"
                          style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 6, padding: '6px 8px', color: '#f8fafc', fontSize: 11, outline: 'none' }}
                        />
                        <button
                          type="submit"
                          style={{ background: '#22c55e', color: '#052e16', border: 'none', borderRadius: 6, padding: '6px 12px', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                        >
                          Zapisz
                        </button>
                      </div>
                    </form>
                  )}

                  {coupons.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {coupons.map((c) => (
                        <div key={c.id} style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8, padding: 10 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 700, color: '#f8fafc' }}>{c.title}</div>
                              <div style={{ fontSize: 10, color: '#64748b' }}>{c.date}</div>
                            </div>
                            <button onClick={() => removeCoupon(c.id)} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: 2 }}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr', gap: 6, alignItems: 'center' }}>
                            <input
                              type="text"
                              value={c.stake || ''}
                              onChange={(e) => updateCoupon(c.id, 'stake', e.target.value)}
                              placeholder="Stawka"
                              style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 6, padding: '5px 7px', color: '#f8fafc', fontSize: 11, outline: 'none' }}
                            />
                            <input
                              type="text"
                              value={c.odds || ''}
                              onChange={(e) => updateCoupon(c.id, 'odds', e.target.value)}
                              placeholder="Kurs"
                              style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 6, padding: '5px 7px', color: '#f8fafc', fontSize: 11, outline: 'none' }}
                            />
                            <div style={{ display: 'flex', gap: 4 }}>
                              {['pending', 'W', 'L'].map((st) => (
                                <button
                                  key={st}
                                  onClick={() => updateCoupon(c.id, 'result', st)}
                                  style={{
                                    flex: 1,
                                    padding: '5px 0',
                                    borderRadius: 6,
                                    border: '1px solid #334155',
                                    fontSize: 10,
                                    fontWeight: 800,
                                    cursor: 'pointer',
                                    background: c.result === st ? (st === 'W' ? '#22c55e' : st === 'L' ? '#ef4444' : '#475569') : '#1e293b',
                                    color: c.result === st ? '#052e16' : '#94a3b8',
                                  }}
                                >
                                  {st === 'pending' ? '?' : st}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* SEKCJA: OBSERWOWANI ZAWODNICY */}
                {watchlist.length === 0 ? (
                  <div style={{ background: '#1e293b', border: '1px dashed #334155', borderRadius: 12, padding: 20, textAlign: 'center', color: '#94a3b8', fontSize: 12 }}>
                    Nie masz jeszcze obserwowanych zawodników. Kliknij gwiazdkę <strong>Obserwuj</strong> przy wybranym graczu, żeby mieć go tutaj pod ręką.
                  </div>
                ) : (
                  watchlist.map((p) => (
                    <div key={p.id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <div onClick={() => openPlayer(p, 'pts')} style={{ cursor: 'pointer' }}>
                          <div style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
                            {p.name} <span style={{ color: '#94a3b8', fontSize: 12, marginLeft: 4 }}>({p.team})</span>
                            {renderInjuryBadge(p.name)}
                          </div>
                          <div style={{ fontSize: 11, color: '#22c55e', fontWeight: 600 }}>{p.pts} PTS • {p.reb} REB • {p.ast} AST • PRA {getStatValue(p, 'pra')}</div>
                        </div>
                        <button onClick={(e) => toggleWatch(p, e)} style={{ background: 'rgba(239,68,68,0.15)', border: 'none', color: '#f87171', borderRadius: 8, padding: 6, cursor: 'pointer' }}>
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <input
                        type="text"
                        value={p.note || ''}
                        onChange={(e) => updateWatchItem(p.id, 'note', e.target.value)}
                        placeholder="Notatka (np. Over 24.5 pkt, limit minut...)"
                        style={{ width: '100%', boxSizing: 'border-box', background: '#0f172a', border: '1px solid #334155', borderRadius: 8, padding: '8px 10px', color: '#f8fafc', fontSize: 12, outline: 'none', marginBottom: 8 }}
                      />

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr', gap: 6, alignItems: 'center' }}>
                        <input
                          type="text"
                          value={p.stake || ''}
                          onChange={(e) => updateWatchItem(p.id, 'stake', e.target.value)}
                          placeholder="Stawka (np. 50)"
                          style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 6, padding: '6px 8px', color: '#f8fafc', fontSize: 11, outline: 'none' }}
                        />
                        <input
                          type="text"
                          value={p.odds || ''}
                          onChange={(e) => updateWatchItem(p.id, 'odds', e.target.value)}
                          placeholder="Kurs (np. 1.85)"
                          style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 6, padding: '6px 8px', color: '#f8fafc', fontSize: 11, outline: 'none' }}
                        />
                        <div style={{ display: 'flex', gap: 4 }}>
                          {['pending', 'W', 'L'].map((st) => (
                            <button
                              key={st}
                              onClick={() => updateWatchItem(p.id, 'result', st)}
                              style={{
                                flex: 1,
                                padding: '6px 0',
                                borderRadius: 6,
                                border: '1px solid #334155',
                                fontSize: 10,
                                fontWeight: 800,
                                cursor: 'pointer',
                                background:
                                  p.result === st
                                    ? st === 'W'
                                      ? '#22c55e'
                                      : st === 'L'
                                      ? '#ef4444'
                                      : '#475569'
                                    : '#0f172a',
                                color: p.result === st ? '#052e16' : '#94a3b8',
                              }}
                            >
                              {st === 'pending' ? '?' : st}
                            </button>
                          ))}
                        </div>
                      </div>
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
        <button onClick={() => { setSelectedTeam(null); setSelectedPlayer(null); setTab('games'); }} style={{ background: 'none', border: 'none', color: tab === 'games' ? '#22c55e' : '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 600, cursor: 'pointer' }}>
          <Calendar size={19} /><span>Mecze</span>
        </button>
        <button onClick={() => { setSelectedTeam(null); setSelectedPlayer(null); setTab('standings'); }} style={{ background: 'none', border: 'none', color: tab === 'standings' ? '#22c55e' : '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 600, cursor: 'pointer' }}>
          <TrendingUp size={19} /><span>Tabela</span>
        </button>
        <button onClick={() => { setSelectedTeam(null); setSelectedPlayer(null); setTab('players'); }} style={{ background: 'none', border: 'none', color: tab === 'players' ? '#22c55e' : '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 600, cursor: 'pointer' }}>
          <Users size={19} /><span>Zawodnicy</span>
        </button>
        <button onClick={() => { setSelectedTeam(null); setSelectedPlayer(null); setTab('watchlist'); }} style={{ background: 'none', border: 'none', color: tab === 'watchlist' ? '#22c55e' : '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 600, cursor: 'pointer' }}>
          <Star size={19} /><span>Moje ({watchlist.length + coupons.length})</span>
        </button>
      </nav>
    </div>
  );
}