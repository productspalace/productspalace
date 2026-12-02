# Enquiry dialog and logo refinement

December 2026. This change has four parts:

- Smaller logos in the header, mobile bar, footer and loader.
- One wording for the main call to action: **Get in Touch**, which replaces every "Register Interest".
- "Projects" in navigation and labels, which replaces "Developments".
- One global Get in Touch dialog. It has a real submission path, but no backend exists yet.

Screenshots are in [`enquiry-and-logo-refinement/`](enquiry-and-logo-refinement/), indexed at the end of this file.

---

## 1. Reference audit: Palton Morgan Holdings

We measured paltonmorgan.com with Playwright on 2 Dec 2026, at desktop (1440) and mobile (390). It was used only for proportion and interaction. We took no branding, colours, assets or code from it. Its captures are kept out of this repository.

| Item | Measured |
| --- | --- |
| Header logo, desktop | 179 × 54 px box, visible artwork ≈ 172 × 26 px, in a 74 px transparent header (64 px when sticky) |
| Header logo, mobile | 139 × 42 px box, visible ≈ 134 × 20 px, in a 90 px header. Mobile menu logo: 149 × 45 px |
| Footer logo | 212 × 64 px box |
| Loader | No centred logo today: a white curtain with a thin gold line, then the logo settles into the header |
| Navigation | "Projects" (submenu "All Projects") |
| Get in Touch button | 187 × 40 px, 6 px radius, 16 px / 600, uppercase |
| Pop-up card | White, about 760 × 584 px, centred, 10 px radius, soft shadow, no dimming overlay |
| Pop-up motion | About 150 ms opacity fade in and out |
| Pop-up content | Close × top right. Centred serif "Get In Touch". Two-column filled inputs (50 px high) with placeholder-only labels: First Name, Last Name, Email Address, Phone Number. "Your Message" textarea (required). reCAPTCHA. Full-width dark Submit |
| Pop-up behaviour | Page scroll is **not** locked. Initial focus is on the close button. Tab stays inside. Escape closes. Focus returns to the trigger |
| Pop-up, mobile | Single column, 345 px wide. The header button is hidden on mobile and absent from the menu, and the open menu stays behind the pop-up |

**What we kept:** the centred card, its width, the two-column form, the close button at top right, the full-width dark submit, and the focus behaviour.

**What we did differently, deliberately:**

- **Visible labels instead of placeholder-only labels.** Placeholder-only labels are an accessibility problem.
- **A dimmed page with scroll locked.** This focuses the visitor and stops the page moving underneath.
- **A considered GSAP entrance instead of a bare fade.**
- **The message is optional.** It is not required.
- **The menu closes before the dialog opens.**
- **No captcha.** That belongs on the server (see §4).

## 2. Logo sizes

All placements now go through named sizes in `src/components/ui/Logo.tsx` (`header`, `compact`, `footer`). The artwork is trimmed to its visible edges, so the sizes below are what people see.

- **Lock-up:** 495 × 115.
- **Mark:** 433 × 350.

The loader logo is sized in `src/partials/head.html`. The favicon and the artwork itself are unchanged, and so are the header heights (104 px transparent, 90 px mobile, 64 px condensed).

| Placement | Before | After |
| --- | --- | --- |
| Desktop header, transparent (mark) | 69 × 56 | 50 × 40 |
| Desktop header, condensed (lock-up) | 189 × 44 | 136 × 32 |
| Fixed bar and menu, < 768 px (lock-up) | 189 × 44 | 110 × 26 |
| Fixed bar, 768–1199 px (lock-up) | 207 × 48 | 124 × 29 |
| Footer (mark) | 69 × 56 | 59 × 48 |
| Loader, ≥ 768 px (lock-up) | 260 × 60 | 160 × 37 |
| Loader, 390 px | 242 × 56 | 128 × 30 |
| Loader, 360 px | 223 × 52 | 128 × 30 |

These sit close to the reference: about 136–172 px wide on desktop and 110–134 px on mobile. The 110 px mobile lock-up stays crisp at 3× pixel density. The loader's line and tagline were rebalanced to the smaller logo, and its sequence is unchanged. None of the six test widths overflows horizontally.

## 3. The Get in Touch dialog

### Where it opens from

Every enquiry button uses `GetInTouchButton`, which opens the single dialog mounted by `EnquiryProvider` (`src/App.tsx`):

- Header (desktop) and mobile menu. The menu closes first.
- Home: hero, "For the people", and the featured project bar.
- About: closing section.
- Projects: closing section.
- Serenova: hero, each residence card (that residence type is preselected) and closing section.
- Footer: "Let's talk about home".

On a project page the project is preselected; elsewhere the visitor chooses Serenova or "General enquiry". Navigation calls to action (Explore Serenova, Explore all projects and so on) are unchanged.

### Content

The copy lives in `src/content/enquiry.ts`:

- **Kicker:** "Your next chapter".
- **Title:** "Get in Touch".
- **Intro:** "Tell us a little about the life you're building. We'd love to help you discover a place for it."
- **Submit:** "Send Enquiry".

| Field | Rules |
| --- | --- |
| First name, Last name | Required |
| Email | Required, format checked |
| Phone | Required. 7–15 digits; `+`, spaces, brackets, dots and hyphens are allowed. Hint about the country code |
| Project | Required. Published projects plus "General enquiry" |
| Residence type | Shown only for a project with confirmed residences (Serenova: two-, three- and four-bedroom maisonette, or "Not sure yet"). Optional |
| Message | Optional |
| `website` | Hidden honeypot field, sent as is |

A privacy line reads: "We'll only use your details to respond to your enquiry." No privacy policy exists yet, so nothing links to one (see §6).

### Behaviour

- **Validation.** A field is checked when it loses focus (once it has text) and again on submit. The first invalid field receives focus, and errors are linked with `aria-describedby` and announced.
- **Sending.** The button reads "Sending…", is `aria-disabled` and ignores repeat presses. Only one request is sent.
- **Success.** The thank-you view appears **only after the endpoint returns a 2xx status**, and the form starts fresh next time.
- **Failure.** The message differs for "not configured", network and server errors. It gets focus and keeps everything the visitor typed.
- **Closing.** The close button, Escape, or a click that starts and ends outside the card. An accidental close keeps the typed values.
- **Accessibility.** The dialog is a native modal `<dialog>`, so the page behind is inert and Tab stays inside.
  - Initial focus goes to the first field on mouse and keyboard devices. On touch screens it goes to the close button, so the on-screen keyboard doesn't cover the form.
  - Focus returns to the trigger, or to the menu button when the dialog was opened from the menu.
- **Scrolling.** Page scroll is locked, with Lenis stopped. The lock counts nested callers, so the menu and the dialog can't unlock each other. A long form scrolls inside the dialog, and the close button stays pinned in reach.
- **Loader.** The dialog won't open while the loader is still on screen.

### Motion

- **Opening.** The veil fades in over 0.5 s, the card rises 32 px and fades in over 0.8 s (`power3.out`), and its rows settle with a 0.04 s stagger.
- **Closing.** The card sinks and fades in 0.32 s and the veil follows.
- **Reduced motion.** A plain 0.2 s fade either way.

## 4. Backend contract

**Status: no backend exists.** The site has no submission endpoint, inbox, CRM or form service, and we did not invent one. Until `VITE_ENQUIRY_ENDPOINT` is set at build time, the dialog tells visitors their message was **not** sent and asks them to try again later. It never shows a false success.

To connect one:

1. Provide an HTTPS endpoint that accepts `POST` with `Content-Type: application/json`. It can be your own function, a form service, or a CRM webhook.
2. Build with `VITE_ENQUIRY_ENDPOINT=https://…`. This is a public URL, not a secret. API keys, mail credentials, rate limiting and captcha checks all stay on that server.
3. Return any **2xx** status for an accepted enquiry. Every other status is shown as a server error, and no response within 15 s counts as a network error.
4. If the endpoint is on another origin, allow this site in CORS: `POST` and the `Content-Type` header.
5. Silently accept, then discard, any enquiry whose `website` field is not empty. That field is the honeypot.

Request body (`EnquiryPayload` in `src/lib/enquiry.ts`):

```json
{
  "firstName": "Ada",
  "lastName": "Obi",
  "email": "ada@example.com",
  "phone": "+234 803 000 0000",
  "project": "serenova",
  "projectName": "Serenova",
  "residence": "Four-bedroom maisonette",
  "message": null,
  "page": "/projects/serenova/",
  "submittedAt": "2026-12-02T10:15:00.000Z",
  "website": ""
}
```

- `project` is a project slug or `"general"`.
- `residence` is a residence name, `"Not sure yet"`, or `null`.
- `message` is `null` when left empty.

## 5. Terminology and page changes

- **Navigation, labels, metadata and aria text** say **Projects**: "Our projects", "Other Projects", "Project status", "Project Summary", "All projects", "Featured project". The page title is "Our Projects | Products Palace". Editorial prose that uses "development" in its everyday sense was left alone.
- **Homepage.** The section is "Our projects", with "Explore Serenova" and "Explore all projects".
- **Footer.** The old email field, which showed a success message without sending anything, was replaced by a "Let's talk about home" panel that opens the dialog.
- **Brand voice.** `docs/brand-voice.md` §12 now names Get in Touch as the primary action and records the Projects terminology rule.

## 6. Verification and remaining limitations

**Checks.** A Playwright script ran against the dev server, with a local test endpoint for the success and failure paths. All 42 checks passed. They cover:

- The loader guard; opening from the header, the menu, the project hero and a residence card.
- Scroll lock, including wheel and touch input on the page behind.
- Initial focus, Tab containment, Escape, a backdrop click and the close button, and focus restore.
- Required, email and phone errors.
- The not-configured, server-error and success paths; the sending state; a single request on double submit.
- The payload context and a fresh form after success.
- The mobile menu hand-off, touch scrolling inside the dialog, and reduced motion.

The dialog was also measured at 1920, 1440, 1024, 768, 390 and 360 px. It fits or scrolls inside itself, with no horizontal overflow.

**Remaining limitations:**

- **No backend** (§4). Enquiries can't be sent until an endpoint is connected.
- **No privacy policy.** The privacy line in `src/content/enquiry.ts` should link to one once it exists, and its wording should be confirmed.
- **Footer details unconfirmed.** The footer WhatsApp link still points to `#contact`, and the contact email and phone number are not confirmed.
- **No reversed lock-up.** None exists for dark surfaces, so the transparent header and the footer show the mark alone (`brandAssets.logoReversed`).
- **Touch quirk.** On touch screens, the first tap after a fast fling inside the dialog only stops the scroll. This is standard browser behaviour, not a fault in the dialog.
- **Test-only endpoint.** The `/__enquiry-test` endpoint used in testing was a temporary local harness. It is not part of the site.

## Screenshot index

| File | Shows |
| --- | --- |
| 01–04 | Loader at 1440 and 390, before and after |
| 05–08 | Desktop header, transparent and condensed, before and after |
| 09–10 | Home at 390, before and after |
| 11 | Mobile menu with Get in Touch |
| 12 | Footer with the "Let's talk about home" panel |
| 13 | Home "Our projects" section |
| 14–16 | Dialog at 1440, 390 and 360 (Serenova preselected) |
| 17–18 | Projects page and Serenova page |
| 19 | Validation errors |
| 20 | Success, shown only after a 2xx response from the test endpoint |
| 21 | Not configured: the honest failure message |
| 22 | Residence card opening the dialog with that type preselected |
