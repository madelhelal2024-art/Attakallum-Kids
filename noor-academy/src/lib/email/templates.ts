import type { Locale } from "@/lib/i18n";
import type { EmailMessage } from "./send";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(locale: Locale, title: string, rows: string[], cta?: { label: string; href: string }) {
  const dir = locale === "ar" ? "rtl" : "ltr";
  const align = locale === "ar" ? "right" : "left";
  const font = locale === "ar" ? "Tahoma, Arial, sans-serif" : "'Century Gothic', Arial, sans-serif";
  return `<!doctype html><html lang="${locale}" dir="${dir}"><body style="margin:0;background:#F7F1EA;font-family:${font};color:#2F3E4E">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#2F3E4E;padding:20px 28px;color:#D9B88C;font-size:20px;font-weight:bold;text-align:${align}">${locale === "ar" ? "أكاديمية نور العربية" : "Noor Arabic Academy"}</td></tr>
<tr><td style="padding:28px;text-align:${align};line-height:1.7">
<h1 style="font-size:20px;margin:0 0 16px">${esc(title)}</h1>
${rows.map((r) => `<p style="margin:0 0 10px">${r}</p>`).join("")}
${cta ? `<p style="margin:24px 0 0"><a href="${esc(cta.href)}" style="display:inline-block;background:#9A5530;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold">${esc(cta.label)}</a></p>` : ""}
</td></tr></table></td></tr></table></body></html>`;
}

export type BookingEmailData = {
  locale: Locale;
  recipientName: string;
  courseTitle: string;
  learnerName: string;
  localTime: string;
  cairoTime: string;
  accountUrl: string;
  needsEmailConfirmation: boolean;
};

export function bookingConfirmationEmail(d: BookingEmailData, to: string): EmailMessage {
  const ar = d.locale === "ar";
  const title = ar ? "استلمنا طلب الحصة التجريبية" : "We received your trial lesson request";
  const lines = ar
    ? [
        `مرحبًا ${esc(d.recipientName || "")}،`,
        `شكرًا لحجزك حصة تجريبية في <strong>${esc(d.courseTitle)}</strong> للمتعلّم: <strong>${esc(d.learnerName)}</strong>.`,
        `الموعد المفضّل: <strong>${esc(d.localTime)}</strong> (بتوقيتك)، ويوافق ${esc(d.cairoTime)} بتوقيت القاهرة.`,
        "سيتواصل معك فريق الأكاديمية لتأكيد الموعد وإرسال رابط الحصة.",
        ...(d.needsEmailConfirmation ? ["لتفعيل حسابك، افتح رسالة تأكيد البريد التي أرسلناها إليك منفصلة."] : []),
      ]
    : [
        `Hello ${esc(d.recipientName || "")},`,
        `Thank you for booking a trial lesson in <strong>${esc(d.courseTitle)}</strong> for <strong>${esc(d.learnerName)}</strong>.`,
        `Preferred time: <strong>${esc(d.localTime)}</strong> (your time), which is ${esc(d.cairoTime)} Cairo time.`,
        "Our team will contact you to confirm the time and send the lesson link.",
        ...(d.needsEmailConfirmation ? ["To activate your account, open the separate email-confirmation message we sent you."] : []),
      ];
  const text = lines.map((l) => l.replace(/<[^>]+>/g, "")).join("\n") + `\n\n${d.accountUrl}`;
  return {
    to,
    subject: title,
    html: layout(d.locale, title, lines, { label: ar ? "افتح حسابك" : "Open your account", href: d.accountUrl }),
    text,
  };
}

export function academyNewBookingEmail(
  d: { courseTitle: string; learnerName: string; bookerEmail: string; cairoTime: string; studentTimezone: string; adminUrl: string },
  to: string,
): EmailMessage {
  const title = "حجز حصة تجريبية جديد — New trial booking";
  const lines = [
    `الكورس / Course: <strong>${esc(d.courseTitle)}</strong>`,
    `المتعلّم / Learner: ${esc(d.learnerName)}`,
    `البريد / Email: ${esc(d.bookerEmail)}`,
    `الموعد بتوقيت القاهرة / Cairo time: <strong>${esc(d.cairoTime)}</strong>`,
    `منطقة الطالب الزمنية / Student timezone: ${esc(d.studentTimezone)}`,
  ];
  return {
    to,
    subject: title,
    html: layout("ar", title, lines, { label: "لوحة الإدارة", href: d.adminUrl }),
    text: lines.map((l) => l.replace(/<[^>]+>/g, "")).join("\n") + `\n\n${d.adminUrl}`,
  };
}

export function lessonConfirmedEmail(
  d: {
    locale: Locale;
    recipientName: string;
    courseTitle: string;
    learnerName: string;
    localTime: string;
    cairoTime: string;
    meetingUrl: string;
  },
  to: string,
): EmailMessage {
  const ar = d.locale === "ar";
  const title = ar ? "تم تأكيد الحصة التجريبية" : "Your trial lesson is confirmed";
  const lines = ar
    ? [
        `مرحبًا ${esc(d.recipientName)}،`,
        `تم تأكيد الحصة التجريبية في <strong>${esc(d.courseTitle)}</strong> للمتعلّم: <strong>${esc(d.learnerName)}</strong>.`,
        `الموعد: <strong>${esc(d.localTime)}</strong> (بتوقيتك)، ويوافق ${esc(d.cairoTime)} بتوقيت القاهرة.`,
        "افتح رابط الحصة قبل الموعد بدقائق، وتأكد من عمل الميكروفون والكاميرا.",
      ]
    : [
        `Hello ${esc(d.recipientName)},`,
        `Your trial lesson in <strong>${esc(d.courseTitle)}</strong> for <strong>${esc(d.learnerName)}</strong> is confirmed.`,
        `Time: <strong>${esc(d.localTime)}</strong> (your time), which is ${esc(d.cairoTime)} Cairo time.`,
        "Open the lesson link a few minutes early and check your microphone and camera.",
      ];
  return {
    to,
    subject: title,
    html: layout(d.locale, title, lines, { label: ar ? "رابط الحصة" : "Lesson link", href: d.meetingUrl }),
    text: lines.map((l) => l.replace(/<[^>]+>/g, "")).join("\n") + `\n\n${d.meetingUrl}`,
  };
}
