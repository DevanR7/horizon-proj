import { getSiteUrl } from "@/lib/utils";

export interface ContactNotificationPayload {
  id?: number;
  name: string;
  email: string;
  subject?: string | null;
  message: string;
  createdAt?: Date;
}

export interface NotificationDispatchResult {
  dispatched: string[];
  failed: string[];
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getNotificationChannelsStatus() {
  const emailConfigured = Boolean(
    process.env.RESEND_API_KEY?.trim() && process.env.CONTACT_NOTIFY_EMAIL?.trim()
  );
  const discordConfigured = Boolean(process.env.DISCORD_WEBHOOK_URL?.trim());
  const telegramConfigured = Boolean(
    process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_CHAT_ID?.trim()
  );

  const activeChannels = [
    emailConfigured ? "Resend Email" : null,
    discordConfigured ? "Discord" : null,
    telegramConfigured ? "Telegram" : null,
  ].filter((c): c is string => Boolean(c));

  return {
    configured: activeChannels.length > 0,
    channels: activeChannels,
    autoReplyEnabled: emailConfigured && process.env.RESEND_SEND_AUTOREPLY === "true",
  };
}

async function sendResendEmailNotification(payload: ContactNotificationPayload): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const notifyTo = process.env.CONTACT_NOTIFY_EMAIL?.trim();
  if (!apiKey || !notifyTo) return;

  const fromAddress =
    process.env.RESEND_FROM_EMAIL?.trim() || "Horizon Portfolio <onboarding@resend.dev>";
  const subjectLine = payload.subject
    ? `[Portfolio Inquiry] ${payload.subject}`
    : `[Portfolio Inquiry] New message from ${payload.name}`;
  const adminInboxUrl = `${getSiteUrl()}/admin/messages`;

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; line-height: 1.6; max-width: 600px;">
      <h2 style="margin: 0 0 12px; font-size: 18px; color: #0f172a;">New Portfolio Contact Inquiry</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 14px;">
        <tr>
          <td style="padding: 6px 0; color: #64748b; width: 96px;">Sender</td>
          <td style="padding: 6px 0; font-weight: 600;">${escapeHtml(payload.name)}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Email</td>
          <td style="padding: 6px 0;"><a href="mailto:${escapeHtml(payload.email)}" style="color: #0284c7;">${escapeHtml(payload.email)}</a></td>
        </tr>
        ${
          payload.subject
            ? `<tr><td style="padding: 6px 0; color: #64748b;">Subject</td><td style="padding: 6px 0;">${escapeHtml(payload.subject)}</td></tr>`
            : ""
        }
      </table>
      <div style="padding: 14px 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; white-space: pre-wrap; font-size: 14px;">${escapeHtml(payload.message)}</div>
      <p style="margin-top: 16px; font-size: 12px; color: #64748b;">
        Open <a href="${escapeHtml(adminInboxUrl)}" style="color: #0284c7;">Admin Messages</a> or reply directly to this email.
      </p>
    </div>
  `.trim();

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [notifyTo],
      reply_to: payload.email,
      subject: subjectLine.slice(0, 160),
      html: htmlBody,
    }),
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) {
    throw new Error(`Resend API responded with HTTP ${res.status}`);
  }

  // Optional auto-reply confirmation when custom sender domain is verified
  if (process.env.RESEND_SEND_AUTOREPLY === "true") {
    const autoReplyHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; line-height: 1.6; max-width: 560px;">
        <p style="margin: 0 0 12px;">Hi ${escapeHtml(payload.name)},</p>
        <p style="margin: 0 0 12px;">Thank you for reaching out. Your message${
          payload.subject ? ` regarding <strong>${escapeHtml(payload.subject)}</strong>` : ""
        } has been received and logged.</p>
        <p style="margin: 0 0 16px;">I will review the details and reply directly to this email address shortly.</p>
        <p style="margin: 0; font-size: 13px; color: #64748b;">Best regards,<br/>Horizon Portfolio</p>
      </div>
    `.trim();

    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [payload.email],
        reply_to: notifyTo,
        subject: "Message received: Thank you for getting in touch",
        html: autoReplyHtml,
      }),
      signal: AbortSignal.timeout(5000),
    }).catch((err) => {
      console.warn("[Notifications] Auto-reply skipped or failed:", err);
    });
  }
}

async function sendDiscordWebhookNotification(payload: ContactNotificationPayload): Promise<void> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL?.trim();
  if (!webhookUrl) return;

  const adminInboxUrl = `${getSiteUrl()}/admin/messages`;
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      embeds: [
        {
          title: payload.subject
            ? `New Inquiry: ${payload.subject.slice(0, 180)}`
            : "New Portfolio Contact Message",
          url: adminInboxUrl,
          color: 0x0284c7,
          fields: [
            { name: "Sender", value: payload.name.slice(0, 100), inline: true },
            { name: "Email", value: payload.email.slice(0, 120), inline: true },
            {
              name: "Message",
              value:
                payload.message.length > 1500
                  ? `${payload.message.slice(0, 1497)}...`
                  : payload.message,
            },
          ],
          timestamp: (payload.createdAt || new Date()).toISOString(),
        },
      ],
    }),
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) {
    throw new Error(`Discord webhook responded with HTTP ${res.status}`);
  }
}

async function sendTelegramNotification(payload: ContactNotificationPayload): Promise<void> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!botToken || !chatId) return;

  const excerpt =
    payload.message.length > 1200 ? `${payload.message.slice(0, 1197)}...` : payload.message;
  const text = [
    `<b>New Portfolio Inquiry</b>`,
    `<b>From:</b> ${escapeHtml(payload.name)} (${escapeHtml(payload.email)})`,
    payload.subject ? `<b>Subject:</b> ${escapeHtml(payload.subject)}` : null,
    ``,
    escapeHtml(excerpt),
  ]
    .filter((line) => line !== null)
    .join("\n");

  const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) {
    throw new Error(`Telegram API responded with HTTP ${res.status}`);
  }
}

/**
 * Dispatches real-time contact notifications across all configured channels in parallel.
 * Never throws so database message persistence remains unaffected by third-party outages.
 */
export async function notifyNewContactMessage(
  payload: ContactNotificationPayload
): Promise<NotificationDispatchResult> {
  const tasks: Array<{ name: string; run: () => Promise<void> }> = [];

  if (process.env.RESEND_API_KEY?.trim() && process.env.CONTACT_NOTIFY_EMAIL?.trim()) {
    tasks.push({ name: "resend", run: () => sendResendEmailNotification(payload) });
  }
  if (process.env.DISCORD_WEBHOOK_URL?.trim()) {
    tasks.push({ name: "discord", run: () => sendDiscordWebhookNotification(payload) });
  }
  if (process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_CHAT_ID?.trim()) {
    tasks.push({ name: "telegram", run: () => sendTelegramNotification(payload) });
  }

  if (tasks.length === 0) {
    return { dispatched: [], failed: [] };
  }

  const settled = await Promise.allSettled(tasks.map((t) => t.run()));
  const dispatched: string[] = [];
  const failed: string[] = [];

  settled.forEach((result, idx) => {
    const channel = tasks[idx].name;
    if (result.status === "fulfilled") {
      dispatched.push(channel);
    } else {
      failed.push(channel);
      console.warn(`[Notifications] Failed to dispatch ${channel} alert:`, result.reason);
    }
  });

  return { dispatched, failed };
}
