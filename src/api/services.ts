import apiClient from './client'
import type {
  User, TokenResponse, Team, Tournament, Match, Innings,
  ScorecardData, LiveScore, BattingLeaderboard, BowlingLeaderboard,
  PointsTableEntry, Notification, Ball,
} from '@/types'

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (data: { email: string; username: string; full_name: string; password: string; phone?: string }) =>
    apiClient.post<User>('/auth/register', data).then(r => r.data),

  login: (email: string, password: string) =>
    apiClient.post<TokenResponse>('/auth/login', { email, password }).then(r => r.data),

  logout: (refresh_token: string) =>
    apiClient.post('/auth/logout', { refresh_token }),

  me: () => apiClient.get<User>('/auth/me').then(r => r.data),

  updateProfile: (data: Partial<User>) =>
    apiClient.patch<User>('/auth/me', data).then(r => r.data),

  uploadPhoto: (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return apiClient.post<User>('/auth/me/photo', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data)
  },
}

// ─── Teams ────────────────────────────────────────────────────────────────────

export const teamsApi = {
  // BNI teams route returns {success, data:[...]} — unwrap .data
  list: (params?: { search?: string; city?: string; page?: number }) =>
    apiClient.get<{ data: Team[] }>('/teams', { params }).then(r =>
      Array.isArray(r.data) ? r.data : (r.data as any).data ?? []
    ),

  get: (id: number) => apiClient.get<Team>(`/teams/${id}`).then(r => r.data),

  create: (data: { name: string; short_name?: string; city?: string; description?: string }) =>
    apiClient.post<Team>('/teams', data).then(r => r.data),

  update: (id: number, data: Partial<Team>) =>
    apiClient.patch<Team>(`/teams/${id}`, data).then(r => r.data),

  delete: (id: number) => apiClient.delete(`/teams/${id}`),

  uploadLogo: (id: number, file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return apiClient.post<Team>(`/teams/${id}/logo`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data)
  },

  addPlayer: (teamId: number, data: { user_id: number; jersey_number?: number; is_wicket_keeper?: boolean }) =>
    apiClient.post(`/teams/${teamId}/players`, data).then(r => r.data),

  getPlayers: (teamId: number) =>
    apiClient.get<import('@/types').PlayerProfile[]>(`/teams/${teamId}/players`).then(r => r.data),

  removePlayer: (teamId: number, playerId: number) =>
    apiClient.delete(`/teams/${teamId}/players/${playerId}`),

  setCaptain: (teamId: number, playerId: number) =>
    apiClient.patch<Team>(`/teams/${teamId}/captain/${playerId}`).then(r => r.data),
}

// ─── Tournaments ──────────────────────────────────────────────────────────────

export const tournamentsApi = {
  list: (params?: { search?: string; status?: string; city?: string; page?: number }) =>
    apiClient.get<Tournament[]>('/tournaments', { params }).then(r => r.data),

  get: (id: number) => apiClient.get<Tournament>(`/tournaments/${id}`).then(r => r.data),

  create: (data: Partial<Tournament>) =>
    apiClient.post<Tournament>('/tournaments', data).then(r => r.data),

  update: (id: number, data: Partial<Tournament>) =>
    apiClient.patch<Tournament>(`/tournaments/${id}`, data).then(r => r.data),

  addTeam: (tournamentId: number, teamId: number) =>
    apiClient.post(`/tournaments/${tournamentId}/teams/${teamId}`),

  generateFixtures: (tournamentId: number) =>
    apiClient.post(`/tournaments/${tournamentId}/generate-fixtures`),

  getPointsTable: (tournamentId: number) =>
    apiClient.get<PointsTableEntry[]>(`/tournaments/${tournamentId}/points-table`).then(r => r.data),

  getMatches: (tournamentId: number, status?: string) =>
    apiClient.get<Match[]>(`/tournaments/${tournamentId}/matches`, { params: { status } }).then(r => r.data),

  uploadBanner: (id: number, file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return apiClient.post<Tournament>(`/tournaments/${id}/banner`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data)
  },
}

// ─── Matches (CricPro scoring engine) ────────────────────────────────────────

export const matchesApi = {
  // CricPro scoring matches — plain array response
  list: (params?: { status?: string; team_id?: number; page?: number; page_size?: number }) =>
    apiClient.get<Match[]>('/scoring/matches', { params }).then(r => r.data),

  live: () => apiClient.get<Match[]>('/scoring/matches/live').then(r => r.data),

  get: (id: number) => apiClient.get<Match>(`/scoring/matches/${id}`).then(r => r.data),

  create: (data: Partial<Match>) =>
    apiClient.post<Match>('/scoring/matches', data).then(r => r.data),

  update: (id: number, data: Partial<Match>) =>
    apiClient.patch<Match>(`/scoring/matches/${id}`, data).then(r => r.data),

  recordToss: (id: number, data: { toss_winner_id: number; toss_decision: string }) =>
    apiClient.post<Match>(`/scoring/matches/${id}/toss`, data).then(r => r.data),

  setPlayingXI: (id: number, data: { team_id: number; player_ids: number[] }) =>
    apiClient.post(`/scoring/matches/${id}/playing-xi`, data),

  startInnings: (id: number) =>
    apiClient.post<Innings>(`/scoring/matches/${id}/start-innings`).then(r => r.data),

  getScorecard: (id: number) =>
    apiClient.get<ScorecardData[]>(`/scoring/matches/${id}/scorecard`).then(r => r.data),
}

// ─── Scoring ──────────────────────────────────────────────────────────────────

export const scoringApi = {
  recordBall: (inningsId: number, data: {
    batsman_id: number
    bowler_id: number
    non_striker_id: number
    runs_off_bat?: number
    extra_runs?: number
    ball_type?: string
    is_wicket?: boolean
    dismissal_type?: string
    dismissed_player_id?: number
    fielder_id?: number
    is_free_hit?: boolean
    commentary?: string
  }) => apiClient.post<Ball>(`/scoring/innings/${inningsId}/ball`, data).then(r => r.data),

  undoLastBall: (inningsId: number) =>
    apiClient.post(`/scoring/innings/${inningsId}/undo`),

  getLiveScore: (matchId: number) =>
    apiClient.get<LiveScore>(`/scoring/matches/${matchId}/live`).then(r => r.data),
}

// ─── Players (CricPro) ───────────────────────────────────────────────────────

export const playersApi = {
  list: (params?: { search?: string; team_id?: string }) =>
    apiClient.get<any[]>('/cricpro/players', { params }).then(r => r.data),

  myPerformance: () =>
    apiClient.get('/cricpro/players/me').then(r => r.data),
}

// ─── Stats ────────────────────────────────────────────────────────────────────

export const statsApi = {
  battingLeaderboard: (params?: { tournament_id?: number; limit?: number }) =>
    apiClient.get<BattingLeaderboard[]>('/stats/leaderboard/batting', { params }).then(r => r.data),

  bowlingLeaderboard: (params?: { tournament_id?: number; limit?: number }) =>
    apiClient.get<BowlingLeaderboard[]>('/stats/leaderboard/bowling', { params }).then(r => r.data),

  playerStats: (playerId: number) =>
    apiClient.get(`/stats/player/${playerId}`).then(r => r.data),
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export const adminApi = {
  dashboard: () => apiClient.get('/admin/dashboard').then(r => r.data),

  listUsers: (params?: { search?: string; role?: string; page?: number }) =>
    apiClient.get<User[]>('/admin/users', { params }).then(r => r.data),

  updateRole: (userId: number, role: string) =>
    apiClient.patch(`/admin/users/${userId}/role`, null, { params: { role } }),

  toggleActive: (userId: number) =>
    apiClient.patch(`/admin/users/${userId}/toggle-active`),
}

// ─── Notifications ────────────────────────────────────────────────────────────

export const notificationsApi = {
  list: (params?: { unread_only?: boolean }) =>
    apiClient.get<Notification[]>('/notifications', { params }).then(r => r.data),

  markRead: (id: number) => apiClient.patch(`/notifications/${id}/read`),

  markAllRead: () => apiClient.patch('/notifications/read-all'),
}
