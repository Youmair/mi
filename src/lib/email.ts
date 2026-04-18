interface Email {
  to: string;
  subject: string;
  body: string;
}

/**
 * Minimal email sender with three modes:
 *   1. RESEND_API_KEY set => Resend REST API
 *   2. SMTP_* set => (placeholder — wire nodemailer when deploying)
 *   3. Otherwise => log to stdout (dev default)
 */
export async function sendEmail(m: Email): Promise<void> {
  if (process.env.RESEND_API_KEY) {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "quotes@example.com",
        to: m.to,
        subject: m.subject,
        text: m.body,
      }),
    });
    return;
  }
  if (process.env.SMTP_HOST) {
    console.log("[SMTP stub]", m.to, m.subject);
    return;
  }
  console.log("[email:dev]", m);
}
