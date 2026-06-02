import { Activity, Radio } from "lucide-react";
import { TEAM_LOGOS } from "@/lib/logos";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

// ── Types ──────────────────────────────────────────────────────────────────
type LiveMatch = {
  id: string;
  status: string;
  team1: { name: string; short: string; score?: string; overs?: string };
  team2: { name: string; short: string; score?: string; overs?: string };
  venue?: string;
  result?: string;
  video?: { media_type?: string; embed_url?: string; public_url?: string } | null;
};

function adaptScore(raw: Record<string, unknown>): LiveMatch {
  return {
    id:     String(raw.id ?? ""),
    status: String(raw.status ?? "LIVE"),
    team1: {
      name:  String(raw.team1_name ?? ""),
      short: String(raw.team1_short ?? ""),
      score: raw.team1_score ? String(raw.team1_score) : undefined,
      overs: raw.team1_overs ? String(raw.team1_overs) : undefined,
    },
    team2: {
      name:  String(raw.team2_name ?? ""),
      short: String(raw.team2_short ?? ""),
      score: raw.team2_score ? String(raw.team2_score) : undefined,
      overs: raw.team2_overs ? String(raw.team2_overs) : undefined,
    },
    venue:  raw.venue  ? String(raw.venue)  : undefined,
    result: raw.result ? String(raw.result) : undefined,
    video:  raw.video as LiveMatch["video"],
  };
}

// ── Video player ───────────────────────────────────────────────────────────
function VideoPlayer({ video }: { video: NonNullable<LiveMatch["video"]> }) {
  if (video.embed_url) {
    const src = video.embed_url
      .replace(/youtube\.com\/watch\?v=([^&]+)/, "youtube.com/embed/$1?autoplay=0&rel=0")
      .replace(/youtu\.be\/([^?]+)/,             "youtube.com/embed/$1?autoplay=0&rel=0");

    const isEmbed =
      src.includes("youtube.com/embed") ||
      src.includes("/embed/");

    if (isEmbed) {
      return (
        <iframe
          src={src}
          title="Live match video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          style={{ width: "100%", height: "100%", border: "none", display: "block" }}
        />
      );
    }

    // Non-embeddable — open in new tab
    return (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#111" }}>
        <a
          href={video.embed_url}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "#d4a017", fontWeight: 700, fontSize: 16, textDecoration: "underline" }}
        >
          ▶ Watch Live Stream
        </a>
      </div>
    );
  }

  if (video.public_url) {
    return (
      <video
        controls
        autoPlay={false}
        preload="metadata"
        style={{ width: "100%", height: "100%", display: "block", background: "#000" }}
      >
        <source src={video.public_url} />
        Your browser does not support video playback.
      </video>
    );
  }

  return null;
}

// ── Score bar ──────────────────────────────────────────────────────────────
function ScoreBar({ match }: { match: LiveMatch }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      padding: "12px 20px",
      background: "linear-gradient(90deg,rgba(0,0,0,0.85),rgba(20,15,5,0.92))",
      borderTop: "2px solid #c9a84c",
    }}>
      {/* Team 1 */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0 }}>
        <img
          src={TEAM_LOGOS[match.team1.short] ?? ""}
          alt={match.team1.short}
          style={{ width: 32, height: 32, borderRadius: "50%", objectFit: "contain", background: "#fff", padding: 2, flexShrink: 0 }}
          onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
        <div style={{ minWidth: 0 }}>
          <p style={{ fontFamily: "'Oswald',sans-serif", fontSize: 15, fontWeight: 700, color: "#fff", letterSpacing: "0.04em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {match.team1.name || match.team1.short}
          </p>
          {match.team1.score && (
            <p style={{ fontSize: 18, fontWeight: 800, color: "#d4a017", fontFamily: "'Oswald',sans-serif", lineHeight: 1 }}>
              {match.team1.score}
              {match.team1.overs && <span style={{ fontSize: 11, color: "#aaa", marginLeft: 4 }}>({match.team1.overs})</span>}
            </p>
          )}
        </div>
      </div>

      {/* VS / Status */}
      <div style={{ textAlign: "center", flexShrink: 0 }}>
        <span style={{
          display: "inline-block",
          padding: "3px 12px",
          borderRadius: 20,
          fontSize: 11,
          fontWeight: 800,
          letterSpacing: "0.1em",
          background: match.status === "LIVE" ? "#c0392b" : "#555",
          color: "#fff",
          marginBottom: 2,
        }}>
          {match.status === "LIVE" ? "● LIVE" : match.status}
        </span>
        <p style={{ fontSize: 13, fontWeight: 700, color: "#c9a84c" }}>VS</p>
      </div>

      {/* Team 2 */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0, justifyContent: "flex-end" }}>
        <div style={{ minWidth: 0, textAlign: "right" }}>
          <p style={{ fontFamily: "'Oswald',sans-serif", fontSize: 15, fontWeight: 700, color: "#fff", letterSpacing: "0.04em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {match.team2.name || match.team2.short}
          </p>
          {match.team2.score && (
            <p style={{ fontSize: 18, fontWeight: 800, color: "#d4a017", fontFamily: "'Oswald',sans-serif", lineHeight: 1 }}>
              {match.team2.score}
              {match.team2.overs && <span style={{ fontSize: 11, color: "#aaa", marginLeft: 4 }}>({match.team2.overs})</span>}
            </p>
          )}
        </div>
        <img
          src={TEAM_LOGOS[match.team2.short] ?? ""}
          alt={match.team2.short}
          style={{ width: 32, height: 32, borderRadius: "50%", objectFit: "contain", background: "#fff", padding: 2, flexShrink: 0 }}
          onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────
const LiveScores = () => {
  const [liveMatches, setLiveMatches] = useState<LiveMatch[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [activeIdx,   setActiveIdx]   = useState(0);

  const fetchScores = async () => {
    try {
      const res = await apiFetch<{ data: unknown[] }>("/live-scores");
      const matches = (res.data ?? []).map(r => adaptScore(r as Record<string, unknown>));
      setLiveMatches(matches);
    } catch (err) {
      console.warn("Failed to load live scores:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchScores();
    const interval = setInterval(() => { void fetchScores(); }, 30_000);
    return () => clearInterval(interval);
  }, []);

  // ── Loading ──
  if (loading) {
    return (
      <section id="live-scores" className="with-side-pattern px-4 py-12 md:py-16">
        <div className="container mx-auto">
          <div className="mb-8 flex items-center gap-3">
            <Activity className="w-6 h-6 text-ipl-red live-pulse" />
            <h2 className="font-heading text-3xl font-bold uppercase text-foreground md:text-4xl">Live</h2>
          </div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </section>
    );
  }

  // ── Empty ──
  if (liveMatches.length === 0) {
    return (
      <section id="live-scores" className="with-side-pattern px-4 py-12 md:py-16">
        <div className="container mx-auto">
          <div className="mb-8 flex items-center gap-3">
            <Activity className="w-6 h-6 text-ipl-red" />
            <h2 className="font-heading text-3xl font-bold uppercase text-foreground md:text-4xl">Live</h2>
          </div>
          <p className="text-muted-foreground">No live matches at the moment. Check back soon!</p>
        </div>
      </section>
    );
  }

  const active = liveMatches[Math.min(activeIdx, liveMatches.length - 1)];
  const hasVideo = !!(active.video?.embed_url || active.video?.public_url);

  return (
    <section id="live-scores" className="with-side-pattern px-4 py-10 md:py-14">
      <div className="container mx-auto max-w-5xl">

        {/* Section header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Radio className="w-5 h-5 text-ipl-red live-pulse" />
            <h2 className="font-heading text-3xl font-bold uppercase text-foreground md:text-4xl">Live</h2>
            {active.status === "LIVE" && (
              <span className="rounded-full bg-ipl-red px-3 py-0.5 text-xs font-bold text-white live-pulse">
                ● ON AIR
              </span>
            )}
          </div>
          {active.venue && (
            <span className="text-xs text-muted-foreground">{active.venue}</span>
          )}
        </div>

        {/* Match tabs — if multiple matches */}
        {liveMatches.length > 1 && (
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
            {liveMatches.map((m, i) => (
              <button
                key={m.id}
                onClick={() => setActiveIdx(i)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeIdx === i
                    ? "bg-primary text-primary-foreground"
                    : "border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {m.team1.short} vs {m.team2.short}
              </button>
            ))}
          </div>
        )}

        {/* Main card */}
        <div style={{
          borderRadius: 14,
          overflow: "hidden",
          border: "1.5px solid #c9a84c",
          boxShadow: "0 8px 40px rgba(0,0,0,0.35)",
          background: "#0a0a0a",
        }}>

          {/* Video player — full width, 16:9 */}
          {hasVideo ? (
            <div style={{ position: "relative", width: "100%", aspectRatio: "16/9", background: "#000" }}>
              <VideoPlayer video={active.video!} />
            </div>
          ) : (
            /* No video — show a score-focused card */
            <div style={{
              padding: "40px 24px",
              background: "linear-gradient(160deg,#1a1200,#0d0d0d)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 24,
            }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", maxWidth: 560, gap: 16 }}>
                {/* Team 1 */}
                <div style={{ textAlign: "center", flex: 1 }}>
                  <img
                    src={TEAM_LOGOS[active.team1.short] ?? ""}
                    alt={active.team1.short}
                    style={{ width: 64, height: 64, borderRadius: "50%", objectFit: "contain", background: "#fff", padding: 4, margin: "0 auto 8px" }}
                    onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                  <p style={{ fontFamily: "'Oswald',sans-serif", fontSize: 16, fontWeight: 700, color: "#fff" }}>{active.team1.name || active.team1.short}</p>
                  {active.team1.score && (
                    <p style={{ fontSize: 28, fontWeight: 800, color: "#d4a017", fontFamily: "'Oswald',sans-serif" }}>
                      {active.team1.score}
                    </p>
                  )}
                  {active.team1.overs && <p style={{ fontSize: 12, color: "#aaa" }}>({active.team1.overs} ov)</p>}
                </div>

                {/* VS */}
                <div style={{ textAlign: "center", flexShrink: 0 }}>
                  <span style={{ display: "block", padding: "4px 14px", borderRadius: 20, fontSize: 11, fontWeight: 800, background: active.status === "LIVE" ? "#c0392b" : "#555", color: "#fff", marginBottom: 8 }}>
                    {active.status === "LIVE" ? "● LIVE" : active.status}
                  </span>
                  <p style={{ fontSize: 22, fontWeight: 800, color: "#c9a84c", fontFamily: "'Oswald',sans-serif" }}>VS</p>
                </div>

                {/* Team 2 */}
                <div style={{ textAlign: "center", flex: 1 }}>
                  <img
                    src={TEAM_LOGOS[active.team2.short] ?? ""}
                    alt={active.team2.short}
                    style={{ width: 64, height: 64, borderRadius: "50%", objectFit: "contain", background: "#fff", padding: 4, margin: "0 auto 8px" }}
                    onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                  <p style={{ fontFamily: "'Oswald',sans-serif", fontSize: 16, fontWeight: 700, color: "#fff" }}>{active.team2.name || active.team2.short}</p>
                  {active.team2.score && (
                    <p style={{ fontSize: 28, fontWeight: 800, color: "#d4a017", fontFamily: "'Oswald',sans-serif" }}>
                      {active.team2.score}
                    </p>
                  )}
                  {active.team2.overs && <p style={{ fontSize: 12, color: "#aaa" }}>({active.team2.overs} ov)</p>}
                </div>
              </div>

              {active.result && (
                <p style={{ fontSize: 14, fontWeight: 600, color: "#c9a84c", textAlign: "center" }}>{active.result}</p>
              )}
            </div>
          )}

          {/* Score bar below video */}
          {hasVideo && <ScoreBar match={active} />}

          {/* Result bar */}
          {active.result && hasVideo && (
            <div style={{ padding: "8px 20px", background: "rgba(0,0,0,0.7)", textAlign: "center" }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: "#c9a84c" }}>{active.result}</p>
            </div>
          )}
        </div>

        {/* Other matches — compact cards below */}
        {liveMatches.length > 1 && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {liveMatches.filter((_, i) => i !== activeIdx).map(match => (
              <button
                key={match.id}
                onClick={() => setActiveIdx(liveMatches.indexOf(match))}
                className="gold-panel p-4 text-left transition hover:-translate-y-0.5 hover:glow-gold"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${match.status === "LIVE" ? "bg-ipl-red text-white" : "bg-secondary text-secondary-foreground"}`}>
                    {match.status}
                  </span>
                  {match.venue && <span className="text-[10px] text-muted-foreground">{match.venue}</span>}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading text-sm font-bold text-foreground">{match.team1.short}</span>
                  <span className="text-xs font-bold text-primary">VS</span>
                  <span className="font-heading text-sm font-bold text-foreground">{match.team2.short}</span>
                </div>
                {(match.team1.score || match.team2.score) && (
                  <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span>{match.team1.score ?? "—"}</span>
                    <span>{match.team2.score ?? "—"}</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}

      </div>
    </section>
  );
};

export default LiveScores;
