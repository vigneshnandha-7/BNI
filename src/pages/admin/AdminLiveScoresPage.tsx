import { useEffect, useState } from "react";
import { Plus, Trash2, Edit3, Save, X, Activity, Loader2, Video, Link } from "lucide-react";
import { apiFetch } from "@/lib/api";

// ── Types ──────────────────────────────────────────────────────────────────

type MediaItem = {
  id: string;
  filename: string;
  media_type: "video_file" | "video_link" | "image";
  public_url?: string;
  embed_url?: string;
};

type LiveScoreItem = {
  id: string;
  team1_name: string;
  team1_short: string;
  team1_score: string;
  team1_overs: string;
  team2_name: string;
  team2_short: string;
  team2_score: string;
  team2_overs: string;
  status: "LIVE" | "COMPLETED" | "UPCOMING";
  venue: string;
  result: string;
  video_id: string | null;
  video?: MediaItem | null;
  is_active: boolean;
};

const BLANK: Omit<LiveScoreItem, "id" | "video"> = {
  team1_name: "", team1_short: "", team1_score: "", team1_overs: "",
  team2_name: "", team2_short: "", team2_score: "", team2_overs: "",
  status: "LIVE", venue: "", result: "", video_id: null, is_active: true,
};

// ── Component ──────────────────────────────────────────────────────────────

const AdminLiveScoresPage = () => {
  const [scores, setScores]       = useState<LiveScoreItem[]>([]);
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState<string | null>(null);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);   // null = new
  const [showForm, setShowForm]   = useState(false);
  const [form, setForm]           = useState({ ...BLANK });

  // Video add state
  const [videoTab, setVideoTab]         = useState<"link" | "file">("link");
  const [videoLinkTitle, setVideoLinkTitle] = useState("");
  const [videoLinkUrl, setVideoLinkUrl]     = useState("");
  const [videoFile, setVideoFile]           = useState<File | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoMsg, setVideoMsg]             = useState("");

  // ── Fetch ────────────────────────────────────────────────────────────────

  const load = async () => {
    try {
      setLoading(true);
      const [scoresRes, mediaRes] = await Promise.all([
        apiFetch<{ data: LiveScoreItem[] }>("/live-scores/all"),
        apiFetch<{ data: MediaItem[] }>("/media?media_type=video_link&page_size=100"),
      ]);
      setScores(scoresRes.data ?? []);
      setMediaList(mediaRes.data ?? []);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  // ── Form helpers ─────────────────────────────────────────────────────────

  const openNew = () => {
    setEditingId(null);
    setForm({ ...BLANK });
    setShowForm(true);
  };

  const openEdit = (s: LiveScoreItem) => {
    setEditingId(s.id);
    setForm({
      team1_name: s.team1_name, team1_short: s.team1_short,
      team1_score: s.team1_score ?? "", team1_overs: s.team1_overs ?? "",
      team2_name: s.team2_name, team2_short: s.team2_short,
      team2_score: s.team2_score ?? "", team2_overs: s.team2_overs ?? "",
      status: s.status, venue: s.venue ?? "", result: s.result ?? "",
      video_id: s.video_id, is_active: s.is_active,
    });
    setShowForm(true);
  };

  const closeForm = () => { setShowForm(false); setEditingId(null); };

  const f = (key: keyof typeof form, val: unknown) =>
    setForm(prev => ({ ...prev, [key]: val }));

  // ── Save score ───────────────────────────────────────────────────────────

  const saveScore = async () => {
    if (!form.team1_name.trim() || !form.team2_name.trim()) {
      window.alert("Both team names are required.");
      return;
    }
    setSaving(true);
    try {
      const body = {
        ...form,
        team1_score: form.team1_score || null,
        team1_overs: form.team1_overs || null,
        team2_score: form.team2_score || null,
        team2_overs: form.team2_overs || null,
        venue:       form.venue || null,
        result:      form.result || null,
        video_id:    form.video_id || null,
      };
      if (editingId) {
        await apiFetch(`/live-scores/${editingId}`, { method: "PUT", body: JSON.stringify(body) });
      } else {
        await apiFetch("/live-scores", { method: "POST", body: JSON.stringify(body) });
      }
      closeForm();
      await load();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  // ── Delete score ─────────────────────────────────────────────────────────

  const deleteScore = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}" live score?`)) return;
    try {
      await apiFetch(`/live-scores/${id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "Delete failed");
    }
  };

  // ── Toggle active ────────────────────────────────────────────────────────

  const toggleActive = async (s: LiveScoreItem) => {
    try {
      await apiFetch(`/live-scores/${s.id}`, {
        method: "PUT",
        body: JSON.stringify({ is_active: !s.is_active }),
      });
      await load();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "Update failed");
    }
  };

  // ── Add video link ───────────────────────────────────────────────────────

  const addVideoLink = async () => {
    if (!videoLinkUrl.trim()) { setVideoMsg("URL is required."); return; }
    setUploadingVideo(true);
    setVideoMsg("");
    try {
      const res = await apiFetch<{ data: MediaItem }>("/media/links/video", {
        method: "POST",
        body: JSON.stringify({ title: videoLinkTitle || videoLinkUrl, embed_url: videoLinkUrl }),
      });
      setMediaList(prev => [res.data, ...prev]);
      setVideoLinkTitle("");
      setVideoLinkUrl("");
      setVideoMsg("Video link saved.");
      // Auto-select it in the form
      setForm(prev => ({ ...prev, video_id: res.data.id }));
    } catch (e) {
      setVideoMsg(e instanceof Error ? e.message : "Failed to save link");
    } finally {
      setUploadingVideo(false);
    }
  };

  // ── Add video file (base64) ──────────────────────────────────────────────

  const addVideoFile = async () => {
    if (!videoFile) { setVideoMsg("Select a video file."); return; }
    setUploadingVideo(true);
    setVideoMsg("");
    try {
      const formData = new FormData();
      formData.append("file", videoFile);
      const res = await apiFetch<{ data: MediaItem }>("/media/upload/video", {
        method: "POST",
        body: formData,
      });
      setMediaList(prev => [res.data, ...prev]);
      setVideoFile(null);
      setVideoMsg("Video uploaded.");
      setForm(prev => ({ ...prev, video_id: res.data.id }));
    } catch (e) {
      setVideoMsg(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploadingVideo(false);
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--primary)" }}>Management</span>
      </div>
      <h1 style={{ fontFamily: "'Oswald',sans-serif", fontSize: 32, fontWeight: 700, color: "var(--text-main)", textTransform: "uppercase", letterSpacing: "0.02em", marginBottom: 28 }}>
        Live Video
      </h1>

      {error && <p style={{ color: "var(--ipl-red)", marginBottom: 16 }}>{error}</p>}

      {/* ── Score list ── */}
      <div className="admin-table-wrap" style={{ marginBottom: 32 }}>
        <div className="admin-table-header">
          <h2 className="admin-table-title">
            <Activity size={18} style={{ display: "inline", marginRight: 8 }} />
            All Live Scores ({scores.length})
          </h2>
          <button className="admin-btn-primary" onClick={openNew}>
            <Plus size={15} /> Add Score
          </button>
        </div>

        {loading ? (
          <div className="admin-empty-state"><Loader2 size={28} className="spin" /><p className="admin-empty-title">Loading…</p></div>
        ) : scores.length === 0 ? (
          <div className="admin-empty-state">
            <div className="admin-empty-icon"><Activity size={28} /></div>
            <p className="admin-empty-title">No live scores yet</p>
            <p className="admin-empty-desc">Click "Add Score" to create one.</p>
          </div>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Match</th><th>Score</th><th>Status</th><th>Video</th><th>Active</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {scores.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600 }}>{s.team1_short} vs {s.team2_short}</td>
                    <td style={{ fontSize: 12 }}>
                      {s.team1_score ? `${s.team1_short}: ${s.team1_score}` : "—"}<br />
                      {s.team2_score ? `${s.team2_short}: ${s.team2_score}` : "—"}
                    </td>
                    <td>
                      <span style={{
                        padding: "2px 10px", borderRadius: 12, fontSize: 11, fontWeight: 700,
                        background: s.status === "LIVE" ? "var(--ipl-red)" : s.status === "COMPLETED" ? "#2a7a2a" : "#555",
                        color: "#fff",
                      }}>{s.status}</span>
                    </td>
                    <td style={{ fontSize: 12 }}>
                      {s.video ? (
                        <span style={{ color: "var(--primary)" }}>
                          {s.video.media_type === "video_link" ? "🔗 Link" : "📹 File"}
                        </span>
                      ) : "—"}
                    </td>
                    <td>
                      <button
                        onClick={() => void toggleActive(s)}
                        style={{
                          padding: "2px 10px", borderRadius: 12, fontSize: 11, fontWeight: 700, border: "none", cursor: "pointer",
                          background: s.is_active ? "#2a7a2a" : "#555", color: "#fff",
                        }}
                      >
                        {s.is_active ? "Active" : "Hidden"}
                      </button>
                    </td>
                    <td>
                      <div className="admin-table-actions">
                        <button className="admin-btn-icon" onClick={() => openEdit(s)} title="Edit"><Edit3 size={15} /></button>
                        <button className="admin-btn-icon danger" onClick={() => void deleteScore(s.id, `${s.team1_short} vs ${s.team2_short}`)} title="Delete"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Add/Edit form ── */}
      {showForm && (
        <div className="admin-table-wrap" style={{ marginBottom: 32 }}>
          <div className="admin-table-header">
            <h2 className="admin-table-title">{editingId ? "Edit Live Score" : "New Live Score"}</h2>
            <button className="admin-btn-icon" onClick={closeForm}><X size={16} /></button>
          </div>
          <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 20 }}>

            {/* Teams row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: 6 }}>Team 1 Name *</p>
                <input className="admin-form-input" value={form.team1_name} onChange={e => f("team1_name", e.target.value)} placeholder="e.g. BNI Azpire" />
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: 6 }}>Team 1 Short *</p>
                <input className="admin-form-input" value={form.team1_short} onChange={e => f("team1_short", e.target.value.toUpperCase())} placeholder="AZP" maxLength={8} />
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: 6 }}>Team 1 Score</p>
                <input className="admin-form-input" value={form.team1_score} onChange={e => f("team1_score", e.target.value)} placeholder="e.g. 145/6" />
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: 6 }}>Team 1 Overs</p>
                <input className="admin-form-input" value={form.team1_overs} onChange={e => f("team1_overs", e.target.value)} placeholder="e.g. 20.0" />
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: 6 }}>Team 2 Name *</p>
                <input className="admin-form-input" value={form.team2_name} onChange={e => f("team2_name", e.target.value)} placeholder="e.g. BNI Kings" />
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: 6 }}>Team 2 Short *</p>
                <input className="admin-form-input" value={form.team2_short} onChange={e => f("team2_short", e.target.value.toUpperCase())} placeholder="KNG" maxLength={8} />
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: 6 }}>Team 2 Score</p>
                <input className="admin-form-input" value={form.team2_score} onChange={e => f("team2_score", e.target.value)} placeholder="e.g. 140/8" />
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: 6 }}>Team 2 Overs</p>
                <input className="admin-form-input" value={form.team2_overs} onChange={e => f("team2_overs", e.target.value)} placeholder="e.g. 20.0" />
              </div>
            </div>

            {/* Status / Venue / Result */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: 6 }}>Status</p>
                <select className="admin-form-input" value={form.status} onChange={e => f("status", e.target.value)}>
                  <option value="LIVE">LIVE</option>
                  <option value="UPCOMING">UPCOMING</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: 6 }}>Venue</p>
                <input className="admin-form-input" value={form.venue} onChange={e => f("venue", e.target.value)} placeholder="e.g. BNI Ground" />
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: 6 }}>Result</p>
                <input className="admin-form-input" value={form.result} onChange={e => f("result", e.target.value)} placeholder="e.g. AZP won by 5 runs" />
              </div>
            </div>

            {/* Active toggle */}
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <input type="checkbox" id="is_active" checked={form.is_active} onChange={e => f("is_active", e.target.checked)} style={{ width: 16, height: 16, cursor: "pointer" }} />
              <label htmlFor="is_active" style={{ fontSize: 13, color: "var(--text-main)", cursor: "pointer" }}>Show on public live scores page</label>
            </div>

            {/* Video picker */}
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: 10 }}>Attach Video</p>

              {/* Tabs */}
              <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                {(["link", "file"] as const).map(tab => (
                  <button key={tab} onClick={() => { setVideoTab(tab); setVideoMsg(""); }}
                    style={{ padding: "6px 16px", borderRadius: 8, border: "1.5px solid", fontSize: 12, fontWeight: 600, cursor: "pointer",
                      borderColor: videoTab === tab ? "var(--primary)" : "var(--surface-dim)",
                      background: videoTab === tab ? "rgba(var(--primary-light-rgb),0.12)" : "transparent",
                      color: videoTab === tab ? "var(--primary)" : "var(--text-secondary)" }}>
                    {tab === "link" ? <><Link size={12} style={{ display: "inline", marginRight: 4 }} />URL / YouTube</> : <><Video size={12} style={{ display: "inline", marginRight: 4 }} />Upload File</>}
                  </button>
                ))}
              </div>

              {videoTab === "link" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <input className="admin-form-input" value={videoLinkTitle} onChange={e => setVideoLinkTitle(e.target.value)} placeholder="Title (optional)" />
                  <div style={{ display: "flex", gap: 10 }}>
                    <input className="admin-form-input" style={{ flex: 1 }} value={videoLinkUrl} onChange={e => setVideoLinkUrl(e.target.value)} placeholder="https://youtube.com/embed/... or any video URL" />
                    <button className="admin-btn-primary" onClick={() => void addVideoLink()} disabled={uploadingVideo} style={{ whiteSpace: "nowrap" }}>
                      {uploadingVideo ? <Loader2 size={14} className="spin" /> : "Save Link"}
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <input type="file" accept="video/*" onChange={e => setVideoFile(e.target.files?.[0] ?? null)}
                    style={{ flex: 1, fontSize: 13, color: "var(--text-main)" }} />
                  <button className="admin-btn-primary" onClick={() => void addVideoFile()} disabled={uploadingVideo || !videoFile} style={{ whiteSpace: "nowrap" }}>
                    {uploadingVideo ? <Loader2 size={14} className="spin" /> : "Upload"}
                  </button>
                </div>
              )}

              {videoMsg && <p style={{ fontSize: 12, marginTop: 8, color: videoMsg.includes("failed") || videoMsg.includes("required") ? "var(--ipl-red)" : "#4caf50" }}>{videoMsg}</p>}

              {/* Existing media picker */}
              {mediaList.length > 0 && (
                <div style={{ marginTop: 14 }}>
                  <p style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8 }}>OR SELECT EXISTING VIDEO</p>
                  <select className="admin-form-input" value={form.video_id ?? ""} onChange={e => f("video_id", e.target.value || null)}>
                    <option value="">— No video —</option>
                    {mediaList.map(m => (
                      <option key={m.id} value={m.id}>{m.filename} ({m.media_type === "video_link" ? "link" : "file"})</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Save button */}
            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button className="admin-btn-secondary" onClick={closeForm}>Cancel</button>
              <button className="admin-btn-primary" onClick={() => void saveScore()} disabled={saving}>
                {saving ? <><Loader2 size={14} className="spin" /> Saving…</> : <><Save size={14} /> {editingId ? "Update" : "Create"}</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLiveScoresPage;
