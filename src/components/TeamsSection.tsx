import { useEffect, useMemo, useState } from "react";
import { TEAM_SQUADS } from "@/data/teamSquads";
import { TEAM_LOGOS } from "@/lib/logos";
import {
  loadRegisteredPlayers,
  loadRegisteredPlayersAsync,
  subscribeToRegisteredPlayers,
  type RegisteredPlayer,
} from "@/lib/registeredPlayersStorage";

type TeamMember = {
  name: string;
  role: string;
  info: string;
  img: string;
  membershipYears?: number;
};

type Team = {
  name: string;
  short: string;
  captain: string;
  members: TeamMember[];
};

const baseTeams = TEAM_SQUADS as Team[];

const initialsFromName = (value: string) => {
  const normalized = value.trim();
  const trailingNumber = normalized.match(/(\d+)\s*$/);

  if (trailingNumber) {
    const numberPart = trailingNumber[1];
    const textWithoutNumber = normalized.slice(0, trailingNumber.index).trim();
    const prefix = textWithoutNumber
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    return `${prefix}${numberPart}`.slice(0, 5);
  }

  return normalized
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
};

const toRegisteredMember = (player: RegisteredPlayer): TeamMember => {
  const infoParts = [player.business, player.category].filter((value) => value.trim());
  return {
    name: player.name,
    role: player.role || "Player",
    info: infoParts.length > 0 ? infoParts.join(" | ") : "Registered Player",
    img: player.photoDataUrl,
    membershipYears: player.membershipYears,
  };
};

const memberKey = (member: TeamMember) =>
  `${member.name.trim().toLowerCase()}|${member.role.trim().toLowerCase()}`;

const getDisplayPlayerName = (member: TeamMember, slotNumber: number) => {
  const placeholderMatch = member.name.match(/^(.*\bPlayer)\s+\d+$/i);
  if (member.info === "Squad" && placeholderMatch) {
    return `${placeholderMatch[1]} ${slotNumber}`;
  }
  return member.name;
};

const mergeRegisteredPlayersIntoTeams = (teams: Team[], players: RegisteredPlayer[]) => {
  if (players.length === 0) return teams;

  const membersByTeam = new Map<string, RegisteredPlayer[]>();
  players.forEach((player) => {
    const key = player.teamShort || player.teamName.trim().toUpperCase().slice(0, 3);
    const existing = membersByTeam.get(key) ?? [];
    existing.push(player);
    membersByTeam.set(key, existing);
  });

  return teams.map((team) => {
    const teamPlayers = membersByTeam.get(team.short);
    if (!teamPlayers?.length) return team;

    const seen = new Set<string>();
    const registeredMembers = [...teamPlayers]
      .sort((a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime())
      .map(toRegisteredMember)
      .filter((member) => {
        const key = memberKey(member);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

    return { ...team, members: registeredMembers };
  });
};

const TEAM_COLORS = [
  "bg-[#C8102E]", // Red
  "bg-[#D4A045]", // Gold
  "bg-[#232D59]", // Navy
  "bg-[#005AAA]", // Blue
  "bg-[#179885]", // Teal
  "bg-[#F5A623]", // Yellow
  "bg-[#682994]", // Purple
  "bg-[#D21E4B]", // Pink
];

const TeamsSection = () => {
  const [selectedTeamShort, setSelectedTeamShort] = useState<string | null>(null);
  const [registeredPlayers, setRegisteredPlayers] = useState<RegisteredPlayer[]>(() => loadRegisteredPlayers());
  const [logoErrors, setLogoErrors] = useState<Record<string, boolean>>({});

  const teams = useMemo(
    () => mergeRegisteredPlayersIntoTeams(baseTeams, registeredPlayers),
    [registeredPlayers],
  );

  const selectedTeam = useMemo(
    () => (selectedTeamShort ? teams.find((team) => team.short === selectedTeamShort) ?? null : null),
    [selectedTeamShort, teams],
  );

  useEffect(() => {
    // Load from backend on mount so registered players show immediately
    void loadRegisteredPlayersAsync().then(players => {
      if (players.length > 0) setRegisteredPlayers(players);
    });

    const refreshPlayers = () => setRegisteredPlayers(loadRegisteredPlayers());
    const unsubscribe = subscribeToRegisteredPlayers(refreshPlayers);
    window.addEventListener("focus", refreshPlayers);
    window.addEventListener("pageshow", refreshPlayers);
    return () => {
      unsubscribe();
      window.removeEventListener("focus", refreshPlayers);
      window.removeEventListener("pageshow", refreshPlayers);
    };
  }, []);

  useEffect(() => {
    if (!selectedTeam) {
      document.body.style.overflow = "";
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedTeamShort(null);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [selectedTeam]);

  return (
    <>
      <section id="teams" className="with-side-pattern bg-[#F8F8F8] px-4 py-12 md:py-16">
        <div className="container mx-auto">
          <h2 className="mb-10 text-left font-heading text-3xl font-bold text-[#3F0470] md:text-5xl">
            Teams
          </h2>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 md:grid-cols-4 lg:grid-cols-4">
            {teams.map((team, index) => {
              const cardColor = TEAM_COLORS[index % TEAM_COLORS.length];
              return (
                <button
                  key={team.short}
                  type="button"
                  onClick={() => setSelectedTeamShort(team.short)}
                  className={`${cardColor} group relative overflow-hidden rounded-xl p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl animate-fade-up focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary flex flex-col items-center justify-center min-h-[240px]`}
                  style={{ animationDelay: `${index * 70}ms` }}
                >
                  <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white shadow-md mb-6 transition-transform group-hover:scale-105 p-1.5 overflow-hidden">
                    {TEAM_LOGOS[team.short] && !logoErrors[team.short] ? (
                      <img
                        src={TEAM_LOGOS[team.short]}
                        alt={`${team.name} logo`}
                        className="h-full w-full object-cover rounded-full"
                        loading="lazy"
                        onError={() => setLogoErrors((prev) => ({ ...prev, [team.short]: true }))}
                      />
                    ) : (
                      <div className="h-full w-full rounded-full bg-slate-100 flex items-center justify-center">
                        <span className="font-heading text-2xl font-bold text-slate-800">{initialsFromName(team.name)}</span>
                      </div>
                    )}
                  </div>
                  <h3 className="font-heading text-sm font-bold uppercase leading-tight text-white sm:text-base">
                    {team.name}
                  </h3>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {selectedTeam && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-[rgba(var(--dark-surface-rgb),0.72)] p-3 backdrop-blur-sm sm:p-8"
          onClick={() => setSelectedTeamShort(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedTeam.name} squad`}
        >
          <div
            className="mx-auto max-w-5xl animate-fade-up rounded-2xl border p-4 sm:p-8"
            style={{
              background:
                "linear-gradient(165deg, rgba(var(--background-rgb),0.99) 0%, rgba(var(--surface-rgb),0.98) 42%, rgba(var(--primary-light-rgb),0.2) 100%)",
              borderColor: "rgba(var(--primary-rgb), 0.34)",
              boxShadow: "0 30px 60px rgba(var(--dark-surface-rgb), 0.22)",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-primary/20 bg-[linear-gradient(145deg,rgba(255,248,240,0.96),rgba(212,175,55,0.14))] p-4 sm:flex-row sm:items-center sm:p-5">
              <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-full font-heading text-sm font-bold text-foreground"
                  style={{
                    border: "2px solid rgba(var(--primary-light-rgb), 0.88)",
                    background:
                      "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.88), rgba(var(--primary-light-rgb),0.34))",
                    boxShadow: "0 12px 22px rgba(var(--primary-rgb), 0.12)",
                  }}
                >
                  {TEAM_LOGOS[selectedTeam.short] && !logoErrors[selectedTeam.short] ? (
                    <img
                      src={TEAM_LOGOS[selectedTeam.short]}
                      alt={`${selectedTeam.name} logo`}
                      className="h-11 w-11 rounded-full object-contain"
                      loading="lazy"
                      onError={() => setLogoErrors((prev) => ({ ...prev, [selectedTeam.short]: true }))}
                    />
                  ) : (
                    initialsFromName(selectedTeam.name)
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="break-words font-heading text-xl text-foreground sm:text-2xl">{selectedTeam.name}</h3>
                  <p className="text-sm text-muted-foreground">Captain: {selectedTeam.captain}</p>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary/80">
                    Squad members: {selectedTeam.members.length}
                  </p>                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTeamShort(null)}
                className="self-start rounded-md bg-background/80 px-3 py-1.5 text-sm text-foreground hover:bg-background sm:self-auto"
                style={{
                  border: "1px solid rgba(var(--primary-rgb), 0.34)",
                  boxShadow: "0 8px 20px rgba(var(--primary-rgb), 0.1)",
                  background: "linear-gradient(145deg, rgba(255,248,240,0.96), rgba(212,175,55,0.16))",
                }}
              >
                Close
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {selectedTeam.members.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
                  <div className="mb-3 text-4xl opacity-30">🏏</div>
                  <p className="font-heading text-base font-semibold text-foreground">No players registered yet</p>
                  <p className="mt-1 text-sm text-muted-foreground">Players who register for this team will appear here.</p>
                </div>
              ) : selectedTeam.members.map((player, index) => (
                <div
                  key={`${player.name}-${index}`}
                  className="relative flex items-start gap-3 rounded-xl border p-4 pr-16 animate-fade-up transition-all duration-300 hover:-translate-y-0.5 sm:items-center"
                  style={{
                    background:
                      "linear-gradient(160deg, rgba(255,248,240,0.98) 0%, rgba(212,175,55,0.16) 100%)",
                    borderColor: "rgba(var(--primary-rgb), 0.24)",
                    boxShadow: "0 10px 22px rgba(var(--dark-surface-rgb), 0.08)",
                    animationDelay: `${index * 35}ms`,
                  }}
                >
                  {player.img ? (
                    <img
                      src={player.img}
                      alt={player.name}
                      className="h-16 w-16 rounded-full object-cover"
                      style={{
                        border: "2px solid rgba(var(--primary-rgb), 0.58)",
                        boxShadow: "0 8px 16px rgba(var(--primary-rgb), 0.12)",
                      }}
                      loading="lazy"
                    />
                  ) : (
                    <div
                      className="flex h-16 w-16 items-center justify-center rounded-full font-heading text-sm font-bold text-foreground"
                      style={{
                        border: "2px solid rgba(var(--primary-rgb), 0.58)",
                        background:
                          "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.82), rgba(var(--primary-light-rgb),0.3))",
                      }}
                    >
                      {initialsFromName(getDisplayPlayerName(player, index + 1))}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="break-words font-heading text-foreground">
                      {getDisplayPlayerName(player, index + 1)}
                    </p>
                    <p className="text-xs font-semibold text-foreground">{player.role}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{player.info}</p>
                  </div>
                  {typeof player.membershipYears === "number" && (
                    <div
                      className="absolute right-4 top-3 flex flex-col items-center text-center font-heading text-foreground"
                      aria-label={`${player.membershipYears} years of membership`}
                    >
                      <span
                        className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold leading-none"
                        style={{
                          border: "2px solid rgba(var(--primary-rgb), 0.58)",
                          background:
                            "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.92), rgba(var(--primary-light-rgb),0.34))",
                          boxShadow: "0 6px 12px rgba(var(--primary-rgb), 0.12)",
                        }}
                      >
                        {player.membershipYears}
                      </span>
                      <span className="mt-1 text-[9px] font-bold uppercase leading-none tracking-wide text-foreground">years</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TeamsSection;
