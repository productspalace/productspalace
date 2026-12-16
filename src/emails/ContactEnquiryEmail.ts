const LOGO_URL = 'https://www.productspalace.com/assets/brand/logo-lockup.png'
const WEBSITE_URL = 'https://www.productspalace.com'

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)

const formatMessageHtml = (message: string) => escapeHtml(message).replace(/\n/g, '<br>')

const cleanTelHref = (phone: string) => {
  const cleaned = phone.replace(/[^\d+]/g, '')
  return cleaned ? `tel:${cleaned}` : undefined
}

export type ContactEnquiryEmailInput = {
  fullName: string
  email: string
  phone?: string
  subject: string
  message: string
  submittedAt: string
  referenceId: string
  projectName?: string
  residence?: string
  page?: string
}

function detailRow(label: string, valueHtml: string, isLast = false) {
  const border = isLast ? 'none' : '1px solid #e4dfd6'
  return `<tr>
    <td width="38%" valign="top" style="padding:12px 14px;border-bottom:${border};background-color:#f8f6f2;color:#8a6820;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;line-height:1.5;letter-spacing:1.2px;text-transform:uppercase;">${escapeHtml(label)}</td>
    <td width="62%" valign="top" style="padding:12px 16px;border-bottom:${border};background-color:#ffffff;color:#1c1a17;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;word-break:break-word;">${valueHtml}</td>
  </tr>`
}

export function renderContactEnquiryEmail(input: ContactEnquiryEmailInput) {
  const name = escapeHtml(input.fullName)
  const email = escapeHtml(input.email)
  const subject = escapeHtml(input.subject)
  const submittedAt = escapeHtml(input.submittedAt)
  const referenceId = escapeHtml(input.referenceId)
  const messageHtml = formatMessageHtml(input.message)

  const replySubject = `Re: ${input.subject} (${input.referenceId})`
  const replyHref = `mailto:${encodeURIComponent(input.email)}?subject=${encodeURIComponent(replySubject)}`

  const rows: Array<{ label: string; html: string; text: string }> = [
    { label: 'Full Name', html: `<strong>${name}</strong>`, text: input.fullName },
    {
      label: 'Email Address',
      html: `<a href="mailto:${encodeURIComponent(input.email)}" style="color:#1c1a17;text-decoration:underline;">${email}</a>`,
      text: input.email,
    },
  ]

  if (input.phone) {
    const phoneEscaped = escapeHtml(input.phone)
    const telHref = cleanTelHref(input.phone)
    rows.push({
      label: 'Phone Number',
      html: telHref
        ? `<a href="${telHref}" style="color:#1c1a17;text-decoration:underline;">${phoneEscaped}</a>`
        : phoneEscaped,
      text: input.phone,
    })
  }

  rows.push({ label: 'Nature of Enquiry', html: subject, text: input.subject })

  if (input.projectName) {
    const contextValue = input.residence ? `${input.projectName} — ${input.residence}` : input.projectName
    rows.push({ label: 'Project Context', html: escapeHtml(contextValue), text: contextValue })
  }

  rows.push(
    { label: 'Submitted', html: submittedAt, text: input.submittedAt },
    {
      label: 'Reference ID',
      html: `<span style="font-family:'Courier New',Courier,monospace;font-size:13px;letter-spacing:0.5px;">${referenceId}</span>`,
      text: input.referenceId,
    },
  )

  const detailRowsHtml = rows.map((row, index) => detailRow(row.label, row.html, index === rows.length - 1)).join('')

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>New Website Enquiry | Products Palace</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f8f6f2;color:#1c1a17;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f8f6f2;">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#ffffff;border:1px solid #e4dfd6;">
            <tr>
              <td height="3" bgcolor="#d4a23a" style="background-color:#d4a23a;font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td align="center" style="padding:30px 28px 24px;border-bottom:1px solid #e4dfd6;">
                <img src="${LOGO_URL}" width="220" alt="Products Palace" style="display:block;width:220px;max-width:100%;height:auto;border:0;color:#1c1a17;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;">
              </td>
            </tr>
            <tr>
              <td style="padding:36px 28px 34px;">
                <p style="margin:0 0 12px;color:#8a6820;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;line-height:1.5;letter-spacing:2px;text-align:center;text-transform:uppercase;">Website Enquiry</p>
                <h1 style="margin:0 0 14px;color:#1c1a17;font-family:Georgia,'Times New Roman',serif;font-size:32px;font-weight:normal;line-height:1.2;text-align:center;">New Website Enquiry</h1>
                <p style="margin:0 0 28px;color:#6f6a63;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.7;text-align:center;">You have received a new enquiry through the Products Palace website.</p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #e4dfd6;border-collapse:collapse;margin:0 0 26px;">
                  ${detailRowsHtml}
                </table>

                <p style="margin:0 0 10px;color:#8a6820;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;line-height:1.5;letter-spacing:1.8px;text-transform:uppercase;">Message</p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 30px;background-color:#f8f6f2;border:1px solid #e4dfd6;border-left:3px solid #d4a23a;">
                  <tr>
                    <td style="padding:18px 20px;color:#1c1a17;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.75;word-break:break-word;">${messageHtml}</td>
                  </tr>
                </table>

                <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:0 auto 18px;">
                  <tr>
                    <td align="center" bgcolor="#1c1a17" style="background-color:#1c1a17;">
                      <a href="${replyHref}" style="display:inline-block;padding:15px 24px;border:1px solid #d4a23a;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;line-height:1.4;letter-spacing:1.4px;text-align:center;text-decoration:none;text-transform:uppercase;">Reply to Enquiry</a>
                    </td>
                  </tr>
                </table>

                <p style="margin:0;color:#6f6a63;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.65;text-align:center;">You can also reply directly to this email. Reply-To is set to <a href="mailto:${encodeURIComponent(input.email)}" style="color:#1c1a17;text-decoration:underline;">${email}</a>.</p>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:22px 28px 26px;border-top:1px solid #e4dfd6;background-color:#f8f6f2;">
                <p style="margin:0 0 6px;color:#1c1a17;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">Products Palace</p>
                <p style="margin:0 0 10px;color:#6f6a63;font-family:Georgia,'Times New Roman',serif;font-size:14px;font-style:italic;line-height:1.6;">Luxury, for a purpose.</p>
                <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;">
                  <a href="${WEBSITE_URL}" target="_blank" style="color:#8a6820;text-decoration:underline;">${WEBSITE_URL}</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`

  const detailLines = rows.map((row) => `${row.label}: ${row.text}`).join('\n')
  const pageLine = input.page ? `\nSource Page: ${input.page}` : ''

  const text = [
    'PRODUCTS PALACE',
    'Luxury, for a purpose.',
    '',
    'NEW WEBSITE ENQUIRY',
    'You have received a new enquiry through the Products Palace website.',
    '',
    detailLines + pageLine,
    '',
    'MESSAGE',
    '----------------------------------------',
    input.message,
    '----------------------------------------',
    '',
    `Reply directly to this email to respond to ${input.fullName} (${input.email}).`,
    '',
    `Products Palace — ${WEBSITE_URL}`,
  ].join('\n')

  return { html, text }
}
