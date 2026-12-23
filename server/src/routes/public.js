import { Router } from "express";
import { query } from "../db/pool.js";
import { getContent } from "../db/queries.js";
import { sendContactNotification } from "../services/brevo.js";

const router = Router();

router.get("/content", async (req, res) => {
  const content = await getContent();
  res.json(content);
});

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateContact(body) {
  const read = (key, max) => {
    const value = body?.[key];
    return typeof value === "string" ? value.trim().slice(0, max) : "";
  };
  const name = read("name", 100);
  const email = read("email", 254);
  const subject = read("subject", 200);
  const message = read("message", 5000);

  if (!name || !email || !subject || !message) {
    return { error: "All fields are required." };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return { error: "Enter a valid email address." };
  }
  return { value: { name, email, subject, message } };
}

router.post("/contact", async (req, res) => {
  const { error, value } = validateContact(req.body);
  if (error) {
    res.status(400).json({ error });
    return;
  }

  const { name, email, subject, message } = value;
  const { rows } = await query(
    `INSERT INTO contact_messages (name, email, subject, message)
     VALUES ($1, $2, $3, $4) RETURNING id, created_at`,
    [name, email, subject, message]
  );
  let notification = { ok: false, error: "Email notification failed" };
  try {
    notification = await sendContactNotification(value);
  } catch (err) {
    console.error("Contact email notification failed:", err.message);
  }
  res.status(201).json({ ok: true, id: rows[0].id, notification });
});

export default router;
