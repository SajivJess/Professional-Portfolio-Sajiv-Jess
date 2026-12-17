const nodemailer = require("nodemailer");

const DEFAULT_RECIPIENT = "sajiv2580@gmail.com";

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
    body: JSON.stringify(body),
  };
}

exports.handler = async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { success: false, error: "Method Not Allowed" });
  }

  let data = {};
  try {
    data = event.body ? JSON.parse(event.body) : {};
  } catch (_) {
    return jsonResponse(400, { success: false, error: "Invalid request payload." });
  }

  if (
    (typeof data._honey === "string" && data._honey.trim() !== "") ||
    (typeof data._gotcha === "string" && data._gotcha.trim() !== "")
  ) {
    return jsonResponse(200, { success: true });
  }

  const name = String(data.name || "").trim();
  const email = String(data.email || "").trim();
  const message = String(data.message || "").trim();

  if (!name || !email || !message) {
    return jsonResponse(400, {
      success: false,
      error: "Please fill in your name, email, and project brief.",
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse(400, {
      success: false,
      error: "Please enter a valid work email address.",
    });
  }

  const gmailUser = process.env.GMAIL_USER || process.env.SMTP_USER;
  const gmailPass = process.env.GMAIL_PASS || process.env.SMTP_PASS;

  if (!gmailUser || !gmailPass) {
    return jsonResponse(503, {
      success: false,
      configured: false,
      error: "Direct email credentials are not configured yet.",
    });
  }

  const recipient = process.env.CONTACT_TO_EMAIL || DEFAULT_RECIPIENT;
  const subject =
    String(data._subject || "").trim() ||
    `New Engineering Enquiry from ${name} — studio.sajivjess.dev`;

  const details = [
    ["Name", name],
    ["Work Email", email],
    ["Company / Agency", data.company],
    ["Website", data.website],
    ["Service", data.service],
    ["Currency", data.currency],
    ["Estimated Budget", data.budget],
    ["Timeline", data.timeline],
    ["Phone / WhatsApp", data.phone],
    ["Landing Page", data.landing_page],
    ["UTM Source", data.utm_source],
    ["UTM Medium", data.utm_medium],
    ["UTM Campaign", data.utm_campaign],
  ].filter(([, val]) => String(val || "").trim() !== "");

  const textBody = [
    ...details.map(([label, val]) => `${label}: ${String(val).trim()}`),
    "",
    "Project Brief:",
    message,
  ].join("\n");

  const rowsHtml = details
    .map(
      ([label, val]) =>
        `<tr><td style="padding:8px 12px;border:1px solid #e5e7eb;font-weight:600;color:#111318;background:#f8f9fb;width:180px;">${escapeHtml(
          label
        )}</td><td style="padding:8px 12px;border:1px solid #e5e7eb;color:#374151;">${escapeHtml(
          String(val).trim()
        )}</td></tr>`
    )
    .join("");

  const htmlBody = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:640px;margin:0 auto;color:#111318;">
      <h2 style="margin:0 0 12px;font-size:20px;">New Project Enquiry — studio.sajivjess.dev</h2>
      <table style="border-collapse:collapse;width:100%;font-size:14px;margin-bottom:16px;">
        <tbody>${rowsHtml}</tbody>
      </table>
      <div style="padding:14px 16px;border:1px solid #e5e7eb;border-radius:8px;background:#faf9f6;">
        <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#785b18;margin-bottom:6px;">Project Brief</div>
        <div style="font-size:14px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(message)}</div>
      </div>
    </div>
  `;

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
      connectionTimeout: 7000,
      greetingTimeout: 7000,
      socketTimeout: 9000,
    });

    await transporter.sendMail({
      from: `"Sajiv Jess Studio" <${gmailUser}>`,
      to: recipient,
      replyTo: email,
      subject,
      text: textBody,
      html: htmlBody,
    });

    return jsonResponse(200, { success: true, provider: "gmail-smtp" });
  } catch (err) {
    console.error("Contact email send failed:", err);
    return jsonResponse(502, {
      success: false,
      configured: true,
      error: "Failed to deliver email via SMTP.",
    });
  }
};
