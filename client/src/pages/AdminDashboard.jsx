import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, clearToken } from "../api/client.js";
import MatrixButton from "../components/ui/MatrixButton.jsx";

const TABS = [
  ["profile", "Profile"],
  ["experiences", "Experience"],
  ["projects", "Projects"],
  ["skills", "Skills"],
  ["education", "Education"],
  ["certifications", "Certifications"],
  ["messages", "Messages"],
];

const resourceLabels = {
  experiences: "Experience",
  projects: "Project",
  skills: "Skill",
  education: "Education",
  certifications: "Certification",
};

function toLines(value) {
  return Array.isArray(value) ? value.join("\n") : "";
}
function fromLines(value) {
  return String(value || "").split("\n").map((v) => v.trim()).filter(Boolean);
}

function ProfileForm({ data, onSaved }) {
  const [form, setForm] = useState(data || {});
  const [msg, setMsg] = useState("");
  useEffect(() => setForm(data || {}), [data]);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await api("/api/admin/profile", { method: "PUT", body: JSON.stringify(form) });
      setMsg("Saved. Public site will update on refresh.");
      onSaved?.();
    } catch (err) { setMsg(err.message); }
  };

  return (
    <form className="admin-form" onSubmit={submit}>
      <h3>Edit profile</h3>
      <div className="admin-form-grid">
        {[
          ["name", "Name"], ["headline", "Headline"], ["email", "Email"], ["phone", "Phone"],
          ["location", "Location"], ["resume_url", "CV link"], ["github_url", "GitHub URL"],
          ["linkedin_url", "LinkedIn URL"], ["portfolio_url", "Portfolio URL"],
        ].map(([key, label]) => (
          <div className="field" key={key}>
            <label>{label}</label>
            <input value={form[key] || ""} onChange={set(key)} />
          </div>
        ))}
        <div className="field full">
          <label>Hero subtext</label>
          <textarea value={form.subtext || ""} onChange={set("subtext")} />
        </div>
        <div className="field full">
          <label>About</label>
          <textarea value={form.about || ""} onChange={set("about")} style={{ minHeight: 260 }} />
        </div>
      </div>
      <div className="form-actions">
        <MatrixButton type="submit">Save profile</MatrixButton>
        {msg ? <span className="form-status success">{msg}</span> : null}
      </div>
    </form>
  );
}

function EmptyForm({ type, onAdd }) {
  const initial = {
    experiences: { company: "", role: "", location: "", start_date: "", end_date: "", is_current: false, highlights: "", sort_order: 0 },
    projects: { title: "", description: "", tech_tags: "", github_url: "", live_url: "", is_visible: true, sort_order: 0 },
    skills: { name: "", category: "AI / ML", icon_key: "", sort_order: 0 },
    education: { institution: "", degree: "", field: "", start_date: "", end_date: "", sort_order: 0 },
    certifications: { title: "", issuer: "", credential_url: "", sort_order: 0 },
  }[type];
  const [form, setForm] = useState(initial);
  const [msg, setMsg] = useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    const payload = { ...form, sort_order: Number(form.sort_order || 0) };
    if (type === "experiences" || type === "projects") payload.highlights = fromLines(form.highlights);
    if (type === "projects") { payload.tech_tags = fromLines(form.tech_tags); delete payload.highlights; }
    if (type === "experiences") payload.is_current = Boolean(form.is_current);
    if (type === "projects") payload.is_visible = Boolean(form.is_visible);
    try {
      await api(`/api/admin/${type}`, { method: "POST", body: JSON.stringify(payload) });
      setForm(initial);
      setMsg("Added successfully.");
      onAdd?.();
    } catch (err) { setMsg(err.message); }
  };

  const fields = {
    experiences: [
      ["company", "Company"], ["role", "Role"], ["location", "Location"],
      ["start_date", "Start (YYYY-MM)"], ["end_date", "End (YYYY-MM)"],
    ],
    projects: [
      ["title", "Title"], ["github_url", "GitHub link"], ["live_url", "Live link"], ["tech_tags", "Tech tags (one per line)"],
    ],
    skills: [["name", "Skill name"], ["category", "Category"], ["icon_key", "Icon key"]],
    education: [["institution", "Institution"], ["degree", "Degree"], ["field", "Field"], ["start_date", "Start (YYYY-MM)"], ["end_date", "End (YYYY-MM)"]],
    certifications: [["title", "Title"], ["issuer", "Issuer"], ["credential_url", "Drive / credential link"]],
  }[type];

  return (
    <form className="admin-form" onSubmit={submit}>
      <h3>Add new {resourceLabels[type].toLowerCase()}</h3>
      <div className="admin-form-grid">
        {fields.map(([key, label]) => (
          <div className="field" key={key}>
            <label>{label}</label>
            {["highlights", "tech_tags"].includes(key) ? (
              <textarea value={form[key] || ""} onChange={set(key)} />
            ) : (
              <input value={form[key] || ""} onChange={set(key)} />
            )}
          </div>
        ))}

        {type === "experiences" ? (
          <div className="field full">
            <label>Highlights (one per line)</label>
            <textarea value={form.highlights || ""} onChange={set("highlights")} />
          </div>
        ) : null}
        {type === "projects" ? (
          <div className="field full">
            <label>Description</label>
            <textarea value={form.description || ""} onChange={set("description")} />
          </div>
        ) : null}

        <div className="field">
          <label>Sort order</label>
          <input type="number" value={form.sort_order || 0} onChange={set("sort_order")} />
        </div>

        {type === "experiences" ? (
          <div className="check-row">
            <input id="is_current" type="checkbox" checked={Boolean(form.is_current)} onChange={(e) => setForm((f) => ({ ...f, is_current: e.target.checked }))} />
            <label htmlFor="is_current">Current role</label>
          </div>
        ) : null}
        {type === "projects" ? (
          <div className="check-row">
            <input id="is_visible" type="checkbox" checked={Boolean(form.is_visible)} onChange={(e) => setForm((f) => ({ ...f, is_visible: e.target.checked }))} />
            <label htmlFor="is_visible">Visible on portfolio</label>
          </div>
        ) : null}
      </div>
      <div className="form-actions">
        <MatrixButton type="submit">Add {resourceLabels[type].toLowerCase()}</MatrixButton>
        {msg ? <span className="form-status success">{msg}</span> : null}
      </div>
    </form>
  );
}

function EditableItem({ type, item, onChanged }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...item });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const remove = async () => {
    if (!window.confirm("Delete this item?")) return;
    await api(`/api/admin/${type}/${item.id}`, { method: "DELETE" });
    onChanged?.();
  };

  const save = async () => {
    const payload = { ...form, sort_order: Number(form.sort_order || 0) };
    if (type === "experiences") {
      payload.highlights = fromLines(item.highlights_text ?? toLines(item.highlights));
      payload.is_current = Boolean(form.is_current);
    }
    if (type === "projects") {
      payload.tech_tags = fromLines(item.tech_tags_text ?? toLines(item.tech_tags));
      payload.is_visible = Boolean(form.is_visible);
    }
    await api(`/api/admin/${type}/${item.id}`, { method: "PUT", body: JSON.stringify(payload) });
    setEditing(false);
    onChanged?.();
  };

  const title = item.title || item.name || item.company || item.institution || item.role || `#${item.id}`;
  const subtitle = item.description || item.role || item.degree || item.category || item.issuer || "";

  if (!editing) {
    return (
      <div className="admin-item">
        <div>
          <h4>{title}</h4>
          {subtitle ? <p>{String(subtitle).slice(0, 180)}</p> : null}
          {type === "projects" ? <p>{item.is_visible ? "Visible" : "Hidden"} · {item.github_url || "No GitHub"} · {item.live_url || "No live link"}</p> : null}
        </div>
        <div className="admin-item-actions">
          <MatrixButton variant="sm" onClick={() => setEditing(true)}>Edit</MatrixButton>
          <MatrixButton variant="sm danger" onClick={remove}>Delete</MatrixButton>
        </div>
      </div>
    );
  }

  const keys = {
    experiences: ["company", "role", "location", "start_date", "end_date"],
    projects: ["title", "github_url", "live_url"],
    skills: ["name", "category", "icon_key"],
    education: ["institution", "degree", "field", "start_date", "end_date"],
    certifications: ["title", "issuer", "credential_url"],
  }[type];

  return (
    <div className="admin-item" style={{ flexDirection: "column" }}>
      <div className="admin-form-grid" style={{ width: "100%" }}>
        {keys.map((k) => (
          <div className="field" key={k}>
            <label>{k.replaceAll("_", " ")}</label>
            <input value={form[k] || ""} onChange={set(k)} />
          </div>
        ))}
        {type === "projects" ? (
          <div className="field full">
            <label>Description</label>
            <textarea value={form.description || ""} onChange={set("description")} />
          </div>
        ) : null}
        {type === "experiences" ? (
          <div className="field full">
            <label>Highlights (one per line)</label>
            <textarea value={toLines(form.highlights)} onChange={(e) => setForm((f) => ({ ...f, highlights_text: e.target.value, highlights: fromLines(e.target.value) }))} />
          </div>
        ) : null}
        {type === "projects" ? (
          <div className="field full">
            <label>Tech tags (one per line)</label>
            <textarea value={toLines(form.tech_tags)} onChange={(e) => setForm((f) => ({ ...f, tech_tags_text: e.target.value, tech_tags: fromLines(e.target.value) }))} />
          </div>
        ) : null}
        <div className="field">
          <label>Sort order</label>
          <input type="number" value={form.sort_order || 0} onChange={set("sort_order")} />
        </div>
        {type === "experiences" ? (
          <div className="check-row">
            <input id={`current-${item.id}`} type="checkbox" checked={Boolean(form.is_current)} onChange={(e) => setForm((f) => ({ ...f, is_current: e.target.checked }))} />
            <label htmlFor={`current-${item.id}`}>Current role</label>
          </div>
        ) : null}
        {type === "projects" ? (
          <div className="check-row">
            <input id={`visible-${item.id}`} type="checkbox" checked={Boolean(form.is_visible)} onChange={(e) => setForm((f) => ({ ...f, is_visible: e.target.checked }))} />
            <label htmlFor={`visible-${item.id}`}>Visible on portfolio</label>
          </div>
        ) : null}
      </div>
      <div className="admin-item-actions" style={{ marginTop: 16 }}>
        <MatrixButton variant="sm" onClick={save}>Save</MatrixButton>
        <MatrixButton variant="sm" onClick={() => setEditing(false)}>Cancel</MatrixButton>
      </div>
    </div>
  );
}

function Messages({ items, refresh }) {
  if (!items.length) {
    return <div className="admin-note">No contact messages yet.</div>;
  }
  return (
    <div className="admin-list">
      {items.map((m) => (
        <div className="admin-item" key={m.id}>
          <div>
            <h4>{m.name} {!m.is_read ? <span className="badge">New</span> : null}</h4>
            <p><a href={`mailto:${m.email}`}>{m.email}</a> · {m.subject || "No subject"} · {new Date(m.created_at).toLocaleString()}</p>
            <p style={{ color: "#d1d8d4", marginTop: 10, whiteSpace: "pre-wrap" }}>{m.message}</p>
          </div>
          <div className="admin-item-actions">
            {!m.is_read ? (
              <MatrixButton variant="sm" onClick={async () => { await api(`/api/admin/messages/${m.id}/read`, { method: "PATCH" }); refresh(); }}>Mark read</MatrixButton>
            ) : null}
            <MatrixButton variant="sm danger" onClick={async () => { if (window.confirm("Delete message?")) { await api(`/api/admin/messages/${m.id}`, { method: "DELETE" }); refresh(); } }}>Delete</MatrixButton>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const nav = useNavigate();
  const [tab, setTab] = useState("profile");
  const [profile, setProfile] = useState(null);
  const [items, setItems] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Admin Dashboard | Maharshi Denuvakonda";
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "robots");
      document.head.appendChild(meta);
    }
    const previous = meta.getAttribute("content");
    meta.setAttribute("content", "noindex,nofollow");
    return () => {
      document.title = "Maharshi Denuvakonda | AI Engineer & Research Collaborator";
      if (previous) meta.setAttribute("content", previous);
      else meta.remove();
    };
  }, []);

  const load = async () => {
    setError("");
    try {
      const data = await api("/api/admin/all");
      setProfile(data.profile);
      setItems({
        experiences: data.experiences || [],
        projects: data.projects || [],
        skills: data.skills || [],
        education: data.education || [],
        certifications: data.certifications || [],
        messages: data.messages || [],
      });
    } catch (err) {
      if (err.message === "Unauthorized" || err.message === "Invalid token") {
        clearToken();
        nav("/admin/login", { replace: true });
      } else setError(err.message);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const logout = () => { clearToken(); nav("/admin/login", { replace: true }); };

  const listItems = items[tab] || [];

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div>
          <h1 className="admin-title">Portfolio Admin</h1>
          <p className="admin-sub">Manage every section of the public site from one place.</p>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <MatrixButton as="a" variant="outline" href="/" target="_blank" rel="noreferrer">View site ↗</MatrixButton>
          <MatrixButton variant="outline" onClick={logout}>Log out</MatrixButton>
        </div>
      </header>

      <div className="admin-layout">
        <aside className="admin-sidebar">
          {TABS.map(([key, label]) => (
            <button key={key} className={`admin-tab ${tab === key ? "active" : ""}`} onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </aside>

        <main className="admin-panel">
          <h2>{TABS.find(([k]) => k === tab)?.[1]}</h2>
          <p className="panel-sub">
            {tab === "profile"
              ? "Edit hero, about, contact details, and social links."
              : tab === "messages"
              ? "Contact form submissions are stored here and sent to your email via Brevo."
              : `Add or remove ${tab}. Changes appear on the public site after refresh.`}
          </p>

          {error ? <p className="login-error">{error}</p> : null}

          {tab === "profile" ? <ProfileForm data={profile} onSaved={load} /> : null}

          {tab === "messages" ? <Messages items={listItems} refresh={load} /> : null}

          {Object.keys(resourceLabels).includes(tab) ? (
            <>
              <div className="admin-list">
                {listItems.map((item) => (
                  <EditableItem key={`${tab}-${item.id}`} type={tab} item={item} onChanged={load} />
                ))}
              </div>
              <EmptyForm type={tab} onAdd={load} />
              {!listItems.length ? (
                <p className="admin-note">
                  No items yet. Add the first one below — it will appear on the public site automatically.
                </p>
              ) : null}
            </>
          ) : null}
        </main>
      </div>
    </div>
  );
}
