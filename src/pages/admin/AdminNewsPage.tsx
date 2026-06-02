import { FormEvent, useMemo, useState } from "react";
import { Edit3, Trash2, Save, X, Newspaper, PlusCircle, Eye, MapPin, Loader2 } from "lucide-react";
import { useNews } from "@/hooks/useNews";
import { emptyNewsForm, type NewsFormValues, type NewsItem } from "@/lib/newsStorage";

const cloneForm = (v: NewsFormValues): NewsFormValues => JSON.parse(JSON.stringify(v));

const AdminNewsPage = () => {
  const { newsItems, loading, error, addItem, editItem, removeItem } = useNews();
  const [form, setForm]           = useState<NewsFormValues>(() => cloneForm(emptyNewsForm));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage]     = useState("");
  const [busy, setBusy]           = useState(false);

  const stats = useMemo(() => ({
    total:  newsItems.length,
    views:  newsItems.reduce((s, i) => s + i.audience, 0),
    videos: newsItems.filter(i => i.mediaEmbedUrl.trim()).length,
  }), [newsItems]);

  const updateField = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: { ...(prev as Record<string, unknown>)[field] as Record<string, string>, en: value } }));
  };

  const resetForm = () => { setForm(cloneForm(emptyNewsForm)); setEditingId(null); setMessage(""); };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (editingId) {
        await editItem(editingId, form);
        setMessage("News updated.");
      } else {
        await addItem(form);
        setMessage("News added.");
      }
      setForm(cloneForm(emptyNewsForm));
      setEditingId(null);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to save news.");
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (item: NewsItem) => {
    setForm({
      newsTitle:            { ...item.newsTitle },
      newsDescription:      { ...item.newsDescription },
      venue:                { ...item.venue },
      matchTime:            { ...item.matchTime },
      status:               { ...item.status },
      audience:             item.audience,
      mediaEmbedUrl:        item.mediaEmbedUrl,
      matchStoryTitle:      { ...item.matchStoryTitle },
      matchStoryDescription:{ ...item.matchStoryDescription },
    });
    setEditingId(item.id);
    setMessage("Editing...");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmRemove = async (item: NewsItem) => {
    if (!window.confirm(`Delete "${item.newsTitle.en}"?`)) return;
    try {
      await removeItem(item.id);
      if (editingId === item.id) resetForm();
      setMessage("Deleted.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--primary)" }}>Content</span>
      </div>
      <h1 style={{ fontFamily: "'Oswald',sans-serif", fontSize: 32, fontWeight: 700, color: "var(--text-main)", textTransform: "uppercase", letterSpacing: "0.02em", marginBottom: 28 }}>
        News Management
      </h1>

      {/* Stats */}
      <div className="admin-stats-grid" style={{ marginBottom: 24 }}>
        {[
          { label: "Total News",  value: stats.total,  icon: Newspaper   },
          { label: "Total Views", value: stats.views,  icon: Eye         },
          { label: "Video Posts", value: stats.videos, icon: PlusCircle  },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="admin-stat-card">
              <div className="admin-stat-icon"><Icon size={20} /></div>
              <span className="admin-stat-label">{s.label}</span>
              <span className="admin-stat-value">{s.value}</span>
            </div>
          );
        })}
      </div>

      <div style={{ display: "grid", gap: 24, gridTemplateColumns: "1fr 380px" }}>
        {/* Form */}
        <form className="admin-form-card" onSubmit={e => { void handleSubmit(e); }}>
          <div style={{ marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 className="admin-table-title">{editingId ? "Edit News" : "Create News"}</h2>
            {editingId && <button type="button" className="admin-btn-secondary" onClick={resetForm}><X size={14} /> Cancel</button>}
          </div>
          <div className="admin-form-grid">
            <div className="admin-form-field">
              <label className="admin-form-label">Title</label>
              <input className="admin-form-input" value={form.newsTitle.en} onChange={e => updateField("newsTitle", e.target.value)} required />
            </div>
            <div className="admin-form-field">
              <label className="admin-form-label">Description</label>
              <textarea className="admin-form-input admin-form-textarea" value={form.newsDescription.en} onChange={e => updateField("newsDescription", e.target.value)} required />
            </div>
            <div className="admin-form-grid-2">
              <div className="admin-form-field">
                <label className="admin-form-label">Venue</label>
                <input className="admin-form-input" value={form.venue.en} onChange={e => updateField("venue", e.target.value)} />
              </div>
              <div className="admin-form-field">
                <label className="admin-form-label">Time</label>
                <input className="admin-form-input" value={form.matchTime.en} onChange={e => updateField("matchTime", e.target.value)} />
              </div>
            </div>
            <div className="admin-form-grid-2">
              <div className="admin-form-field">
                <label className="admin-form-label">Status</label>
                <input className="admin-form-input" value={form.status.en} onChange={e => updateField("status", e.target.value)} />
              </div>
              <div className="admin-form-field">
                <label className="admin-form-label">Audience Count</label>
                <input className="admin-form-input" type="number" min={0} value={form.audience} onChange={e => setForm(prev => ({ ...prev, audience: Number(e.target.value) }))} />
              </div>
            </div>
            <div className="admin-form-field">
              <label className="admin-form-label">YouTube / Video Embed URL</label>
              <input className="admin-form-input" value={form.mediaEmbedUrl} onChange={e => setForm(prev => ({ ...prev, mediaEmbedUrl: e.target.value }))} placeholder="https://www.youtube.com/embed/..." />
            </div>
            <div className="admin-form-field">
              <label className="admin-form-label">Match Story Title</label>
              <input className="admin-form-input" value={form.matchStoryTitle.en} onChange={e => updateField("matchStoryTitle", e.target.value)} />
            </div>
            <div className="admin-form-field">
              <label className="admin-form-label">Match Story Description</label>
              <textarea className="admin-form-input admin-form-textarea" value={form.matchStoryDescription.en} onChange={e => updateField("matchStoryDescription", e.target.value)} />
            </div>
          </div>
          <div className="admin-form-actions">
            <button type="submit" className="admin-btn-primary" disabled={busy}>
              {busy ? <><Loader2 size={15} className="spin" /> Saving...</> : <><Save size={15} /> {editingId ? "Update" : "Add News"}</>}
            </button>
            <button type="button" className="admin-btn-secondary" onClick={resetForm}><Trash2 size={15} /> Clear</button>
            {message && <span style={{ fontSize: 13, fontWeight: 600, color: "var(--primary)" }}>{message}</span>}
          </div>
        </form>

        {/* News list */}
        <div className="admin-form-card" style={{ alignSelf: "start", maxHeight: "80vh", overflowY: "auto" }}>
          <h2 className="admin-table-title" style={{ marginBottom: 16 }}>
            Published ({newsItems.length}) {loading && <Loader2 size={14} className="spin" style={{ display: "inline" }} />}
          </h2>
          {error && <p style={{ color: "var(--ipl-red)", fontSize: 13 }}>{error}</p>}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {newsItems.map(item => (
              <div key={item.id} style={{ border: "1px solid var(--surface-dim)", borderRadius: 12, padding: 16 }}>
                <h3 style={{ fontFamily: "'Oswald',sans-serif", fontSize: 16, fontWeight: 600, color: "var(--text-main)", marginBottom: 6 }}>{item.newsTitle.en}</h3>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5, marginBottom: 8, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{item.newsDescription.en}</p>
                <div style={{ display: "flex", gap: 8, fontSize: 11, color: "var(--text-secondary)", marginBottom: 12 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}><MapPin size={12} /> {item.venue.en}</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Eye size={12} /> {item.audience}</span>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="admin-btn-icon" onClick={() => startEdit(item)} title="Edit"><Edit3 size={14} /></button>
                  <button className="admin-btn-icon danger" onClick={() => void confirmRemove(item)} title="Delete"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminNewsPage;
