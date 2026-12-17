import "server-only";

export type EmailMessage = { to: string; subject: string; html: string; text: string };

export type SendResult = { delivered: boolean; provider: "resend" | "log"; error?: string };

/**
 * Sends a transactional email through Resend when RESEND_API_KEY and EMAIL_FROM
 * are configured. Without them (local development) the message is logged and
 * reported as not delivered, so nothing pretends an email went out.
 */
export async function sendEmail(message: EmailMessage): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    console.info(`[email:log] to=${message.to} subject="${message.subject}"\n${message.text}`);
    return { delivered: false, provider: "log" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [message.to], subject: message.subject, html: message.html, text: message.text }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      const body = await res.text();
      console.error(`[email:resend] ${res.status} ${body}`);
      return { delivered: false, provider: "resend", error: `HTTP ${res.status}` };
    }
    return { delivered: true, provider: "resend" };
  } catch (err) {
    console.error("[email:resend] request failed", err);
    return { delivered: false, provider: "resend", error: String(err) };
  }
}
