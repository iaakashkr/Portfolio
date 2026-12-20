# Portfolio: Akash Kumar, AI Engineer

Personal site for freelance clients and employers: production case studies, open-source projects, services and contact.

**Live:** https://portfolio-bsh.pages.dev/ (Cloudflare Pages, deploys automatically on every push to `main`)

Lighthouse (mobile, simulated slow 4G): performance 87–93, accessibility 100, best practices 100, SEO 100. Desktop performance 100. Total page weight about 94 KB.

## Approach

Text-first, like most working engineers' sites, with a few deliberate details:

- **Ask → SQL demo** at the top: a question types itself, SQL appears line by line, gets validated, and returns rows. It mirrors the text-to-SQL work I did for Citigroup and CAGL (illustrative schema and numbers, not client data). Pauses on hover.
- **Sticky side column** with a section indicator that grows as you scroll.
- **Your time vs. mine:** shows my time in Bengaluru and the visitor's own local time (read from their browser, no permission needed), with a small 24-hour line and "I'm 4h 30m ahead of you". Works for every time zone, including half-hour offsets and daylight saving.
- **Email menu:** clicking Email offers Copy / Gmail / Mail app, so it works even when no mail app is set up.
- Small motion only: staggered load, section fade-in, underline and arrow on hover.
- No gradients, glows, cards, stat counters or emoji.

## Sections

| Section | Content |
|---|---|
| **Intro** | Who I am, what I work on, freelance note, links |
| **Work** | Lilt (Zero Touch), Leobrix (Citigroup Savant, Agent Assist, CAGL), INPAC Times |
| **Projects** | Medical RAG chatbot (live demo), CRS GenAI, attested inference receipts, TEE attestation 101, sentiment benchmark, article text analysis |
| **Tools I use** | Models, LLM work, data, services, infra |
| **Education** | BCA and certificates |

## Technical details

- **No build step.** One HTML file, one CSS file, one small script (no libraries).
- Newsreader (serif) + IBM Plex Sans/Mono; warm paper palette with light and dark themes via `prefers-color-scheme`.
- Respects `prefers-reduced-motion` (the demo shows a static example).
- Responsive down to small phones.

## Running it locally

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Structure

```
├── index.html        # Page content
├── styles.css        # Typography, layout, motion
├── script.js         # Clocks, email menu, section indicator, fade-in, ask → SQL demo
├── assets/
│   └── akash.jpg     # Profile photo
├── v3_backup/        # Previous Three.js version
└── v2_backup/        # Older version
```

The previous 3D version (Three.js + `LittlestTokyo.glb`) is kept in `v3_backup/` and in git history.

---

*Built by [Akash Kumar](https://github.com/iaakashkr), AI Engineer, Bengaluru*
