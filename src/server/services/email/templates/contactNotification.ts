import "server-only";

export interface ContactNotificationData {
  name: string;
  email: string;
  inquiryType: string;
  message: string;
  requestId: string;
  submittedAt?: string;
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return (text || "").replace(/[&<>"']/g, (char) => map[char]);
}

function formatDate(date: Date): string {
  return (
    date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }) +
    " • " +
    date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
  );
}

export function generateContactNotificationEmail(
  data: ContactNotificationData,
): string {
  const safeName = escapeHtml(data.name || "Unknown");
  const safeEmail = escapeHtml(data.email || "");
  const safeInquiryType = escapeHtml(data.inquiryType || "General");
  const safeMessage = escapeHtml(data.message || "(No message)");
  const site = "https://tushardevx01.tech";
  const siteLabel = "tushardevx01.tech";
  const submittedTime = escapeHtml(data.submittedAt || formatDate(new Date()));

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>New Contact Request</title>
  <style>
    body { margin:0; padding:0; background-color:#000000; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif; color:#EDEDED; }
    a { color:inherit; }
    .reply-btn:hover { background-color: #F4F4F5 !important; box-shadow: 0 6px 24px rgba(255,255,255,0.25) !important; }
    @media only screen and (max-width: 620px) {
      .shell { padding: 16px 8px !important; }
      .card { padding: 20px 16px !important; border-radius: 16px !important; }
      .stack-cell { display:block !important; width:100% !important; }
      .stack-label { padding-bottom: 2px !important; }
      .stack-value { text-align:left !important; padding-top:0 !important; }
      .cta-wrap { padding-top: 16px !important; }
    }
  </style>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
</head>
<body style="margin:0;padding:0;background-color:#000000;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#EDEDED;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background-color:#000000;">
    <tr>
      <td align="center" class="shell" style="padding:32px 16px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:620px;">
          <tr>
            <td class="card" style="background-color:#0c0c10;border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:32px 28px;box-shadow:0 20px 48px rgba(0,0,0,0.8);">

              <!-- Brand Header -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px;">
                <tr>
                  <td style="vertical-align:middle;width:44px;">
                    <img src="https://tushardevx01.tech/images/logo.png" alt="Tushar Kanti Dey Logo" width="38" height="38" style="display:block;border-radius:10px;border:1px solid rgba(255,255,255,0.1);" />
                  </td>
                  <td style="vertical-align:middle;padding-left:12px;">
                    <div style="font-size:15px;font-weight:700;color:#FFFFFF;letter-spacing:-0.01em;line-height:1.2;">Tushar Kanti Dey</div>
                    <div style="font-size:12px;color:#71717A;font-weight:500;margin-top:2px;">Dossier &bull; Portfolio Inbound</div>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;background-color:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.22);border-radius:999px;padding:5px 12px;color:#38BDF8;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;line-height:1;">NEW CONTACT REQUEST</span>
                  </td>
                </tr>
              </table>

              <!-- Heading -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding-bottom:6px;font-size:28px;line-height:1.2;letter-spacing:-0.03em;font-weight:800;color:#FFFFFF;">New Contact Request</td>
                </tr>
                <tr>
                  <td style="padding-bottom:22px;font-size:14px;line-height:1.5;color:#A1A1AA;">Someone submitted your portfolio contact form.</td>
                </tr>
              </table>

              <!-- Details Table -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#121217;border:1px solid rgba(255,255,255,0.06);border-radius:14px;overflow:hidden;">
                <tr>
                  <td class="stack-cell stack-label" style="width:32%;padding:14px 18px;border-bottom:1px solid rgba(255,255,255,0.05);font-size:11px;line-height:1.4;letter-spacing:1.2px;text-transform:uppercase;font-weight:700;color:#71717A;">👤 Name</td>
                  <td class="stack-cell stack-value" style="padding:14px 18px;border-bottom:1px solid rgba(255,255,255,0.05);font-size:15px;line-height:1.5;font-weight:600;color:#FFFFFF;word-break:break-word;">${safeName}</td>
                </tr>
                <tr>
                  <td class="stack-cell stack-label" style="width:32%;padding:14px 18px;border-bottom:1px solid rgba(255,255,255,0.05);font-size:11px;line-height:1.4;letter-spacing:1.2px;text-transform:uppercase;font-weight:700;color:#71717A;">📧 Email</td>
                  <td class="stack-cell stack-value" style="padding:14px 18px;border-bottom:1px solid rgba(255,255,255,0.05);font-size:15px;line-height:1.5;font-weight:600;color:#38BDF8;word-break:break-word;"><a href="mailto:${encodeURIComponent(safeEmail)}" style="color:#38BDF8;text-decoration:none;">${safeEmail}</a></td>
                </tr>
                <tr>
                  <td class="stack-cell stack-label" style="width:32%;padding:14px 18px;border-bottom:1px solid rgba(255,255,255,0.05);font-size:11px;line-height:1.4;letter-spacing:1.2px;text-transform:uppercase;font-weight:700;color:#71717A;">📂 Reason</td>
                  <td class="stack-cell stack-value" style="padding:14px 18px;border-bottom:1px solid rgba(255,255,255,0.05);font-size:15px;line-height:1.5;font-weight:600;color:#FFFFFF;word-break:break-word;">${safeInquiryType}</td>
                </tr>
                <tr>
                  <td class="stack-cell stack-label" style="width:32%;padding:14px 18px;font-size:11px;line-height:1.4;letter-spacing:1.2px;text-transform:uppercase;font-weight:700;color:#71717A;">🕒 Submitted</td>
                  <td class="stack-cell stack-value" style="padding:14px 18px;font-size:14px;line-height:1.5;font-weight:500;color:#D4D4D8;word-break:break-word;">${submittedTime}</td>
                </tr>
              </table>

              <!-- Message Card -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;background-color:#121217;border:1px solid rgba(255,255,255,0.06);border-left:3px solid #38BDF8;border-radius:14px;overflow:hidden;">
                <tr>
                  <td style="padding:18px 20px 8px 20px;font-size:11px;line-height:1.4;letter-spacing:1.2px;text-transform:uppercase;font-weight:700;color:#71717A;">💬 Message</td>
                </tr>
                <tr>
                  <td style="padding:0 20px 20px 20px;font-size:15px;line-height:1.7;color:#E4E4E7;white-space:pre-wrap;word-break:break-word;">"${safeMessage}"</td>
                </tr>
              </table>

              <!-- Call to Action -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;">
                <tr>
                  <td align="center" class="cta-wrap">
                    <a href="mailto:${encodeURIComponent(safeEmail)}" class="reply-btn" style="display:inline-block;padding:13px 32px;border-radius:12px;background-color:#FFFFFF;color:#000000;font-size:14px;font-weight:700;text-decoration:none;box-shadow:0 4px 20px rgba(255,255,255,0.12);letter-spacing:-0.01em;">Reply to Sender &rarr;</a>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding-top:20px;">
                    <div style="font-size:11px;line-height:1.4;letter-spacing:1.2px;text-transform:uppercase;font-weight:700;color:#71717A;margin-bottom:6px;">Visit Portfolio</div>
                    <div>
                      <a href="${site}" style="color:#FFFFFF;font-size:14px;font-weight:600;text-decoration:none;">${siteLabel} </a>
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Footer -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;border-top:1px solid rgba(255,255,255,0.06);">
                <tr>
                  <td align="center" style="padding-top:20px;color:#71717A;font-size:12px;line-height:1.7;">
                    Designed &amp; Developed by<br />
                    <strong style="color:#FFFFFF;font-size:13px;">Tushar Kanti Dey</strong><br />
                    Full Stack Developer &amp; DevOps Engineer<br />
                    <a href="${site}" style="color:#A1A1AA;text-decoration:none;">${siteLabel}</a><br />
                    &copy; 2026 All Rights Reserved
                  </td>
                </tr>
              </table>

            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function contactNotificationTemplate(
  name: string,
  email: string,
  subject: string,
  message: string,
  timestamp: string,
): string {
  return generateContactNotificationEmail({
    name,
    email,
    inquiryType: subject,
    message,
    requestId: timestamp,
    submittedAt: formatDate(new Date()),
  });
}
