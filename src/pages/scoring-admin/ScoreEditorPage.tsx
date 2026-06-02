import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { matchesApi } from '@/api/services'
import { Spinner, EmptyState, Modal, InputField, SelectField } from '@/components/common'
import { formatOvers } from '@/utils'
import apiClient from '@/api/client'
import toast from 'react-hot-toast'
import type { Match } from '@/types'

export default function ScoreEditorPage() {
  const [matchId, setMatchId] = useState('')
  const [expandedInnings, setExpandedInnings] = useState<number | null>(null)
  const [editingBat, setEditingBat] = useState<any>(null)
  const [editingBowl, setEditingBowl] = useState<any>(null)
  const qc = useQueryClient()

  const { data: matches = [] } = useQuery({
    queryKey: ['sa-matches-all'],
    queryFn: () => matchesApi.list({ page_size: 200 } as any),
  })

  const { data: scorecard = [], isLoading } = useQuery({
    queryKey: ['sa-scorecard', matchId],
    queryFn: () => matchesApi.getScorecard(Number(matchId)),
    enabled: !!matchId,
  })

  const updateBat = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      apiClient.patch(`/scoring/batting/${id}`, data).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['sa-scorecard', matchId] }); toast.success('Batting score updated'); setEditingBat(null) },
    onError: () => toast.error('Update failed'),
  })

  const updateBowl = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      apiClient.patch(`/scoring/bowling/${id}`, data).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['sa-scorecard', matchId] }); toast.success('Bowling figure updated'); setEditingBowl(null) },
    onError: () => toast.error('Update failed'),
  })

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Score Editor</h1>
        <p className="text-slate-500 text-sm mt-0.5">Manually edit batting and bowling figures for any match</p>
      </div>

      {/* Match selector */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <label className="block text-sm font-medium text-slate-300 mb-2">Select Match</label>
        <select value={matchId} onChange={e => { setMatchId(e.target.value); setExpandedInnings(null) }}
          className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-sm text-white">
          <option value="">— Choose a match to edit scores —</option>
          {(matches as Match[]).map(m => (
            <option key={m.id} value={m.id}>
              {m.team1?.name ?? `Team ${m.team1_id}`} vs {m.team2?.name ?? `Team ${m.team2_id}`}
              {m.status === 'live' ? ' 🔴 LIVE' : m.status === 'completed' ? ' ✅' : ` (${m.status})`}
            </option>
          ))}
        </select>
      </div>

      {/* Scorecard */}
      {matchId && isLoading && <div className="flex justify-center py-12"><Spinner size="lg" /></div>}
      {matchId && !isLoading && (scorecard as any[]).length === 0 && (
        <EmptyState icon="📋" title="No innings yet" description="Innings appear once the match starts" />
      )}

      {(scorecard as any[]).map((sc: any) => (
        <div key={sc.innings.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          {/* Innings header */}
          <button
            onClick={() => setExpandedInnings(expandedInnings === sc.innings.id ? null : sc.innings.id)}
            className="w-full flex items-center justify-between px-5 py-4 bg-slate-700/50 hover:bg-slate-100/70 transition-colors text-left"
          >
            <div>
              <span className="font-bold text-slate-900 text-base">
                Innings {sc.innings.innings_number} — {sc.innings.batting_team?.name ?? `Team ${sc.innings.batting_team_id}`}
              </span>
              <span className="ml-3 text-slate-500 text-sm">
                {sc.innings.total_runs}/{sc.innings.total_wickets} ({formatOvers(sc.innings.total_overs)} ov)
              </span>
            </div>
            <span className="text-xs text-primary-400 font-medium">
              {expandedInnings === sc.innings.id ? 'Collapse ▲' : 'Edit Scores ▼'}
            </span>
          </button>

          {expandedInnings === sc.innings.id && (
            <div className="p-5 space-y-6">
              {/* Batting */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">🏏 Batting Scores</h3>
                {sc.batting.length === 0 ? (
                  <p className="text-sm text-slate-500">No batting records yet</p>
                ) : (
                  <div className="space-y-2">
                    {sc.batting.map((b: any) => (
                      <div key={b.id} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-900/50 px-4 py-3">
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-slate-900 text-sm">{b.batsman?.user?.full_name ?? `Player #${b.batsman_id}`}</div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            <span className="font-bold text-white">{b.runs}</span>({b.balls_faced}) ·
                            4s: <span className="text-blue-400">{b.fours}</span> ·
                            6s: <span className="text-purple-400">{b.sixes}</span> ·
                            {b.is_out
                              ? <span className="text-red-400 ml-1">{b.dismissal_type?.replace(/_/g, ' ') ?? 'out'}</span>
                              : <span className="text-green-400 ml-1">not out</span>}
                          </div>
                        </div>
                        <button onClick={() => setEditingBat({ ...b })}
                          className="shrink-0 rounded-lg border border-slate-600 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-100 hover:text-slate-900 transition-colors">
                          ✏️ Edit
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bowling */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">🎳 Bowling Figures</h3>
                {sc.bowling.length === 0 ? (
                  <p className="text-sm text-slate-500">No bowling records yet</p>
                ) : (
                  <div className="space-y-2">
                    {sc.bowling.map((b: any) => (
                      <div key={b.id} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-900/50 px-4 py-3">
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-slate-900 text-sm">{b.bowler?.user?.full_name ?? `Player #${b.bowler_id}`}</div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {formatOvers(b.overs)} ov ·
                            <span className="text-primary-400 font-bold ml-1">{b.wickets}</span>/{b.runs} ·
                            Econ: {b.economy_rate?.toFixed(2)} ·
                            Wd: {b.wides} · Nb: {b.no_balls}
                          </div>
                        </div>
                        <button onClick={() => setEditingBowl({ ...b })}
                          className="shrink-0 rounded-lg border border-slate-600 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-100 hover:text-slate-900 transition-colors">
                          ✏️ Edit
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Edit Batting Modal */}
      <Modal open={!!editingBat} onClose={() => setEditingBat(null)} title="Edit Batting Score">
        {editingBat && (
          <div className="space-y-4">
            <p className="text-sm font-semibold text-slate-300">{editingBat.batsman?.user?.full_name ?? `Player #${editingBat.batsman_id}`}</p>
            <div className="grid grid-cols-2 gap-3">
              <InputField label="Runs" type="number" min={0} value={editingBat.runs} onChange={e => setEditingBat((p: any) => ({ ...p, runs: Number(e.target.value) }))} />
              <InputField label="Balls Faced" type="number" min={0} value={editingBat.balls_faced} onChange={e => setEditingBat((p: any) => ({ ...p, balls_faced: Number(e.target.value) }))} />
              <InputField label="Fours (4s)" type="number" min={0} value={editingBat.fours} onChange={e => setEditingBat((p: any) => ({ ...p, fours: Number(e.target.value) }))} />
              <InputField label="Sixes (6s)" type="number" min={0} value={editingBat.sixes} onChange={e => setEditingBat((p: any) => ({ ...p, sixes: Number(e.target.value) }))} />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={editingBat.is_out} onChange={e => setEditingBat((p: any) => ({ ...p, is_out: e.target.checked }))} className="w-4 h-4 accent-red-500" />
              <span className="text-sm text-slate-300">Player is out</span>
            </label>
            {editingBat.is_out && (
              <SelectField label="Dismissal Type" value={editingBat.dismissal_type ?? ''}
                onChange={e => setEditingBat((p: any) => ({ ...p, dismissal_type: e.target.value }))}
                options={['bowled','caught','lbw','run_out','stumped','hit_wicket','retired_hurt'].map(d => ({ value: d, label: d.replace(/_/g,' ') }))}
                placeholder="— Select dismissal —" />
            )}
            <div className="flex gap-3 pt-1">
              <button onClick={() => setEditingBat(null)} className="flex-1 rounded-lg border border-slate-600 py-2.5 text-sm text-slate-300 hover:bg-slate-100">Cancel</button>
              <button onClick={() => updateBat.mutate({ id: editingBat.id, data: { runs: editingBat.runs, balls_faced: editingBat.balls_faced, fours: editingBat.fours, sixes: editingBat.sixes, is_out: editingBat.is_out, dismissal_type: editingBat.dismissal_type } })}
                disabled={updateBat.isPending}
                className="flex-1 rounded-lg bg-primary-600 py-2.5 text-sm font-bold text-slate-900 hover:bg-primary-700">
                {updateBat.isPending ? <Spinner size="sm" /> : 'Save Changes'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Bowling Modal */}
      <Modal open={!!editingBowl} onClose={() => setEditingBowl(null)} title="Edit Bowling Figure">
        {editingBowl && (
          <div className="space-y-4">
            <p className="text-sm font-semibold text-slate-300">{editingBowl.bowler?.user?.full_name ?? `Player #${editingBowl.bowler_id}`}</p>
            <div className="grid grid-cols-2 gap-3">
              <InputField label="Overs" type="number" min={0} step={0.1} value={editingBowl.overs} onChange={e => setEditingBowl((p: any) => ({ ...p, overs: Number(e.target.value) }))} />
              <InputField label="Maidens" type="number" min={0} value={editingBowl.maidens} onChange={e => setEditingBowl((p: any) => ({ ...p, maidens: Number(e.target.value) }))} />
              <InputField label="Runs Conceded" type="number" min={0} value={editingBowl.runs} onChange={e => setEditingBowl((p: any) => ({ ...p, runs: Number(e.target.value) }))} />
              <InputField label="Wickets" type="number" min={0} max={10} value={editingBowl.wickets} onChange={e => setEditingBowl((p: any) => ({ ...p, wickets: Number(e.target.value) }))} />
              <InputField label="Wides" type="number" min={0} value={editingBowl.wides} onChange={e => setEditingBowl((p: any) => ({ ...p, wides: Number(e.target.value) }))} />
              <InputField label="No Balls" type="number" min={0} value={editingBowl.no_balls} onChange={e => setEditingBowl((p: any) => ({ ...p, no_balls: Number(e.target.value) }))} />
            </div>
            <div className="flex gap-3 pt-1">
              <button onClick={() => setEditingBowl(null)} className="flex-1 rounded-lg border border-slate-600 py-2.5 text-sm text-slate-300 hover:bg-slate-100">Cancel</button>
              <button onClick={() => updateBowl.mutate({ id: editingBowl.id, data: { overs: editingBowl.overs, maidens: editingBowl.maidens, runs: editingBowl.runs, wickets: editingBowl.wickets, wides: editingBowl.wides, no_balls: editingBowl.no_balls } })}
                disabled={updateBowl.isPending}
                className="flex-1 rounded-lg bg-primary-600 py-2.5 text-sm font-bold text-slate-900 hover:bg-primary-700">
                {updateBowl.isPending ? <Spinner size="sm" /> : 'Save Changes'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

