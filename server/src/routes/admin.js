import { Router } from "express";
import { query } from "../db/pool.js";
import { getAdminAll } from "../db/queries.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();
router.use(requireAdmin);

function cleanArray(value) {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean).slice(0, 100);
  if (typeof value === "string") return value.split(",").map((v) => v.trim()).filter(Boolean).slice(0, 100);
  return [];
}

function asText(value, max = 500) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function asInt(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? Math.trunc(num) : fallback;
}

function asId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

router.get("/all", async (req, res) => {
  const data = await getAdminAll();
  res.json(data);
});

// PROFILE
router.get("/profile", async (req, res) => {
  const { rows } = await query("SELECT * FROM profile WHERE id = 1");
  res.json(rows[0] || null);
});

router.put("/profile", async (req, res) => {
  const p = req.body || {};
  const { rows } = await query(
    `UPDATE profile SET name=$1,headline=$2,subtext=$3,about=$4,location=$5,email=$6,phone=$7,resume_url=$8,github_url=$9,linkedin_url=$10,portfolio_url=$11,avatar_url=$12,updated_at=NOW()
     WHERE id=1 RETURNING *`,
    [asText(p.name, 120), asText(p.headline, 200), asText(p.subtext, 500), asText(p.about, 10000), asText(p.location, 200), asText(p.email, 254), asText(p.phone, 40), asText(p.resume_url, 1000), asText(p.github_url, 1000), asText(p.linkedin_url, 1000), asText(p.portfolio_url, 1000), asText(p.avatar_url, 1000)]
  );
  res.json(rows[0]);
});

// EXPERIENCES
router.get("/experiences", async (req, res) => {
  const { rows } = await query("SELECT * FROM experiences ORDER BY sort_order ASC, id ASC");
  res.json(rows);
});
router.post("/experiences", async (req, res) => {
  const e = req.body || {};
  const { rows } = await query(
    `INSERT INTO experiences (company,role,location,start_date,end_date,is_current,highlights,sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8) RETURNING *`,
    [asText(e.company, 200), asText(e.role, 200), asText(e.location, 200), asText(e.start_date, 40), asText(e.end_date, 40), !!e.is_current, JSON.stringify(cleanArray(e.highlights)), asInt(e.sort_order, 0)]
  );
  res.json(rows[0]);
});
router.put("/experiences/:id", async (req, res) => {
  const id = asId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  const e = req.body || {};
  const { rows } = await query(
    `UPDATE experiences SET company=$1,role=$2,location=$3,start_date=$4,end_date=$5,is_current=$6,highlights=$7::jsonb,sort_order=$8 WHERE id=$9 RETURNING *`,
    [asText(e.company, 200), asText(e.role, 200), asText(e.location, 200), asText(e.start_date, 40), asText(e.end_date, 40), !!e.is_current, JSON.stringify(cleanArray(e.highlights)), asInt(e.sort_order, 0), id]
  );
  res.json(rows[0] || null);
});
router.delete("/experiences/:id", async (req, res) => {
  const id = asId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  await query("DELETE FROM experiences WHERE id=$1", [id]);
  res.json({ ok: true });
});

// PROJECTS
router.get("/projects", async (req, res) => {
  const { rows } = await query("SELECT * FROM projects ORDER BY sort_order ASC, id DESC");
  res.json(rows);
});
router.post("/projects", async (req, res) => {
  const p = req.body || {};
  const { rows } = await query(
    `INSERT INTO projects (title,description,tech_tags,github_url,live_url,is_visible,sort_order)
     VALUES ($1,$2,$3::jsonb,$4,$5,$6,$7) RETURNING *`,
    [asText(p.title, 200), asText(p.description, 5000), JSON.stringify(cleanArray(p.tech_tags)), asText(p.github_url, 1000), asText(p.live_url, 1000), p.is_visible !== false, asInt(p.sort_order, 0)]
  );
  res.json(rows[0]);
});
router.put("/projects/:id", async (req, res) => {
  const id = asId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  const p = req.body || {};
  const { rows } = await query(
    `UPDATE projects SET title=$1,description=$2,tech_tags=$3::jsonb,github_url=$4,live_url=$5,is_visible=$6,sort_order=$7 WHERE id=$8 RETURNING *`,
    [asText(p.title, 200), asText(p.description, 5000), JSON.stringify(cleanArray(p.tech_tags)), asText(p.github_url, 1000), asText(p.live_url, 1000), p.is_visible !== false, asInt(p.sort_order, 0), id]
  );
  res.json(rows[0] || null);
});
router.delete("/projects/:id", async (req, res) => {
  const id = asId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  await query("DELETE FROM projects WHERE id=$1", [id]);
  res.json({ ok: true });
});

// SKILLS
router.get("/skills", async (req, res) => {
  const { rows } = await query("SELECT * FROM skills ORDER BY sort_order ASC, id ASC");
  res.json(rows);
});
router.post("/skills", async (req, res) => {
  const s = req.body || {};
  const { rows } = await query(
    `INSERT INTO skills (name,category,icon_key,sort_order) VALUES ($1,$2,$3,$4) RETURNING *`,
    [asText(s.name, 120), asText(s.category, 120) || "General", asText(s.icon_key, 120), asInt(s.sort_order, 0)]
  );
  res.json(rows[0]);
});
router.put("/skills/:id", async (req, res) => {
  const id = asId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  const s = req.body || {};
  const { rows } = await query(
    `UPDATE skills SET name=$1,category=$2,icon_key=$3,sort_order=$4 WHERE id=$5 RETURNING *`,
    [asText(s.name, 120), asText(s.category, 120) || "General", asText(s.icon_key, 120), asInt(s.sort_order, 0), id]
  );
  res.json(rows[0] || null);
});
router.delete("/skills/:id", async (req, res) => {
  const id = asId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  await query("DELETE FROM skills WHERE id=$1", [id]);
  res.json({ ok: true });
});

// EDUCATION
router.get("/education", async (req, res) => {
  const { rows } = await query("SELECT * FROM education ORDER BY sort_order ASC, id ASC");
  res.json(rows);
});
router.post("/education", async (req, res) => {
  const e = req.body || {};
  const { rows } = await query(
    `INSERT INTO education (institution,degree,field,start_date,end_date,sort_order) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [asText(e.institution, 200), asText(e.degree, 200), asText(e.field, 200), asText(e.start_date, 40), asText(e.end_date, 40), asInt(e.sort_order, 0)]
  );
  res.json(rows[0]);
});
router.put("/education/:id", async (req, res) => {
  const id = asId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  const e = req.body || {};
  const { rows } = await query(
    `UPDATE education SET institution=$1,degree=$2,field=$3,start_date=$4,end_date=$5,sort_order=$6 WHERE id=$7 RETURNING *`,
    [asText(e.institution, 200), asText(e.degree, 200), asText(e.field, 200), asText(e.start_date, 40), asText(e.end_date, 40), asInt(e.sort_order, 0), id]
  );
  res.json(rows[0] || null);
});
router.delete("/education/:id", async (req, res) => {
  const id = asId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  await query("DELETE FROM education WHERE id=$1", [id]);
  res.json({ ok: true });
});

// CERTIFICATIONS
router.get("/certifications", async (req, res) => {
  const { rows } = await query("SELECT * FROM certifications ORDER BY sort_order ASC, id DESC");
  res.json(rows);
});
router.post("/certifications", async (req, res) => {
  const c = req.body || {};
  const { rows } = await query(
    `INSERT INTO certifications (title,issuer,credential_url,sort_order) VALUES ($1,$2,$3,$4) RETURNING *`,
    [asText(c.title, 200), asText(c.issuer, 200), asText(c.credential_url, 1000), asInt(c.sort_order, 0)]
  );
  res.json(rows[0]);
});
router.put("/certifications/:id", async (req, res) => {
  const id = asId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  const c = req.body || {};
  const { rows } = await query(
    `UPDATE certifications SET title=$1,issuer=$2,credential_url=$3,sort_order=$4 WHERE id=$5 RETURNING *`,
    [asText(c.title, 200), asText(c.issuer, 200), asText(c.credential_url, 1000), asInt(c.sort_order, 0), id]
  );
  res.json(rows[0] || null);
});
router.delete("/certifications/:id", async (req, res) => {
  const id = asId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  await query("DELETE FROM certifications WHERE id=$1", [id]);
  res.json({ ok: true });
});

// MESSAGES
router.get("/messages", async (req, res) => {
  const { rows } = await query("SELECT * FROM contact_messages ORDER BY created_at DESC");
  res.json(rows);
});
router.patch("/messages/:id/read", async (req, res) => {
  const id = asId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  const { rows } = await query("UPDATE contact_messages SET is_read=true WHERE id=$1 RETURNING *", [id]);
  res.json(rows[0] || null);
});
router.delete("/messages/:id", async (req, res) => {
  const id = asId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  await query("DELETE FROM contact_messages WHERE id=$1", [id]);
  res.json({ ok: true });
});

export default router;
