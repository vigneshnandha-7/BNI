import { useEffect, useState } from "react";
import { loadMatchScheduleSnapshot, loadMatchScheduleSnapshotAsync, type MatchScheduleSnapshot } from "@/lib/matchScheduleStorage";
import { TEAM_DEFS } from "@/data/teamSquads";
import { useNavigate } from "react-router-dom";

const TEAM_NAMES = TEAM_DEFS.map(t => t.name);
const TEAMS_PER_GROUP = 5;
const NUM_GROUPS = 4;

// Derive groups from slotToTeamName (first 5 = group 1, next 5 = group 2, etc.)
function buildGroups(snap: MatchScheduleSnapshot | null) {
  return Array.from({ length: NUM_GROUPS }, (_, gIdx) => {
    const start = gIdx * TEAMS_PER_GROUP;
    const teams = Array.from({ length: TEAMS_PER_GROUP }, (_, i) => {
      const slotIdx = start + i;
      // Use slotToTeamName if available, else fall back to TEAM_DEFS
      return snap?.slotToTeamName?.[slotIdx]?.trim()
        || TEAM_NAMES[slotIdx]
        || null;
    });
    return { title: `Group ${gIdx + 1}`, groupIdx: gIdx, teams };
  });
}

const GroupsSection = () => {
  const navigate = useNavigate();
  const [snapshot, setSnapshot] = useState<MatchScheduleSnapshot | null>(
    () => loadMatchScheduleSnapshot()
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMatchScheduleSnapshotAsync()
      .then(snap => { if (snap) setSnapshot(snap); })
      .finally(() => setLoading(false));
  }, []);

  const groups = buildGroups(snapshot);

  return (
    <section id="groups" className="relative overflow-hidden min-h-[calc(100vh-4rem)] px-3 pb-4 pt-4 sm:px-4 bg-gradient-to-b from-[#6C2691] to-[#3F0470]">
      <div className="with-side-pattern-light absolute inset-0 pointer-events-none z-0"></div>
      <div className="container relative z-10 mx-auto flex min-h-[calc(100vh-6rem)] flex-col">
        <div className="mb-4 flex items-center justify-center gap-2 sm:mb-5">
          <h2 className="text-center font-heading text-2xl font-bold uppercase text-white sm:text-3xl md:text-4xl">
            Groups
          </h2>
        </div>

        {loading ? (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-white/80 text-sm">Loading groups...</p>
          </div>
        ) : (
          <div className="grid flex-1 gap-3 sm:gap-4 md:grid-cols-2 xl:h-[calc(100vh-14rem)] xl:grid-cols-4">
            {groups.map((group) => (
              <article
                key={group.title}
                onClick={() => navigate(`/group/${group.groupIdx + 1}`)}
                className="cursor-pointer flex h-full min-h-[250px] flex-col rounded-2xl border-2 border-[#6C2691]/20 bg-white p-4 shadow-[0_8px_30px_rgba(108,38,145,0.15)] transition duration-300 md:min-h-[270px] xl:min-h-0 md:hover:-translate-y-1 md:hover:shadow-[0_20px_40px_rgba(108,38,145,0.3)] md:hover:border-[#6C2691]/50"
              >
                <h3 className="mb-3 text-center font-heading text-xl font-bold uppercase tracking-[0.08em] text-[#6C2691]">
                  {group.title}
                </h3>
                <div className="grid flex-1 auto-rows-fr gap-2.5">
                  {group.teams.map((team, i) => (
                    <p
                      key={i}
                      className="flex items-center justify-center rounded-lg border border-[#6C2691]/15 bg-white px-3 py-2 text-center font-heading text-sm font-semibold uppercase tracking-[0.04em] text-[#1A1200] sm:text-base transition hover:border-[#6C2691] hover:shadow-[0_2px_10px_rgba(108,38,145,0.15)]"
                    >
                      {team ?? <span className="text-muted-foreground opacity-50">TBD</span>}
                    </p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-8 flex justify-center">
          <button
            onClick={() => navigate("/tournament/matches")}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-6 py-3 font-heading text-sm font-bold uppercase tracking-[0.08em] text-primary-foreground shadow-[0_6px_16px_rgba(var(--dark-surface-rgb),0.24)] transition hover:brightness-110"
          >
            <span>View Matches</span>
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
              <path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};

export default GroupsSection;
