import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { playersApi, statsApi } from '@/api/services'
import { Spinner, EmptyState } from '@/components/common'

export default function SAPlayersPage() {
  const [tab, setTab] = useState<'all' | 'batting' | 'bowling'>('all')
  const [search, setSearch] = useState('')

  const { data: players = [], isLoading: pLoading } = useQuery({
    queryKey: ['sa-all-players', search],
    queryFn: () => playersApi.list({ search: search || undefined }),
  })

  const { data: batting = [], isLoading: bLoading } = useQuery({
    queryKey: ['sa-batting-lb'],
    queryFn: () => statsApi.battingLeaderboard({ limit: 100 }),
    enabled: tab === 'batting',
  })

  const { data: bowling = [], isLoading: wLoading } = useQuery({
    queryKey: ['sa-bowling-lb'],
    queryFn: () => statsApi.bowlingLeaderboard({ limit: 100 }),
    enabled: tab === 'bowling',
  })

  const isLoading = tab === 'all' ? pLoading : tab === 'batting' ? bLoading : wLoading

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Players</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {tab === 'all' ? `${(players as any[]).length} registered players` : 'Match performance stats'}
          </p>
        </div>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Search player..."
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 w-52 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl bg-slate-100 border border-slate-200 p-1 w-fit">
        {[
          { key: 'all',     label: '👥 All Players' },
          { key: 'batting', label: '🏏 Batting Stats' },
          { key: 'bowling', label: '🎳 Bowling Stats' },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key as any)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              tab === t.key
                ? 'bg-white text-primary-700 shadow-sm border border-slate-200'
                : 'text-slate-500 hover:text-slate-700'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : tab === 'all' ? (
        /* ── All Players ── */
        (players as any[]).length === 0 ? (
          <EmptyState icon="👤" title="No players found" description="No player profiles registered yet" />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="text-left px-4 py-3">#</th>
                  <th className="text-left px-4 py-3">Player</th>
                  <th className="text-left px-4 py-3">Team</th>
                  <th className="text-center px-3 py-3">Jersey</th>
                  <th className="text-left px-4 py-3 hidden sm:table-cell">Batting</th>
                  <th className="text-left px-4 py-3 hidden sm:table-cell">Bowling</th>
                  <th className="text-center px-3 py-3">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(players as any[]).map((p: any, i: number) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-slate-400 text-xs">{i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{p.full_name || p.username}</div>
                      <div className="text-xs text-slate-400">@{p.username}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-medium text-primary-700">
                        {p.team ?? '—'}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className="font-bold text-slate-700">#{p.jersey_number ?? '—'}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 hidden sm:table-cell">{p.batting_style ?? '—'}</td>
                    <td className="px-4 py-3 text-xs text-slate-500 hidden sm:table-cell">{p.bowling_style ?? '—'}</td>
                    <td className="px-3 py-3 text-center">
                      <div className="flex justify-center gap-1">
                        {p.is_captain && (
                          <span className="rounded-full bg-yellow-100 border border-yellow-300 px-1.5 py-0.5 text-[10px] font-bold text-yellow-700">C</span>
                        )}
                        {p.is_wicket_keeper && (
                          <span className="rounded-full bg-blue-100 border border-blue-300 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">WK</span>
                        )}
                        {!p.is_captain && !p.is_wicket_keeper && (
                          <span className="text-xs text-slate-400">{p.player_role ?? 'Player'}</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : tab === 'batting' ? (
        /* ── Batting Stats ── */
        (batting as any[]).length === 0 ? (
          <EmptyState icon="🏏" title="No batting stats yet" description="Stats appear once matches are scored" />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 font-semibold uppercase">
                  <th className="text-left px-4 py-3">#</th>
                  <th className="text-left px-4 py-3">Player</th>
                  <th className="text-center px-3 py-3">Inn</th>
                  <th className="text-center px-3 py-3">Runs</th>
                  <th className="text-center px-3 py-3">HS</th>
                  <th className="text-center px-3 py-3">Avg</th>
                  <th className="text-center px-3 py-3">4s</th>
                  <th className="text-center px-3 py-3">6s</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(batting as any[]).map((p: any, i: number) => (
                  <tr key={p.player_id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-400">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</td>
                    <td className="px-4 py-3"><div className="font-semibold text-slate-900">{p.player_name}</div><div className="text-xs text-slate-400">@{p.username}</div></td>
                    <td className="px-3 py-3 text-center text-slate-600">{p.innings}</td>
                    <td className="px-3 py-3 text-center font-bold text-primary-600">{p.total_runs}</td>
                    <td className="px-3 py-3 text-center text-slate-700">{p.highest_score}</td>
                    <td className="px-3 py-3 text-center text-slate-600">{p.average}</td>
                    <td className="px-3 py-3 text-center text-blue-500">{p.fours}</td>
                    <td className="px-3 py-3 text-center text-purple-500">{p.sixes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        /* ── Bowling Stats ── */
        (bowling as any[]).length === 0 ? (
          <EmptyState icon="🎳" title="No bowling stats yet" description="Stats appear once matches are scored" />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 font-semibold uppercase">
                  <th className="text-left px-4 py-3">#</th>
                  <th className="text-left px-4 py-3">Player</th>
                  <th className="text-center px-3 py-3">Inn</th>
                  <th className="text-center px-3 py-3">Wkts</th>
                  <th className="text-center px-3 py-3">Runs</th>
                  <th className="text-center px-3 py-3">Overs</th>
                  <th className="text-center px-3 py-3">Econ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(bowling as any[]).map((p: any, i: number) => (
                  <tr key={p.player_id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-400">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</td>
                    <td className="px-4 py-3"><div className="font-semibold text-slate-900">{p.player_name}</div><div className="text-xs text-slate-400">@{p.username}</div></td>
                    <td className="px-3 py-3 text-center text-slate-600">{p.innings}</td>
                    <td className="px-3 py-3 text-center font-bold text-primary-600">{p.total_wickets}</td>
                    <td className="px-3 py-3 text-center text-slate-700">{p.total_runs_conceded}</td>
                    <td className="px-3 py-3 text-center text-slate-600">{p.overs_bowled}</td>
                    <td className="px-3 py-3 text-center text-green-600">{p.economy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  )
}
