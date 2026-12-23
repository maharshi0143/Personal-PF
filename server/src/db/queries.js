import { pool } from "./pool.js";

export async function getContent() {
  const client = await pool.connect();
  try {
    const profile = await client.query("SELECT * FROM profile WHERE id = 1");
    const experiences = await client.query("SELECT * FROM experiences ORDER BY sort_order ASC, id ASC");
    const projects = await client.query("SELECT * FROM projects WHERE is_visible = true ORDER BY sort_order ASC, id DESC");
    const skills = await client.query("SELECT * FROM skills ORDER BY sort_order ASC, id ASC");
    const education = await client.query("SELECT * FROM education ORDER BY sort_order ASC, id ASC");
    const certifications = await client.query("SELECT * FROM certifications ORDER BY sort_order ASC, id DESC");

    return {
      profile: profile.rows[0] || null,
      experiences: experiences.rows,
      projects: projects.rows,
      skills: skills.rows,
      education: education.rows,
      certifications: certifications.rows,
    };
  } finally {
    client.release();
  }
}

export async function getAdminAll() {
  const client = await pool.connect();
  try {
    const profile = await client.query("SELECT * FROM profile WHERE id = 1");
    const experiences = await client.query("SELECT * FROM experiences ORDER BY sort_order ASC, id ASC");
    const projects = await client.query("SELECT * FROM projects ORDER BY sort_order ASC, id DESC");
    const skills = await client.query("SELECT * FROM skills ORDER BY sort_order ASC, id ASC");
    const education = await client.query("SELECT * FROM education ORDER BY sort_order ASC, id ASC");
    const certifications = await client.query("SELECT * FROM certifications ORDER BY sort_order ASC, id DESC");
    const messages = await client.query("SELECT * FROM contact_messages ORDER BY created_at DESC");

    return {
      profile: profile.rows[0] || null,
      experiences: experiences.rows,
      projects: projects.rows,
      skills: skills.rows,
      education: education.rows,
      certifications: certifications.rows,
      messages: messages.rows,
    };
  } finally {
    client.release();
  }
}
