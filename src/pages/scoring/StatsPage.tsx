import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { statsApi } from '@/api/services'
import { Avatar, Spinner, TabBar, EmptyState } from '@/components/common'
import type { BattingLeaderboard, BowlingLeaderboard } from '@/types'

function BattingBoard() {
  const { data, isLoading } = useQuery({
    queryKey: ['stats', 'batting'],
    queryFn: () => statsApi.battingLeaderboard({ limit: 20 }),
  })
  if (isLoading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>
  if (!data || data.length === 0) return <EmptyState icon="🏏" title="No batting stats yet" />
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-700 text-slate-400 font-medium">
            <th className="text-left py-3 px-2">#</th>
            <th className="text-left py-3 px-2">Batsman</th>
            <th className="text-center py-3 px-2">Inn</th>
            <th className="text-center py-3 px-2">Runs</th>
            <th className="text-center py-3 px-2">HS</th>
            <th className="text-center py-3 px-2">Avg</th>
            <th className="text-center py-3 px-2">4s</th>
            <th className="text-center py-3 px-2">6s</th>
          </tr>
        </thead>
        <tbody>
          {data.map((b, i) => (
            <tr key={b.player_id} className="border-b border-slate-800 hover:bg-slate-800/40 transition-colors">
              <td className="py-3 px-2">
                <span className={`font-bold ${i === 0 ? 'text-yellow-400' : i === 1 ? 'text-slate-300' : i === 2 ? 'text-amber-600' : 'text-slate-500'}`}>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                </span>
              </td>
              <td className="py-3 px-2">
                <div className="flex items-center gap-2">
                  <Avatar name={b.player_name} photo={b.photo} size="sm" />
                  <div>
                    <div className="font-medium text-white">{b.player_name}</div>
                    <div className="text-xs text-slate-500">@{b.username}</div>
                  </div>
                </div>
              </td>
              <td className="py-3 px-2 text-center text-slate-300">{b.innings}</td>
              <td className="py-3 px-2 text-center font-bold text-primary-400">{b.total_runs}</td>
              <td className="py-3 px-2 text-center text-white">{b.highest_score}</td>
              <td className="py-3 px-2 text-center text-slate-300">{b.average}</td>
              <td className="py-3 px-2 text-center text-blue-400">{b.fours}</td>
              <td className="py-3 px-2 text-center text-purple-400">{b.sixes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function BowlingBoard() {
  const { data, isLoading } = useQuery({
    queryKey: ['stats', 'bowling'],
    queryFn: () => statsApi.bowlingLeaderboard({ limit: 20 }),
  })
  if (isLoading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>
  if (!data || data.length === 0) return <EmptyState icon="🎳" title="No bowling stats yet" />
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-700 text-slate-400 font-medium">
            <th className="text-left py-3 px-2">#</th>
            <th className="text-left py-3 px-2">Bowler</th>
            <th className="text-center py-3 px-2">Inn</th>
            <th className="text-center py-3 px-2">Wkts</th>
            <th className="text-center py-3 px-2">Runs</th>
            <th className="text-center py-3 px-2">Overs</th>
            <th className="text-center py-3 px-2">Econ</th>
            <th className="text-center py-3 px-2">Avg</th>
          </tr>
        </thead>
        <tbody>
          {data.map((b, i) => (
            <tr key={b.player_id} className="border-b border-slate-800 hover:bg-slate-800/40 transition-colors">
              <td className="py-3 px-2">
                <span className={`font-bold ${i === 0 ? 'text-yellow-400' : i === 1 ? 'text-slate-300' : i === 2 ? 'text-amber-600' : 'text-slate-500'}`}>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                </span>
              </td>
              <td className="py-3 px-2">
                <div className="flex items-center gap-2">
                  <Avatar name={b.player_name} photo={b.photo} size="sm" />
                  <div>
                    <div className="font-medium text-white">{b.player_name}</div>
                    <div className="text-xs text-slate-500">@{b.username}</div>
                  </div>
                </div>
              </td>
              <td className="py-3 px-2 text-center text-slate-300">{b.innings}</td>
              <td className="py-3 px-2 text-center font-bold text-primary-400">{b.total_wickets}</td>
              <td className="py-3 px-2 text-center text-white">{b.total_runs_conceded}</td>
              <td className="py-3 px-2 text-center text-slate-300">{b.overs_bowled}</td>
              <td className="py-3 px-2 text-center text-green-400">{b.economy}</td>
              <td className="py-3 px-2 text-center text-slate-300">{b.average}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const TABS = [
  { key: 'batting', label: 'Batting', icon: '🏏' },
  { key: 'bowling', label: 'Bowling', icon: '🎳' },
]

export default function StatsPage() {
  const [tab, setTab] = useState('batting')
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Leaderboards</h1>
        <p className="text-slate-400 text-sm mt-1">Top performers across all matches</p>
      </div>
      <TabBar tabs={TABS} active={tab} onChange={setTab} />
      <div className="card">
        {tab === 'batting' && <BattingBoard />}
        {tab === 'bowling' && <BowlingBoard />}
      </div>
    </div>
  )
}
