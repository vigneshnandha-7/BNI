import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { scoringApi, matchesApi, teamsApi } from '@/api/services'
import { useMatchWebSocket } from '@/hooks/useWebSocket'
import { Badge, Spinner, Modal } from '@/components/common'
import { getBallColor, getBallLabel, formatOvers, calcStrikeRate } from '@/utils'
import type { BallType, DismissalType, PlayerProfile } from '@/types'
import toast from 'react-hot-toast'

const BALL_TYPES: { value: BallType; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'wide', label: 'Wide' },
  { value: 'no_ball', label: 'No Ball' },
  { value: 'bye', label: 'Bye' },
  { value: 'leg_bye', label: 'Leg Bye' },
]

const DISMISSALS: DismissalType[] = [
  'bowled', 'caught', 'lbw', 'run_out', 'stumped', 'hit_wicket', 'retired_hurt',
]

export default function LiveScoringPage() {
  const { matchId } = useParams<{ matchId: string }>()
  const mid = Number(matchId)
  const qc = useQueryClient()
  const { isConnected, lastUpdate } = useMatchWebSocket(mid)

  const [ballType, setBallType] = useState<BallType>('normal')
  const [runs, setRuns] = useState(0)
  const [extraRuns, setExtraRuns] = useState(0)
  const [isWicket, setIsWicket] = useState(false)
  const [dismissal, setDismissal] = useState<DismissalType | null>(null)
  const [dismissedPlayerId, setDismissedPlayerId] = useState<number | null>(null)
  const [isFreeHit, setIsFreeHit] = useState(false)
  const [commentary, setCommentary] = useState('')
  const [showWicketModal, setShowWicketModal] = useState(false)

  const [strikerId, setStrikerId] = useState<number | null>(null)
  const [nonStrikerId, setNonStrikerId] = useState<number | null>(null)
  const [bowlerId, setBowlerId] = useState<number | null>(null)

  // Load match first — always has team1_id / team2_id
  const { data: match, isLoading: matchLoading } = useQuery({
    queryKey: ['match', mid],
    queryFn: () => matchesApi.get(mid),
  })

  const { data: liveData, isLoading: liveLoading, refetch } = useQuery({
    queryKey: ['live', mid],
    queryFn: () => scoringApi.getLiveScore(mid),
    refetchInterval: 8000,
    enabled: !!match,
  })

  // Use dedicated /players endpoint — returns PlayerProfile[] with user data
  const { data: team1Players = [], isLoading: t1Loading } = useQuery({
    queryKey: ['team-players', match?.team1_id],
    queryFn: () => teamsApi.getPlayers(match!.team1_id),
    enabled: !!match?.team1_id,
  })

  const { data: team2Players = [], isLoading: t2Loading } = useQuery({
    queryKey: ['team-players', match?.team2_id],
    queryFn: () => teamsApi.getPlayers(match!.team2_id),
    enabled: !!match?.team2_id,
  })

  useEffect(() => {
    if (lastUpdate) refetch()
  }, [lastUpdate, refetch])

  // Determine batting/bowling player lists from innings, fallback to team1/team2
  const innings = liveData?.current_innings
  const battingTeamId = innings?.batting_team_id ?? match?.team1_id
  const battingPlayers: PlayerProfile[] =
    battingTeamId === match?.team1_id ? team1Players : team2Players
  const bowlingPlayers: PlayerProfile[] =
    battingTeamId === match?.team1_id ? team2Players : team1Players

  // Reset player selections when innings changes
  const [lastInningsId, setLastInningsId] = useState<number | null>(null)
  useEffect(() => {
    if (innings?.id && innings.id !== lastInningsId) {
      setLastInningsId(innings.id)
      setStrikerId(null)
      setNonStrikerId(null)
      setBowlerId(null)
    }
  }, [innings?.id])

  // Auto-fill from last ball ONLY when balls have actually been bowled
  useEffect(() => {
    if (!liveData?.last_five_balls?.length) return  // no balls yet — don't auto-fill
    if (liveData?.striker?.batsman_id && !strikerId)
      setStrikerId(liveData.striker.batsman_id)
    if (liveData?.non_striker?.batsman_id && !nonStrikerId)
      setNonStrikerId(liveData.non_striker.batsman_id)
    if (liveData?.current_bowler?.bowler_id && !bowlerId)
      setBowlerId(liveData.current_bowler.bowler_id)
  }, [liveData])

  const lastFive = liveData?.last_five_balls || []
  const playersLoading = t1Loading || t2Loading

  const recordBall = useMutation({
    mutationFn: (data: Parameters<typeof scoringApi.recordBall>[1]) =>
      scoringApi.recordBall(innings!.id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['live', mid] })
      resetForm()
      toast.success('Ball recorded ✓')
    },
  })

  const undoBall = useMutation({
    mutationFn: () => scoringApi.undoLastBall(innings!.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['live', mid] })
      toast.success('Last ball undone')
    },
  })

  const resetForm = () => {
    setRuns(0); setExtraRuns(0); setBallType('normal')
    setIsWicket(false); setDismissal(null); setDismissedPlayerId(null)
    setIsFreeHit(false); setCommentary(''); setShowWicketModal(false)
  }

  const handleRecord = () => {
    if (!innings) { toast.error('No active innings — start innings first'); return }
    if (!strikerId || !nonStrikerId || !bowlerId) {
      toast.error('Select striker, non-striker and bowler first'); return
    }
    if (strikerId === nonStrikerId) {
      toast.error('Striker and non-striker must be different players'); return
    }
    if (isWicket && !dismissal) { setShowWicketModal(true); return }
    recordBall.mutate({
      batsman_id: strikerId,
      bowler_id: bowlerId,
      non_striker_id: nonStrikerId,
      runs_off_bat: runs,
      extra_runs: extraRuns,
      ball_type: ballType,
      is_wicket: isWicket,
      dismissal_type: dismissal || undefined,
      dismissed_player_id: dismissedPlayerId || strikerId,
      is_free_hit: isFreeHit,
      commentary: commentary || undefined,
    })
  }

  const playerLabel = (p: PlayerProfile) =>
    `${p.user?.full_name ?? `Player #${p.id}`}${p.jersey_number ? ` (#${p.jersey_number})` : ''}`

  if (matchLoading || liveLoading) return (
    <div className="flex justify-center py-20"><Spinner size="lg" /></div>
  )
  if (!match) return (
    <div className="text-center py-20">
      <p className="text-slate-500">Match not found</p>
      <Link to="/matches" className="btn-primary mt-4 inline-block">Back to Matches</Link>
    </div>
  )

  const progressPct = innings ? (innings.total_overs / match.overs) * 100 : 0

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link to={`/matches/${mid}`} className="text-slate-500 hover:text-slate-900 text-sm font-medium">← Match Details</Link>
        <div className="flex items-center gap-2">
          {isConnected
            ? <span className="flex items-center gap-1.5 text-green-600 text-xs font-medium"><span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />Live</span>
            : <span className="text-slate-400 text-xs">Reconnecting...</span>}
          <Badge label="LIVE" color="bg-green-600" />
        </div>
      </div>

      {/* Scoreboard */}
      <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-5 text-white shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-sm font-semibold text-primary-100">{innings?.batting_team?.name ?? match.team1?.name}</span>
            <span className="text-xs text-primary-300 ml-1">batting</span>
          </div>
          <div>
            <span className="text-xs text-primary-300 mr-1">bowling</span>
            <span className="text-sm font-semibold text-primary-100">{innings?.bowling_team?.name ?? match.team2?.name}</span>
          </div>
        </div>
        <div className="text-center mb-3">
          <div className="font-display text-6xl text-white tracking-wider">
            {innings?.total_runs ?? 0}/{innings?.total_wickets ?? 0}
          </div>
          <div className="text-primary-200 text-lg mt-1">
            ({formatOvers(innings?.total_overs ?? 0)}/{match.overs} ov)
          </div>
          {innings?.target && (
            <div className="mt-1 text-sm text-primary-200">
              Target: <span className="text-white font-bold">{innings.target}</span>
              {liveData?.required_runs != null && <span className="ml-2">• Need {liveData.required_runs} off {liveData.balls_remaining} balls</span>}
            </div>
          )}
        </div>
        <div className="h-2 bg-primary-900/40 rounded-full overflow-hidden mb-3">
          <div className="h-full bg-white/70 rounded-full transition-all" style={{ width: `${Math.min(progressPct, 100)}%` }} />
        </div>
        {innings && (
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { label: 'CRR', value: liveData?.current_run_rate?.toFixed(2) ?? '0.00', color: 'text-white' },
              { label: 'RRR', value: liveData?.required_run_rate?.toFixed(2) ?? '—', color: 'text-yellow-300' },
              { label: 'Extras', value: innings.extras_wide + innings.extras_no_ball + innings.extras_bye + innings.extras_leg_bye, color: 'text-white' },
            ].map(s => (
              <div key={s.label} className="bg-white/10 rounded-lg p-2">
                <div className={`font-bold text-lg ${s.color}`}>{s.value}</div>
                <div className="text-primary-200 text-xs">{s.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Last 5 balls */}
      {lastFive.length > 0 && (
        <div className="card">
          <div className="text-xs text-slate-500 font-medium mb-2">Last over</div>
          <div className="flex gap-2 flex-wrap">
            {lastFive.map(b => (
              <div key={b.id} className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border ${getBallColor(b.ball_type, b.is_wicket, b.is_six, b.is_boundary)}`}>
                {getBallLabel(b.ball_type, b.total_runs, b.is_wicket)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Player Selection ── */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-slate-900">🏏 Select Players</h3>
          {playersLoading && (
            <span className="text-xs text-amber-600 bg-amber-50 border border-amber-200 px-2 py-1 rounded-lg">
              Loading players…
            </span>
          )}
          {!playersLoading && battingPlayers.length === 0 && bowlingPlayers.length === 0 && (
            <span className="text-xs text-red-600 bg-red-50 border border-red-200 px-2 py-1 rounded-lg">
              No players found in these teams
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Striker */}
          <div>
            <label className="block text-xs font-semibold text-primary-700 mb-1">
              ⚡ Striker (Batsman)
              {battingPlayers.length > 0 && <span className="text-slate-400 font-normal ml-1">({battingPlayers.length} players)</span>}
            </label>
            <select
              value={strikerId ?? ''}
              onChange={e => {
                const id = e.target.value ? Number(e.target.value) : null
                if (id && id === nonStrikerId) {
                  toast.error('Striker and non-striker must be different players')
                  return
                }
                setStrikerId(id)
              }}
              className={`input text-sm ${strikerId && strikerId === nonStrikerId ? 'border-red-400 ring-1 ring-red-400' : ''}`}
            >
              <option value="">— Select striker —</option>
              {battingPlayers.map(p => (
                <option key={p.id} value={p.id}>
                  {playerLabel(p)}{p.id === nonStrikerId ? ' (non-striker)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Non-striker */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Non-Striker
              {battingPlayers.length > 0 && <span className="text-slate-400 font-normal ml-1">({battingPlayers.length} players)</span>}
            </label>
            <select
              value={nonStrikerId ?? ''}
              onChange={e => {
                const id = e.target.value ? Number(e.target.value) : null
                if (id && id === strikerId) {
                  toast.error('Non-striker must be a different player from the striker')
                  return
                }
                setNonStrikerId(id)
              }}
              className={`input text-sm ${nonStrikerId && nonStrikerId === strikerId ? 'border-red-400 ring-1 ring-red-400' : ''}`}
            >
              <option value="">— Select non-striker —</option>
              {battingPlayers.map(p => (
                <option key={p.id} value={p.id}>
                  {playerLabel(p)}{p.id === strikerId ? ' (striker)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Bowler */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              🎳 Bowler
              {bowlingPlayers.length > 0 && <span className="text-slate-400 font-normal ml-1">({bowlingPlayers.length} players)</span>}
            </label>
            <select
              value={bowlerId ?? ''}
              onChange={e => setBowlerId(e.target.value ? Number(e.target.value) : null)}
              className="input text-sm"
            >
              <option value="">— Select bowler —</option>
              {bowlingPlayers.map(p => (
                <option key={p.id} value={p.id}>
                  {playerLabel(p)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Conflict warning */}
        {strikerId && nonStrikerId && strikerId === nonStrikerId && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600 font-medium">
            ⚠️ Striker and non-striker cannot be the same player. Please select different players.
          </div>
        )}

        {/* Selected summary chips */}
        {(strikerId || nonStrikerId || bowlerId) && (
          <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-100">
            {strikerId && (
              <span className="text-xs bg-primary-100 text-primary-700 border border-primary-200 px-2 py-1 rounded-full font-medium">
                ⚡ {battingPlayers.find(p => p.id === strikerId)?.user?.full_name ?? `#${strikerId}`}
              </span>
            )}
            {nonStrikerId && (
              <span className="text-xs bg-slate-100 text-slate-700 border border-slate-200 px-2 py-1 rounded-full font-medium">
                🏃 {battingPlayers.find(p => p.id === nonStrikerId)?.user?.full_name ?? `#${nonStrikerId}`}
              </span>
            )}
            {bowlerId && (
              <span className="text-xs bg-orange-100 text-orange-700 border border-orange-200 px-2 py-1 rounded-full font-medium">
                🎳 {bowlingPlayers.find(p => p.id === bowlerId)?.user?.full_name ?? `#${bowlerId}`}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Live batsmen stats */}
      {liveData && (liveData.striker || liveData.non_striker) && (
        <div className="grid grid-cols-2 gap-3">
          {liveData.striker && (
            <div className="card border-primary-300 bg-primary-50">
              <div className="text-xs text-primary-600 font-semibold mb-1">⚡ Striker</div>
              <div className="font-semibold text-slate-900 text-sm truncate">{liveData.striker.batsman?.user?.full_name ?? `Player #${liveData.striker.batsman_id}`}</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {liveData.striker.runs} <span className="text-base text-slate-500">({liveData.striker.balls_faced})</span>
              </div>
              <div className="flex gap-3 text-xs text-slate-500 mt-1">
                <span>SR: {calcStrikeRate(liveData.striker.runs, liveData.striker.balls_faced)}</span>
                <span>4s: {liveData.striker.fours}</span>
                <span>6s: {liveData.striker.sixes}</span>
              </div>
            </div>
          )}
          {liveData.non_striker && (
            <div className="card">
              <div className="text-xs text-slate-500 font-semibold mb-1">Non-striker</div>
              <div className="font-semibold text-slate-900 text-sm truncate">{liveData.non_striker.batsman?.user?.full_name ?? `Player #${liveData.non_striker.batsman_id}`}</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {liveData.non_striker.runs} <span className="text-base text-slate-500">({liveData.non_striker.balls_faced})</span>
              </div>
              <div className="flex gap-3 text-xs text-slate-500 mt-1">
                <span>SR: {calcStrikeRate(liveData.non_striker.runs, liveData.non_striker.balls_faced)}</span>
                <span>4s: {liveData.non_striker.fours}</span>
                <span>6s: {liveData.non_striker.sixes}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Live bowler stats */}
      {liveData?.current_bowler && (
        <div className="card">
          <div className="text-xs text-slate-500 font-semibold mb-1">🎳 Current Bowler</div>
          <div className="flex justify-between items-center">
            <div className="font-semibold text-slate-900">{liveData.current_bowler.bowler?.user?.full_name ?? `Bowler #${liveData.current_bowler.bowler_id}`}</div>
            <div className="text-right text-sm">
              <span className="text-slate-900 font-bold">{liveData.current_bowler.wickets}/{liveData.current_bowler.runs}</span>
              <span className="text-slate-500 ml-1">({formatOvers(liveData.current_bowler.overs)})</span>
              <span className="text-slate-500 ml-2">Econ: {liveData.current_bowler.economy_rate.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}

      {/* ── Scoring Controls ── */}
      {innings && !innings.is_completed ? (
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900">Score This Ball</h3>
            <button onClick={() => undoBall.mutate()} disabled={undoBall.isPending}
              className="text-xs text-slate-500 hover:text-red-600 transition-colors font-medium">
              ↩ Undo Last Ball
            </button>
          </div>

          {/* Ball type */}
          <div>
            <div className="text-xs font-semibold text-slate-600 mb-2">Ball Type</div>
            <div className="flex gap-2 flex-wrap">
              {BALL_TYPES.map(bt => (
                <button key={bt.value} onClick={() => setBallType(bt.value)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                    ballType === bt.value
                      ? 'border-primary-500 bg-primary-600 text-white shadow-sm'
                      : 'border-slate-300 text-slate-600 hover:border-primary-400 bg-white'
                  }`}>
                  {bt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Runs */}
          <div>
            <div className="text-xs font-semibold text-slate-600 mb-2">Runs Off Bat</div>
            <div className="flex gap-2 flex-wrap">
              {[0, 1, 2, 3, 4, 5, 6].map(r => (
                <button key={r} onClick={() => setRuns(r)}
                  className={`w-11 h-11 rounded-xl text-lg font-bold transition-all border ${
                    runs === r
                      ? r === 4 ? 'border-blue-500 bg-blue-500 text-white shadow-md'
                        : r === 6 ? 'border-purple-500 bg-purple-500 text-white shadow-md'
                        : 'border-primary-500 bg-primary-600 text-white shadow-md'
                      : 'border-slate-300 text-slate-700 hover:border-primary-400 bg-white hover:bg-primary-50'
                  }`}>
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Extra runs */}
          {(ballType !== 'normal') && (
            <div>
              <div className="text-xs font-semibold text-slate-600 mb-2">Extra Runs</div>
              <div className="flex gap-2">
                {[0, 1, 2, 3, 4].map(r => (
                  <button key={r} onClick={() => setExtraRuns(r)}
                    className={`w-10 h-10 rounded-lg text-sm font-bold transition-all border ${
                      extraRuns === r
                        ? 'border-yellow-500 bg-yellow-500 text-white'
                        : 'border-slate-300 text-slate-600 bg-white hover:border-yellow-400'
                    }`}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Wicket / Free hit */}
          <div className="flex gap-6 flex-wrap">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input type="checkbox" checked={isWicket}
                onChange={e => { setIsWicket(e.target.checked); if (e.target.checked) setShowWicketModal(true) }}
                className="w-4 h-4 accent-red-500" />
              <span className="text-sm text-slate-700 font-medium">🔴 Wicket</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input type="checkbox" checked={isFreeHit} onChange={e => setIsFreeHit(e.target.checked)}
                className="w-4 h-4 accent-yellow-500" />
              <span className="text-sm text-slate-700 font-medium">⭐ Free Hit</span>
            </label>
          </div>

          {isWicket && dismissal && (
            <div className="flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded-lg">
              <span className="text-red-600 text-sm font-medium capitalize">🔴 {dismissal.replace(/_/g, ' ')}</span>
              <button onClick={() => setShowWicketModal(true)} className="text-xs text-red-500 underline ml-auto">Change</button>
            </div>
          )}

          <input value={commentary} onChange={e => setCommentary(e.target.value)}
            placeholder="Add commentary (optional)..." className="input text-sm" />

          <button onClick={handleRecord}
            disabled={recordBall.isPending || !strikerId || !nonStrikerId || !bowlerId}
            className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2">
            {recordBall.isPending ? <Spinner size="sm" /> : '🏏'}
            Record — {runs} run{runs !== 1 ? 's' : ''}
            {ballType !== 'normal' ? ` (${ballType.replace(/_/g, ' ')})` : ''}
            {isWicket ? ' + WICKET' : ''}
          </button>
        </div>
      ) : innings?.is_completed ? (
        <div className="card text-center py-8 bg-green-50 border-green-200">
          <div className="text-4xl mb-2">✅</div>
          <h3 className="text-lg font-bold text-green-800">Innings Completed</h3>
          <p className="text-green-600 text-sm mt-1">
            {innings.batting_team?.name}: {innings.total_runs}/{innings.total_wickets} ({formatOvers(innings.total_overs)} ov)
          </p>
        </div>
      ) : (
        <div className="card text-center py-6 bg-amber-50 border-amber-200">
          <p className="text-amber-700 font-medium">Match not started yet. Start innings from Match Details.</p>
        </div>
      )}

      {/* Wicket Modal */}
      <Modal open={showWicketModal} onClose={() => { setShowWicketModal(false); setIsWicket(false) }} title="Select Dismissal Type">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {DISMISSALS.map(d => (
              <button key={d} onClick={() => { setDismissal(d); setShowWicketModal(false) }}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium border transition-all capitalize ${
                  dismissal === d
                    ? 'border-red-500 bg-red-600 text-white'
                    : 'border-slate-300 text-slate-700 hover:border-red-400 hover:bg-red-50 bg-white'
                }`}>
                {d.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
          {battingPlayers.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Dismissed Player</label>
              <select
                value={dismissedPlayerId ?? strikerId ?? ''}
                onChange={e => setDismissedPlayerId(e.target.value ? Number(e.target.value) : null)}
                className="input text-sm"
              >
                <option value="">— Select player —</option>
                {battingPlayers.map(p => (
                  <option key={p.id} value={p.id}>{playerLabel(p)}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </Modal>

      {/* Previous innings */}
      {liveData && liveData.innings_history.length > 0 && (
        <div className="card">
          <h3 className="font-bold text-slate-900 mb-3">Previous Innings</h3>
          {liveData.innings_history.map(inn => (
            <div key={inn.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
              <div>
                <div className="text-sm font-medium text-slate-700">{inn.batting_team?.name}</div>
                <div className="text-xs text-slate-500">Innings {inn.innings_number}</div>
              </div>
              <div className="text-right">
                <div className="font-bold text-slate-900">{inn.total_runs}/{inn.total_wickets}</div>
                <div className="text-xs text-slate-500">({formatOvers(inn.total_overs)} ov)</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
