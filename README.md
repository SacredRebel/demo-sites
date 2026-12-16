# Demo Sites — Venice & Santa Monica

Concept demo pages built for local businesses ahead of in-person walk-ins.
Static HTML/CSS/JS, no build step. One Vercel project serves every folder.

| Business | Path | Demo intake |
|---|---|---|
| The Place To Be (French bakery, Main St SM) | `/place-to-be/` | Preorder & catering |
| Bombshell Salon (Main St SM) | `/bombshell-salon/` | New-client hair-history / photo |
| G&V Tailoring (Pier Ave SM) | `/gv-tailoring/` | Garment photo + deadline quote |
| Merrihew's Sunset Gardens (Ocean Park SM) | `/merrihews/` | Plant-hold / delivery |
| Boulevard Coffee (Abbot Kinney) | `/boulevard-coffee/` | Order-ahead / catering |
| William Leaf Automotive (Abbot Kinney) | `/william-leaf/` | Callback / problem |
| Groomickey (Lincoln, Venice) | `/groomickey/` | Booking request |

Root `/` is the route index (Santa Monica walking loop + Venice drive-bys).

Forms are client-side demos: they validate and show a request summary,
but nothing is sent to the businesses. Facts come from public listings —
confirm hours/services/prices with each owner before going live.

Design approach follows the Tools & Skills website-polish workflow:
per-business design direction first, anti-template pass, one icon system
(inline Lucide-style SVG), purposeful 150–300ms transform/opacity motion
with `prefers-reduced-motion` respected, mobile-first with sticky CTAs,
contrast/focus/labels checked, screenshot QA at phone width.
