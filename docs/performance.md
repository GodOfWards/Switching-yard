# Performance and code health

How the game is kept fast and sound as it grows, taken from Ashfall's.

## What is measured

The game has a benchmark page: open `index.html?bench`. It plays fixed
scenarios on a yard of its own, never the player's save, and shows the
timings and any problems over the game. It plays the first yard in the
game, Junín; `index.html?bench=rufino` plays another by its id (#155).
An id that names no yard plays Junín and lists a problem saying so (#400).
These are the scenarios:

- the start: from the page read, through the script, to the end of the
  first frame drawn at the screen's size (#395);
- a fresh yard standing, and with the loco under power: `step()` and
  `render()`. `render()` is timed at the start view, and again at every
  other zoom and on the Map's first step, the yard, each following the
  loco: zoomed out and on the Map a frame draws more than the start view
  does (#395);
- a fresh yard aged 30 game days by skipping from event to event, which
  is about when every car's history is full. The aged yard is the one
  that costs most, so autosave and a full save are timed on it;
- a fresh yard with a through train running, in a yard that has them:
  `step()` (#395).

The page's clock ticks in 0.1 ms, so no timing is of one call: each run
makes several (twenty of `render()`, sixty steps), and is their mean.

While aging, it checks after every skip that the saved cars match the yard,
which catches a change to the cars that doesn't call `carsChanged()` and so
never gets saved. Every few skips it also checks that the state passes
`stateProblems()`.

At every start, the game checks that WORLD DATA names nothing that doesn't
exist (`worldProblems()`) and puts any problem in the console and a notice.
The benchmark page runs the same check on the yard it plays.

## The Performance check

On every pull request that changes `index.html`, the Performance job
(`.github/workflows/performance.yml`) runs the benchmark page three times
each on the base and the head, at a phone's size, on the first yard. Then
it loads the head's page once for each other yard, so every yard's checks
run; those timings are shown, and held to the budgets, but not compared
with the base.

The benchmark times script alone, and a frame costs more than its script:
the browser recalculates style, lays the page out and draws the canvas.
So after each page's benchmark, the job has the page play a fresh yard on
its real loop for three seconds at each of three views (the start view,
the widest zoom and the Map's first step), and reads Chromium's own
counters over them: a frame's main-thread time, the script, style and
layout time in it, and the style recalculations and layouts a frame
(#395). The main-thread time is compared with the base like any timing;
all of them are held to budgets. The headless browser draws the canvas in
software on the main thread, so the figure has the drawing in it, and is
a guide to what is dear, not a phone's own figure.

A timing the base's page doesn't have is shown and held to its budget,
and compared from the first pull request whose base has it.

The job fails when:

- a timing is slower than the base by more than the tolerance (the
  `perf-accepted` label turns this into a warning, for a slowdown that is
  worth what it buys). A page load's timings wander by up to a quarter on
  their own, so a timing that looks slower after the first three loads
  gets six more loads a side, and the verdict is taken on all of them
  (#128). A re-run of a failed job is no longer the way to tell noise from
  a slowdown;
- the checks find any problem in any yard, or a page logs an error or
  gives no result. A page that throws before its result is given ten
  seconds and then reported, so a yard whose data stops it starting
  fails in seconds, not at the five-minute timeout.

A timing over its budget only warns. The budgets and tolerances are
judgment calls, retunable, and live only in `.github/scripts/perf_check.py`.

## Principles

1. **Nothing runs per frame that can run per event.** Traffic, jobs and
   histories change at events (an arrival, a shift change, a skip), never
   per step. Only movement steps.
2. **Write only what changed.** The save keeps the cars apart from the rest
   and writes them only when they changed, so a long-played yard autosaves
   as cheaply as a fresh one (#90).
3. **Costs are measured, not assumed.** A pull request that adds per-step,
   per-frame or per-save work, or work at the start, reads the Performance
   job's summary before it is ready.

## Code health

Structure, stale comments and performance problems that aren't something
the player sees go wrong are filed as `code-health` issues ([issues.md](issues.md)).
A cleanup that claims no behaviour change proves it with
`git diff origin/main...HEAD -- index.html` and an unchanged benchmark.
