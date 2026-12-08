const LOGO_URL = 'https://www.productspalace.com/assets/brand/logo-lockup.png'

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)

export function renderSerenovaBrochureEmail({ fullName, brochureUrl }: { fullName: string; brochureUrl: string }) {
  const name = escapeHtml(fullName)
  const url = escapeHtml(brochureUrl)
  const html = `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>Your Serenova Brochure | Products Palace</title></head>
  <body style="margin:0;padding:0;background-color:#f8f6f2;color:#1c1a17;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f8f6f2;">
      <tr><td align="center" style="padding:32px 16px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#ffffff;">
          <tr><td align="center" style="padding:32px 28px 26px;border-bottom:1px solid #e4dfd6;">
            <img src="${LOGO_URL}" width="220" alt="Products Palace" style="display:block;width:220px;max-width:100%;height:auto;border:0;color:#1c1a17;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;">
          </td></tr>
          <tr><td style="padding:38px 28px 36px;">
            <p style="margin:0 0 14px;color:#8a6820;font-size:11px;font-weight:bold;line-height:1.5;letter-spacing:2px;text-align:center;text-transform:uppercase;">Explore Serenova</p>
            <h1 style="margin:0 0 28px;color:#1c1a17;font-family:Georgia,'Times New Roman',serif;font-size:34px;font-weight:normal;line-height:1.2;text-align:center;">A closer look at Serenova.</h1>
            <p style="margin:0 0 18px;font-size:16px;line-height:1.75;">Hello ${name},</p>
            <p style="margin:0 0 16px;font-size:16px;line-height:1.75;">Thank you for your interest in Serenova.</p>
            <p style="margin:0 0 16px;font-size:16px;line-height:1.75;">We're pleased to share the Serenova brochure with you.</p>
            <p style="margin:0 0 16px;font-size:16px;line-height:1.75;">Inside, you'll find more about the thoughtfully designed residences, considered amenities and the lifestyle envisioned for this residential community.</p>
            <p style="margin:0 0 28px;font-size:16px;line-height:1.75;">We hope it gives you a clearer picture of what makes Serenova a place to call home.</p>
            <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:0 auto 30px;">
              <tr><td align="center" bgcolor="#1c1a17" style="background-color:#1c1a17;">
                <a href="${url}" target="_blank" style="display:inline-block;padding:15px 18px;border:1px solid #d4a23a;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;line-height:1.4;letter-spacing:1px;text-align:center;text-decoration:none;text-transform:uppercase;">Download Serenova Brochure</a>
              </td></tr>
            </table>
            <p style="margin:0;font-size:15px;line-height:1.75;">If you have any questions or would like to learn more about Serenova, our team would be pleased to hear from you.</p>
            <p style="margin:26px 0 0;font-size:15px;line-height:1.7;">Warm regards,<br><strong>Products Palace</strong></p>
          </td></tr>
          <tr><td align="center" style="padding:22px 28px 26px;border-top:1px solid #e4dfd6;background-color:#f8f6f2;">
            <p style="margin:0 0 8px;color:#1c1a17;font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">Products Palace</p>
            <p style="margin:0;color:#6f6a63;font-family:Georgia,'Times New Roman',serif;font-size:14px;font-style:italic;line-height:1.6;">Luxury, for a purpose.</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`

  const text = `PRODUCTS PALACE\nLuxury, for a purpose.\n\nA closer look at Serenova.\n\nHello ${fullName},\n\nThank you for your interest in Serenova.\n\nWe're pleased to share the Serenova brochure with you.\n\nInside, you'll find more about the thoughtfully designed residences, considered amenities and the lifestyle envisioned for this residential community.\n\nWe hope it gives you a clearer picture of what makes Serenova a place to call home.\n\nDownload Serenova Brochure: ${brochureUrl}\n\nIf you have any questions or would like to learn more about Serenova, our team would be pleased to hear from you.\n\nWarm regards,\nProducts Palace\n\nLuxury, for a purpose.`

  return { html, text }
}
