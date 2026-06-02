import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { matchesApi } from '@/api/services'
import { Spinner, EmptyState } from '@/components/common'
import { getMatchStatusBadge, formatDateTime } from '@/utils'
import toast from 'react-hot-toast'
import type { Match } from '@/types'

export default function SAMatchesPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('')

  const { data: matches = [], isLoading } = useQuery({
    queryKey: ['sa-matches-list', statusFilter],
    queryFn: () => matchesApi.list({ status: statusFilter || undefined, page_size: 100 } as any),
  })

  const startInnings = useMutation({
    mutationFn: (id: number) => matchesApi.startInnings(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ['sa-matches-list'] })
      toast.success('Innings started!')
      navigate(`/scoring/matches/${id}/live`)
    },
    onError: () => toast.error('Failed to start innings'),
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Matches</h1>
          <p className="text-slate-500 text-sm mt-0.5">Manage and score all matches</p>
        </div>
        <div className="flex gap-2">
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white">
            <option value="">All Status</option>
            <option value="scheduled">Scheduled</option>
            <option value="toss">Toss</option>
            <option value="live">Live</option>
            <option value="innings_break">Innings Break</option>
            <option value="completed">Completed</option>
          </select>
          <Link to="/scoring/matches/create"
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-primary-700">
            + New Match
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : (matches as Match[]).length === 0 ? (
        <EmptyState icon="🏏" title="No matches found" description="Create a match to get started"
          action={<Link to="/scoring/matches/create" className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white">Create Match</Link>} />
      ) : (
        <div className="space-y-2">
          {(matches as Match[]).map(m => {
            const s = getMatchStatusBadge(m.status)
            const isLive = m.status === 'live'
            const canStart = m.status === 'toss' || m.status === 'innings_break'
            return (
              <div key={m.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 hover:border-slate-300 transition-colors">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${isLive ? 'bg-green-400 animate-pulse' : 'bg-slate-600'}`} />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-900 text-sm truncate">
                    {m.team1?.name ?? `Team ${m.team1_id}`}
                    <span className="text-slate-500 font-normal mx-2">vs</span>
                    {m.team2?.name ?? `Team ${m.team2_id}`}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-1 text-xs text-slate-500">
                    <span className={`font-semibold text-slate-900 px-1.5 py-0.5 rounded text-[10px] ${s.color}`}>{s.label}</span>
                    {m.overs && <span>{m.overs} ov</span>}
                    {m.venue && <span>📍 {m.venue}</span>}
                    {(m.match_date ?? m.scheduled_at) && <span>📅 {formatDateTime(m.match_date ?? m.scheduled_at)}</span>}
                    {m.match_number && <span>Match #{m.match_number}</span>}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Link to={`/match/${m.id}`}
                    className="rounded-lg border border-slate-600 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-100">
                    Details
                  </Link>
                  {isLive && (
                    <Link to={`/scoring/matches/${m.id}/live`}
                      className="rounded-lg bg-green-600 px-2.5 py-1.5 text-xs font-bold text-slate-900 hover:bg-green-700 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" /> Score
                    </Link>
                  )}
                  {canStart && (
                    <button onClick={() => startInnings.mutate(m.id as number)}
                      disabled={startInnings.isPending}
                      className="rounded-lg bg-primary-600 px-2.5 py-1.5 text-xs font-bold text-slate-900 hover:bg-primary-700">
                      {startInnings.isPending ? <Spinner size="sm" /> : '▶ Start'}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

