export async function sendContactNotification({ name, email, subject, message }) {
  const apiKey = process.env.BREVO_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL || process.env.ADMIN_EMAIL;
  const senderEmail = process.env.BREVO_SENDER_EMAIL || process.env.ADMIN_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "Portfolio Contact";

  if (!apiKey) {
    console.warn("BREVO_API_KEY not set; skipping email notification.");
    return { skipped: true };
  }

  const payload = {
    sender: { name: senderName, email: senderEmail },
    to: [{ email: toEmail, name: "Maharshi Denuvakonda" }],
    replyTo: { email, name },
    subject: `[Portfolio] ${subject || "New contact message"} — ${name}`,
    htmlContent: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111">
        <h2 style="margin-bottom:8px">New portfolio contact message</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(subject || "(none)")}</p>
        <p><strong>Message:</strong></p>
        <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
      </div>
    `,
  };

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
      accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Brevo error: ${res.status} ${text}`);
  }
  return { ok: true };
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
