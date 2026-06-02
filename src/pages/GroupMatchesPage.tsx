import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  loadMatchScheduleSnapshot,
  loadMatchScheduleSnapshotAsync,
  type MatchScheduleSnapshot,
} from "@/lib/matchScheduleStorage";
import { TEAM_DEFS } from "@/data/teamSquads";

const TEAM_NAMES    = TEAM_DEFS.map(t => t.name);
const TEAMS_PER_GROUP = 5;

function teamName(snap: MatchScheduleSnapshot | null, idx: number) {
  return snap?.slotToTeamName?.[idx]?.trim() || TEAM_NAMES[idx] || `Team ${idx + 1}`;
}

const GroupMatchesPage = () => {
  const { id }     = useParams();
  const navigate   = useNavigate();

  const [snapshot, setSnapshot] = useState<MatchScheduleSnapshot | null>(
    () => loadMatchScheduleSnapshot()
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMatchScheduleSnapshotAsync()
      .then(snap => { if (snap) setSnapshot(snap); })
      .finally(() => setLoading(false));
  }, []);

  const groupId     = Number(id);
  const safeGroupId = isNaN(groupId) || groupId < 1 || groupId > 4 ? 1 : groupId;

  // Slot indices for this group (0-based)
  const groupStart  = (safeGroupId - 1) * TEAMS_PER_GROUP;
  const groupSlots  = new Set(
    Array.from({ length: TEAMS_PER_GROUP }, (_, i) => groupStart + i)
  );

  // Teams in this group
  const groupTeams = Array.from(groupSlots).map(slot => ({
    slot,
    name: teamName(snapshot, slot),
  }));

  // All matches from schedule that involve BOTH teams from this group
  const allMatches   = snapshot?.schedulePlan ?? [];
  const revealedCount = snapshot?.revealedCount ?? 0;

  const groupMatches = allMatches.filter(
    m => groupSlots.has(m.team1) && groupSlots.has(m.team2)
  );

  const revealedMatches = groupMatches.filter(m => m.slot <= revealedCount);
  const hiddenCount     = groupMatches.length - revealedMatches.length;

  return (
    <section className="relative flex min-h-screen flex-col overflow-hidden bg-gradient-to-b from-[#6C2691] to-[#3F0470] px-3 pb-6 pt-6 sm:px-4">
      <div className="with-side-pattern-light absolute inset-0 pointer-events-none z-0"></div>

      {/* Header */}
      <div className="relative z-10 mb-6 grid grid-cols-[auto_1fr_auto] items-center gap-2 sm:mb-8">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-sm shadow-[0_0_15px_rgba(0,0,0,0.2)] transition-transform hover:scale-105 hover:bg-white/20"
          aria-label="Go back"
        >
          <ArrowLeft className="h-5 w-5 text-white" />
        </button>
        <h2 className="text-center font-heading text-2xl font-bold uppercase tracking-wide text-white sm:text-3xl">
          Group {safeGroupId} Matches
        </h2>
        <span className="h-10 w-10" aria-hidden="true" />
      </div>

      {loading ? (
        <div className="relative z-10 flex flex-1 items-center justify-center">
          <p className="text-white/80 text-sm">Loading...</p>
        </div>
      ) : (
        <div className="relative z-10 flex-1 space-y-6">

          {/* Teams in this group */}
          <div className="flex flex-wrap justify-center gap-2">
            {groupTeams.map(t => (
              <span
                key={t.slot}
                className="rounded-full border border-white/20 bg-white/10 backdrop-blur-sm px-3 py-1 text-xs font-semibold text-white"
              >
                {t.name}
              </span>
            ))}
          </div>

          {/* Revealed matches */}
          {revealedMatches.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="rounded-2xl border border-[#6C2691]/20 bg-white px-8 py-12 shadow-xl">
                <p className="font-heading text-lg font-bold text-[#6C2691]">No matches revealed yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {groupMatches.length === 0
                    ? "No matches scheduled for this group."
                    : `${hiddenCount} match${hiddenCount !== 1 ? "es" : ""} scheduled — check back soon!`}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid w-full grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 [perspective:1200px]">
              {revealedMatches.map((match, index) => {
                const t1 = teamName(snapshot, match.team1);
                const t2 = teamName(snapshot, match.team2);

                return (
                  <div
                    key={match.slot}
                    className={cn(
                      "group relative flex flex-col justify-between rounded-xl border-2 border-[#6C2691]/20 p-3 sm:p-4",
                      "bg-white",
                      "shadow-[0_8px_25px_rgba(108,38,145,0.15)]",
                      "transition duration-500 md:hover:-translate-y-1 md:hover:scale-[1.02]",
                      "hover:shadow-[0_12px_35px_rgba(108,38,145,0.3)] hover:border-[#6C2691]/50",
                      "animate-[cardAttach_.9s_cubic-bezier(0.22,1,0.36,1)]"
                    )}
                    style={{ animationDelay: `${index * 80}ms` }}
                  >
                    {/* Match badge */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="rounded-full bg-[#6C2691] px-2 py-1 text-[10px] font-bold text-white shadow">
                        Match {match.slot}
                      </span>
                    </div>

                    {/* Teams */}
                    <div className="relative flex items-center justify-center gap-2 sm:gap-3 py-2">
                      <p className="max-w-[42%] truncate text-[13px] font-semibold uppercase sm:text-[16px] transform -translate-x-6 opacity-0 animate-[slideLeft_.4s_ease_forwards] text-foreground">
                        {t1}
                      </p>
                      <p className="relative text-[16px] font-bold text-[#6C2691] sm:text-[20px] animate-[vsPop_.5s]">
                        VS
                      </p>
                      <p className="max-w-[42%] truncate text-[13px] font-semibold uppercase sm:text-[16px] transform translate-x-6 opacity-0 animate-[slideRight_.4s_ease_forwards] text-foreground">
                        {t2}
                      </p>
                      <div className="absolute h-[2px] w-14 bg-gradient-to-r from-transparent via-[#6C2691] to-transparent animate-pulse" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Hidden matches hint */}
          {hiddenCount > 0 && revealedMatches.length > 0 && (
            <p className="text-center text-xs text-white/70">
              {hiddenCount} more match{hiddenCount !== 1 ? "es" : ""} to be revealed
            </p>
          )}
        </div>
      )}

      <style>{`
        @keyframes slideLeft  { to { opacity:1; transform:translateX(0); } }
        @keyframes slideRight { to { opacity:1; transform:translateX(0); } }
        @keyframes vsPop {
          0%   { opacity:0; transform:scale(.5); }
          60%  { transform:scale(1.2); }
          100% { opacity:1; transform:scale(1); }
        }
        @keyframes cardAttach {
          0%   { opacity:0; transform:translateZ(200px) scale(1.2); }
          100% { opacity:1; transform:translateZ(0) scale(1); }
        }
      `}</style>
    </section>
  );
};

export default GroupMatchesPage;
