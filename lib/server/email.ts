import "server-only";
import { env } from "./env";

export const isEmailReady = () => Boolean(env().RESEND_API_KEY && env().EMAIL_FROM);

type Email = {
  to: string;
  subject: string;
  /** Plain sentences, written by us. Never put names or other user input here:
      anyone could sign up with a stranger's address and send them a message. */
  lines: string[];
  link?: { label: string; path: string };
};

/* Email apps can't read our CSS, so the brand colours are repeated here. */
function html({ subject, lines, link }: Email, url?: string) {
  const paragraph = (text: string) =>
    `<p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#1d1d1f">${text}</p>`;
  return `<!doctype html><html lang="en"><body style="margin:0;padding:32px 16px;background:#f5f5f7;font-family:Helvetica,Arial,sans-serif">
<div style="max-width:480px;margin:0 auto;padding:32px;background:#ffffff;border-radius:20px">
<p style="margin:0 0 24px;font-size:24px;font-weight:bold;font-style:italic;font-family:Georgia,serif;color:#006699">Closetria</p>
<h1 style="margin:0 0 16px;font-size:24px;line-height:30px;color:#1d1d1f">${subject}</h1>
${lines.map(paragraph).join("\n")}
${link ? `<p style="margin:24px 0 0"><a href="${url}" style="display:inline-block;padding:14px 28px;border-radius:26px;background:#4abeff;color:#0a2433;font-size:16px;font-weight:bold;text-decoration:none">${link.label}</a></p>` : ""}
</div></body></html>`;
}

export async function sendEmail(email: Email) {
  const { RESEND_API_KEY, EMAIL_FROM, APP_URL } = env();
  if (!isEmailReady()) throw new Error("Email is not set up");

  const url = email.link && `${APP_URL}${email.link.path}`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: EMAIL_FROM,
      to: [email.to],
      subject: email.subject,
      html: html(email, url),
      text: [...email.lines, ...(url ? [`${email.link?.label}: ${url}`] : [])].join("\n\n"),
    }),
  });
  if (!response.ok) throw new Error(`Resend refused the email (${response.status})`);
}
