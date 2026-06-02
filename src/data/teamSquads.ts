type SquadMember = {
  name: string;
  role: string;
  info: string;
  img: string;
  membershipYears?: number;
};

// 4 groups × 4 teams = 16 teams → C(4,2) = 6 matches per group (one spin reveals all 6)
export const TEAM_DEFS = [
  // Group A
  { name: "BNI Azpire",      short: "AZP" },
  { name: "BNI Benchmark",   short: "BMK" },
  { name: "BNI Champions",   short: "CHP" },
  { name: "BNI Dynamic",     short: "DYN" },
  // Group B
  { name: "BNI Emperor",     short: "EMP" },
  { name: "BNI Fortune",     short: "FOR" },
  { name: "BNI Gladiators",  short: "GLD" },
  { name: "BNI Harmony",     short: "HMY" },
  // Group C
  { name: "BNI Icons",       short: "ICN" },
  { name: "BNI Jaaguar",     short: "JAG" },
  { name: "BNI Kings",       short: "KNG" },
  { name: "BNI Legends",     short: "LGD" },
  // Group D
  { name: "BNI Millionaire", short: "MLN" },
  { name: "BNI Nest",        short: "NST" },
  { name: "BNI Prince",      short: "PRC" },
  { name: "BNI Spark",       short: "SPK" },
] as const;

// Empty squad — all players come from the registration DB
export const TEAM_SQUADS = TEAM_DEFS.map(team => ({
  name:    team.name,
  short:   team.short,
  captain: "TBD",
  members: [] as SquadMember[],
}));
 