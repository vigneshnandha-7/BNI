import { useState } from "react";
import { TEAM_SQUADS } from "@/data/teamSquads";
import { TEAM_LOGOS } from "@/lib/logos";

type StandingRow = {
  pos: number;
  team: string;
  short: string;
  p: number;
  w: number;
  l: number;
  nrr: string;
  pts: number;
};

const standings: StandingRow[] = TEAM_SQUADS.map((team, index) => ({
  pos: index + 1,
  team: team.name,
  short: team.short,
  p: 0,
  w: 0,
  l: 0,
  nrr: "0.000",
  pts: 0,
}));

const initialsFromName = (value: string) =>
  value
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();

const TeamLogoAvatar = ({ teamCode, teamName }: { teamCode: string; teamName: string }) => {
  const [logoError, setLogoError] = useState(false);
  const logoSrc = TEAM_LOGOS[teamCode];

  if (!logoSrc || logoError) {
    return (
      <div className="flex h-7 w-7 items-center justify-center rounded-full border border-primary/45 bg-primary/10 font-heading text-[10px] font-bold text-foreground">
        {initialsFromName(teamName)}
      </div>
    );
  }

  return (
    <img
      src={logoSrc}
      alt={`${teamName} logo`}
      className="h-7 w-7 rounded-full object-contain"
      loading="lazy"
      onError={() => setLogoError(true)}
    />
  );
};

const PointsTable = () => {
  return (
    <section id="points-table" className="relative overflow-hidden min-h-[calc(100vh-4rem)] px-4 pt-6 pb-12 md:pb-16 bg-gradient-to-b from-[#FFFFFF] to-[#3F0470]">
      <div className="with-side-pattern absolute inset-0 pointer-events-none z-0 opacity-40"></div>
      <div className="container relative z-10 mx-auto">
        <h2 className="mb-8 text-center font-heading text-3xl font-bold uppercase text-[#6C2691] md:text-4xl">Points Table</h2>

        <div className="rounded-xl overflow-hidden bg-white shadow-xl border border-[#6C2691]/20 overflow-x-auto">
          <table className="w-full min-w-[620px] text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#6C2691] text-white">
                <th className="px-2 py-3 text-left font-heading sm:px-4">POS</th>
                <th className="px-2 py-3 text-left font-heading sm:px-4">TEAM</th>
                <th className="px-2 py-3 text-center font-heading sm:px-4">P</th>
                <th className="px-2 py-3 text-center font-heading sm:px-4">W</th>
                <th className="px-2 py-3 text-center font-heading sm:px-4">L</th>
                <th className="px-2 py-3 text-center font-heading sm:px-4">NRR</th>
                <th className="px-2 py-3 text-center font-heading sm:px-4">PTS</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((row, index) => (
                <tr
                  key={row.short}
                  className={`animate-fade-up border-t border-slate-200 transition-colors hover:bg-slate-50 ${row.pos <= 4 ? "bg-slate-50" : "bg-white"}`}
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <td className="px-2 py-3 font-bold text-slate-800 sm:px-4 text-center">{row.pos}</td>
                  <td className="px-2 py-3 sm:px-4">
                    <div className="flex items-center gap-2">
                      <TeamLogoAvatar teamCode={row.short} teamName={row.team} />
                      <span className="font-heading font-semibold text-slate-900 sm:hidden">{row.short}</span>
                      <span className="hidden font-heading font-semibold text-slate-900 sm:inline">{row.team}</span>
                    </div>
                  </td>
                  <td className="px-2 py-3 text-center text-slate-700 sm:px-4">{row.p}</td>
                  <td className="px-2 py-3 text-center font-semibold text-slate-700 sm:px-4">{row.w}</td>
                  <td className="px-2 py-3 text-center font-semibold text-slate-700 sm:px-4">{row.l}</td>
                  <td className="px-2 py-3 text-center text-slate-700 sm:px-4">{row.nrr}</td>
                  <td className="px-2 py-3 text-center font-heading font-bold text-slate-900 sm:px-4">{row.pts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-center text-xs text-white/80">Top 4 teams (highlighted) qualify for the playoffs</p>
      </div>
    </section>
  );
};

export default PointsTable;
