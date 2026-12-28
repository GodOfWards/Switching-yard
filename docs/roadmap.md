# Roadmap

Drafted 2026-12-28 from the repo, its open issues and pull requests, and
the 2026-12-22 roadmap in the project files (`design/roadmap.md`), which
this replaces. The order is a proposal for Tom; design calls stay his.
Sizes: S small, M medium, L large. "Needs" lists what lands first. Each
line is an issue; a row marked "issue to file" gets one before it starts.

## Where things stand

- **The 2026-12-22 roadmap is done**, but for Tom's phone playtest (#19).
  Rufino is fully playable (#144: free switching, jobs, industries, the
  Minetti mill, running lines and through trains). Also in: close
  switches (#23), turntable (#21), route highlight (#29), slack feedback
  (#37), pinch to rotate (#96), rolling stock drawn in FA paint (#169),
  Junín's fuel and materials (#59), the trail-through flag (#14),
  `06-operations.js` split (#211), sound (#228, #234), and the research
  behind Rufino's industries (#189), spring switches (#183), the next ring
  of lines (PR #205, for #52) and the network-scale scope (#179). #52
  stays open: its "then wider" is network stage 1 (#245), whose pull
  request closes it.
- **Health**: `build.py --check` passes on `main` (v0.32.2).
- **In flight elsewhere, not in this plan's steps**: the engine's timbre
  (#236, #240, PR 241), pulling power following engine rpm (#239, Tom's
  call of 2026-12-28) and the reference for Tom's GT22CW recordings
  (#242, docs only), all with the sound thread.
- **#144 is still open** although everything
  in its order of work has shipped (the pull requests didn't say
  `Closes #144`). Closing it by hand is Tom's.
- **#35, the operations umbrella**, stays open until #60 ships; its
  other open sub-issues are parked (#45, #46).

## Next, in order

| # | Task | Kind | Issues | Size | Needs |
|---|---|---|---|---|---|
| 1 | **Simulation bugs**: wheel slip stuck after Emergency; "Hit the buffers" every step while shoving against a buffer | bug | #181, #206 | S | #239 merged (same file, `05-simulation.js`) |
| 2 | **Screen-crowding bugs**: switch name at the edge, loco arrow over a disc, "Paused" over a label, chips over names, badges overlapping at Rufino's ladder, road train chip cut off, dev overlay on the smallest phones. One thread, in two or three pull requests, since they share `09-rendering.js` and `10-input-loop.js` | bug | #232, #231, #175, #173, #168, #167, #223 | M | — |
| 3 | **A finished set-out's sheet keeps its old waybills**; same file as 2 (`jobSheetHtml()` in `10-input-loop.js`), so the same thread | bug | #192 | S | 2 (same file) |
| 4 | **Docs and code tidy**: record the research-method and other-yard Map calls in `decisions.md` (one pull request, same file); document `spring: true` | process, code-health | #193, #165, #196 | S each | — |
| 5 | **Disposition: bad-order labels and shop work** (designed: blue and red labels, shop work billed to Alianza or Palmira) | mechanic | #60 | L | 1 |
| 6 | **Derailment, step 2**: a trailed-through switch is damaged and the next move over it derails; rerail and repair. Waits for Tom's go (below) | mechanic | #14 | M–L | 5 (shares the label and hit code) |
| 7 | **Network stage 1: every FA-era line as data** (research, no game change), continuing #52; its first pull request is the rail-walk T-junction fix, as both change `tools/rail_network.py` | research, code-health | #245, #202 | M (dating L, can trail) | — |
| 8 | **Network stage 3: compact track and a spatial index** (no game change seen) | code-health | #246 | M | 2, 6 (it also touches `04-utilities.js` and `05-simulation.js`, as 1, 5 and 6 do) |
| 9 | **Third yard: research** the one Tom picks (#243), worked back from OSM and old aerials per his 2026-12-26 method | research | #243 | M–L | Tom's pick |
| 10 | **Third yard: design**, an issue like #144 | design (Tom) | issue to file | M | 9 |
| 11 | **Network stage 2: the Map's fourth step, Argentina** | ui | issue to file (#179 stage 2) | M | 7 |

Steps 7 and 9 are research and block nothing, so they can run beside
1 to 6. Step 8 touches rendering, input, utilities and simulation, so it
goes after the screen bugs (2) and after 1, 5 and 6, which change
`04-utilities.js` and `05-simulation.js`. If Tom picks Palmira, step 9 leans on step 7's dating of the
lines round it.

## Later

| # | Task | Kind | Issues | Size | Needs |
|---|---|---|---|---|---|
| 12 | **Third yard: build**, in Rufino's order: free switching, jobs and industries, running lines | content, mechanic | issues to file, from 10 | L ×3 | 10 |
| 13 | **Long runs between yards: design** | design (Tom) | #187 | M | before 15 |
| 14 | **Network stage 4: Junín–Rufino as track** (SM-C generated, passing loops; line speeds researched) | content, tool | issue to file (#179 stage 4) | L | 8 |
| 15 | **Network stages 5 and 6: the bubble, then driving between yards** | mechanic | issues to file (#179 stages 5, 6) | L each | 14, 13 |
| 16 | **A horn with RITO's signals**, if Tom wants it now (#233 call 3) | mechanic | issue to file, from #233 | S–M | Tom |
| 17 | **Research loose ends**: when broad-gauge steam left the yards; SM-8's closing date | research | #201, #208 | S each | — |

Stages 7 and 8 of #179 (wider lines, stations from OSM) follow 15 and
are sized then.

## Tom's calls

In the order the plan reaches them; none blocks steps 1 to 5.

1. **Which yard is third** (#243). The recommendation is Palmira: the
   San Martín's wine, fuel oil and limestone started in the Mendoza area
   (Confirmed), and Palmira as the yard that made those trains up is
   Unconfirmed (`docs/reference/next-yard.md`). It would add the one
   thing Junín and Rufino lack (making up loaded trains at their origin,
   with wineries to work), and the game's Mendoza block and wine tanks
   already point there. Its risks: it is 724 km from Junín, and its
   FA-era routes need dating first (SM-26 and SM-27 are abandoned in OSM,
   SM-D disused past Villa Mercedes), so its research leans on network
   stage 1 (step 7). That is why Laboulaye, the next junction west of
   Rufino, is the cheaper pick. The Buenos Aires end (La Paternal's wine
   depots) is the richest but the least known.
2. **Derailment's go-ahead** (#14): the physics check in
   `docs/reference/fa-switches.md` found trail-through detection sound,
   which was the condition for turning on damage and derailment.
3. **Sound's open calls** (#233): on by default, where the button goes,
   a horn now or later.
4. **Long runs** (#187), before network stage 6.
5. **The phone playtest** (#19), whenever Tom plays; its notes are tuned
   CONFIG values and go ahead of everything else when they come.

## Parked

- **#46 other crews on the map**: deferred; nothing asks for it yet.
- **#112, #45's open items**, and the *Manual de Formación y Afectación
  de los Trenes* (#60): need archive copies, not online.
- **The yardmaster's role** (#60): waits until something needs it (Tom,
  2026-12-27).

## Dependencies

```
#239 ── 1 ── 5 ── 6
2 ── 3
2, 6 ── 8 ── 14 ── 15
#202 ── 7 ─┬─ 11
           └╌ 9 (if Palmira)
Tom's pick ── 9 ── 10 ── 12
13 ────────────────────── 15
```
