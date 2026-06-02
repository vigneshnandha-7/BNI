import type { Match, Team } from "@/types/tournament";

/**
 * ROUND-ROBIN LOGIC — 4 teams per group
 * ─────────────────────────────────────────────────────────────────────────────
 * 4 teams per group → C(4,2) = 6 unique matches (every team plays every other).
 *
 * ONE SPIN = ALL 6 MATCHES revealed at once. No multi-round complexity.
 * No duplicates — each pair appears exactly once.
 *
 * Match numbering:
 *   Group A: matches 1–6
 *   Group B: matches 7–12
 *   Group C: matches 13–18
 *   Group D: matches 19–24
 */

/**
 * Generate ALL 6 round-robin matches for 4 teams.
 * Returns matches sorted by match number (ascending).
 */
export function generateRoundRobin(
  teams: Team[],
  matchNumberStart: number,
): Match[] {
  const matches: Match[] = [];
  let num = matchNumberStart;
  for (let i = 0; i < teams.length; i++) {
    for (let j = i + 1; j < teams.length; j++) {
      matches.push({
        matchNumber: num++,
        groupId: teams[0].groupId,
        team1: teams[i],
        team2: teams[j],
      });
    }
  }
  return matches;
}

/**
 * One spin reveals ALL matches for the group.
 * The "spun team" is just the team the spinner landed on — all 6 matches
 * are returned regardless (no partial reveal, no duplicate filtering needed).
 *
 * @param _team       The team the spinner landed on (unused in logic, kept for API compat)
 * @param _spinOrder  Spin history (unused — single-spin model)
 * @param allMatches  Full 6-match round-robin schedule
 */
export function getMatchesForSpun(
  _team: Team,
  _spinOrder: Team[],
  allMatches: Match[],
): Match[] {
  // Return all matches — one spin reveals everything, no duplicates possible
  return [...allMatches];
}

/** Fisher-Yates shuffle — returns a new shuffled array */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Legacy export aliases
export { generateRoundRobin as generateSelectedTeamMatches, generateRoundRobin as generatePairings };
