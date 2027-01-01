#!/usr/bin/env python3
"""The Performance check, ported from Ashfall's (docs/performance.md). Run
from the repository root by .github/workflows/performance.yml, which runs it
only when index.html changed. Exits 1 on a failure.

It opens the game's benchmark page (index.html?bench, CHECKS in the game) in
headless Chromium at a phone's size, PAGE_LOADS times for the pull request's
head and as many for its base, interleaved and swapping which goes first,
so a runner that slows part-way through slows both sides. Each load plays the benchmark's fixed scenarios
and leaves its result on window.switchingBenchResults. Then the page's own
frame loop is timed from outside (below). Each timing's runs
are pooled across a side's loads, and the two medians compared. When any
timing looks like a regression, CONFIRM_LOADS more loads a side are played
and every timing is judged again on all of them, so one noisy load can't
fail the job but a real slowdown still does (#128):

- A regression fails the job: head slower than base by more than
  REGRESSION_TOLERANCE and by more than REGRESSION_FLOOR_MS. The
  `perf-accepted` label (PERF_ACCEPTED) turns it into a warning.
- A head median over its budget (BUDGET_MS, FRAME_BUDGET) warns, and never
  fails.
- Any problem the head's checks found fails the job: WORLD DATA naming what
  doesn't exist, a STATE with problems while the yard ages, saved cars that
  don't match the yard. So does a console error on the head's page, and a
  benchmark that fails or never finishes. The `perf-accepted` label doesn't
  turn these into warnings.

The timed page plays the first yard in YARDS. The head's page is then
loaded once more for each other yard its result names (index.html?bench=<id>,
#155), so every yard's checks run: a problem, console error or failed run
there fails the job too. Their timings are reported and held to the budgets,
but not compared, since a base page may not play that yard.

A base with no benchmark page (one without the switchingBenchResults string)
is not timed: the head is reported and checked against the budgets alone.
A timing the base's page doesn't have is reported and held to its budget,
and compared from the first pull request whose base has it (#395).

The benchmark's own timings are of script alone, and a frame costs more
than its script: the browser recalculates style, lays the page out and
draws the canvas. So after each page's benchmark the check has the page
play a fresh yard on its real loop (window.switchingBenchView) at each of
FRAME_VIEWS for FRAME_SECONDS, and reads Chromium's own counters over them
(Performance.getMetrics): a frame's main-thread time, and the script, style
and layout time in it, and the style recalculations and layouts a frame.
The main-thread time is compared with the base like any timing; all of
them are held to FRAME_BUDGET. The headless browser draws the canvas in
software on the main thread, so a frame's main-thread time has the drawing
in it, and is a guide to what is dear rather than a phone's own figure.

Chromium is launched with gc() exposed (GC_FLAGS); the page collects before
each timing, so a timing measures its own work, not garbage left before it.

The report is a Markdown table in the job's summary ($GITHUB_STEP_SUMMARY),
and on stdout.

Environment:
  BASE_SHA, HEAD_SHA  the commits compared; the head is the checkout
  PERF_ACCEPTED       "true" when the pull request carries `perf-accepted`
  PERF_CHROMIUM       optional: a Chromium to launch instead of Playwright's
                      own, for a run outside CI
"""
import os
import pathlib
import re
import statistics
import subprocess
import sys
import tempfile
import time

from playwright.sync_api import sync_playwright

GAME = "index.html"
# The string a page with a benchmark carries.
BENCH_MARKER = "switchingBenchResults"

# Every figure below is a judgment call, retunable, and this is its one home.
# The budgets are on the reference runner (ubuntu-latest), in milliseconds.
# Over one warns. The first five (step, stepMoving, render, renderAged,
# save) are what a timing should cost there, leaving room for a phone
# several times slower inside a 16.7 ms frame. The four set for #395
# (start, stepThrough, renderZoom, renderMap) follow another rule, as
# FRAME_BUDGET does: they stand a little above what the dearest yard costs
# on v0.44.0, so they pass as the game stands and warn when it gets
# dearer, and come down as #390 to #394 land. A timing with a number at
# its end (renderZoom3) takes its family's (renderZoom).
BUDGET_MS = {"start": 6000, "step": 1, "stepMoving": 1, "stepThrough": 1, "render": 4, "renderZoom": 4,
             "renderMap": 4, "renderAged": 4, "save": 4}
# A regression is a head median above the base's by both of these: the
# fraction, and the floor that keeps a fraction of a millisecond of noise on
# a fast timing from tripping it.
REGRESSION_TOLERANCE = 0.25
REGRESSION_FLOOR_MS = 0.5
# Page loads per side, and how long one may take before the job fails.
# A page load's own median of a timing wanders by up to a quarter between
# loads of the same page (full save, 2.0 to 2.5 ms: #128), so three loads
# a side clear the tolerance on noise now and then. A suspected regression
# is confirmed on CONFIRM_LOADS more loads a side before it fails.
PAGE_LOADS = 3
CONFIRM_LOADS = 6
PAGE_TIMEOUT_S = 300
# A page that throws before its result has likely died at start (a WORLD
# DATA error can do that): it is given this long to finish anyway, then
# reported, rather than waited on for PAGE_TIMEOUT_S.
PAGE_ERROR_GRACE_S = 10
# A phone held upright: the size the game is built for.
VIEWPORT = {"width": 390, "height": 844}
SCALE = 3
# Exposes gc() to the page, which the benchmark calls before each timing.
GC_FLAGS = ["--js-flags=--expose-gc"]

# The frame loop as the browser runs it (#395): the page's views it is timed
# at, how long each is left to settle and then timed, and what is read over
# it, each with Chromium's counter, what it is multiplied by (to ms a frame,
# or a count a frame) and its name in a warning. The start view, the widest zoom (the most track on
# screen) and the Map's yard step; each view adds FRAME_SETTLE_S +
# FRAME_SECONDS to every page load.
FRAME_VIEWS = ["zoom1", "zoom0", "map1"]
FRAME_SETTLE_S = 0.5
FRAME_SECONDS = 3
FRAME_COUNTERS = {
    "frameTask": ("TaskDuration", 1000, "main-thread time"),
    "frameScript": ("ScriptDuration", 1000, "script time"),
    "frameStyle": ("RecalcStyleDuration", 1000, "style time"),
    "frameLayout": ("LayoutDuration", 1000, "layout time"),
    "frameRecalcs": ("RecalcStyleCount", 1, "style recalculations"),
    "frameLayouts": ("LayoutCount", 1, "layouts"),
}
# The one of them compared with the base: the whole of a frame's
# main-thread time, which has the others in it.
FRAME_COMPARED = "frameTask"
# Their budgets on the reference runner, a frame: ms for the first four,
# a count for the last two. Set for #395 a little above v0.44.0's dearest
# yard, like the budgets above, to come down as #390 and #393 land: the
# HUD's writes are the one style recalculation and one layout a frame.
FRAME_BUDGET = {"frameTask": 16, "frameScript": 5, "frameStyle": 0.3, "frameLayout": 0.6,
                "frameRecalcs": 1.1, "frameLayouts": 1.1}

# The benchmark's timings, in report order, with what each times. A family
# of timings (renderZoom0, renderZoom2, ...) is named once, with {} for
# its number.
TIMINGS = {
    "start": "start-up, the page read to its first frame",
    "step": "step(), a fresh yard standing (per step)",
    "stepMoving": "step(), the loco under power (per step)",
    "stepThrough": "step(), a through train running (per step)",
    "render": "render(), a fresh yard, the start view",
    "renderZoom": "render(), a fresh yard, zoom {}",
    "renderMap": "render(), a fresh yard, the Map's step {}",
    "renderAged": "render(), aged 30 days",
    "save": "autosave, aged 30 days",
    "saveAll": "full save, aged 30 days",
    "skip": "a skip to the next event (mean of 30 days')",
}

errors = []


def fail(msg):
    errors.append(msg)
    print(f"::error::{msg}")


def family(key):
    """A timing's family and number: renderZoom3 is ("renderZoom", "3"),
    and a frame timing's, frameTask.zoom1, ("frameTask", "")."""
    m = re.match(r"([A-Za-z]+?)(\d*)(\.|$)", key)
    return (m.group(1), m.group(2)) if m else (key, "")


def is_frame(key):
    """Whether a timing is one of the frame loop's, named <what>.<view>."""
    return "." in key


def label(key):
    """What a timing times, for the report."""
    name, n = family(key)
    if is_frame(key):
        what = f"a frame's {FRAME_COUNTERS[name][2]}" if name in FRAME_COUNTERS else "frames a second"
        return f"{what}, {view_name(key.split('.', 1)[1])}"
    return TIMINGS[name].format(n) if name in TIMINGS else key


def view_name(view):
    """zoom1 → zoom 1, map1 → Map step 1."""
    return re.sub(r"^map(\d+)$", r"Map step \1", re.sub(r"^zoom(\d+)$", r"zoom \1", view))


def budget_of(key):
    name = family(key)[0]
    return FRAME_BUDGET.get(name) if is_frame(key) else BUDGET_MS.get(key, BUDGET_MS.get(name))


def compared(key):
    """Whether a timing is compared with the base: every one of the
    benchmark's own, and a frame's main-thread time."""
    return not is_frame(key) or family(key)[0] == FRAME_COMPARED


def order(key):
    """Report order: TIMINGS' order, a family by its number."""
    name, n = family(key)
    names = list(TIMINGS)
    return (names.index(name) if name in names else len(names), int(n or 0), key)


def base_page(base_sha, tmp):
    """The base's index.html, written to `tmp`, or None when the base has no
    benchmark page."""
    text = subprocess.run(["git", "show", f"{base_sha}:{GAME}"], check=True,
                          capture_output=True, text=True).stdout
    if BENCH_MARKER not in text:
        return None
    path = pathlib.Path(tmp) / GAME
    path.write_text(text, encoding="utf-8")
    return path


def frames(context, page, views):
    """The page's frame loop at each of FRAME_VIEWS it has, as timings:
    {"frameTask.zoom1": [ms a frame], ...}, one run each."""
    cdp = context.new_cdp_session(page)
    cdp.send("Performance.enable")
    page.evaluate("""() => {
        window.benchFrames = 0;
        const tick = () => { window.benchFrames++; requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
    }""")

    def read():
        counters = {m["name"]: m["value"] for m in cdp.send("Performance.getMetrics")["metrics"]}
        return counters, page.evaluate("window.benchFrames")

    out = {}
    for view in FRAME_VIEWS:
        if view not in views:
            continue
        if not page.evaluate("name => window.switchingBenchView(name)", view):
            raise RuntimeError(f"the page wouldn't show {view}")
        page.wait_for_timeout(FRAME_SETTLE_S * 1000)
        a, f0 = read()
        page.wait_for_timeout(FRAME_SECONDS * 1000)
        b, f1 = read()
        if f1 <= f0:
            raise RuntimeError(f"no frame ran in {FRAME_SECONDS} s at {view}")
        for key, (counter, scale, _) in FRAME_COUNTERS.items():
            out[f"{key}.{view}"] = [(b[counter] - a[counter]) * scale / (f1 - f0)]
        out[f"frameRate.{view}"] = [(f1 - f0) / (b["Timestamp"] - a["Timestamp"])]
    return out


def load(browser, path, side, yard=None):
    """One page load's result, or None after reporting why there is none.
    `yard` plays that yard instead of the first. The head's console errors
    and checks' problems fail the job. The frame timings join the result's
    own; a page with no views to show (a base before #395) has none."""
    query = "?bench" if yard is None else f"?bench={yard}"
    if yard is not None:
        side = f"{side} ({yard})"
    context = browser.new_context(viewport=VIEWPORT, device_scale_factor=SCALE)
    console, thrown = [], []
    try:
        page = context.new_page()
        page.on("console", lambda m: console.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: (console.append(str(e)), thrown.append(time.monotonic())))
        page.goto(path.resolve().as_uri() + query, wait_until="commit", timeout=PAGE_TIMEOUT_S * 1000)
        deadline = time.monotonic() + PAGE_TIMEOUT_S
        while not page.evaluate(f"window.{BENCH_MARKER} !== undefined"):
            now = time.monotonic()
            if thrown and now > thrown[0] + PAGE_ERROR_GRACE_S:
                raise RuntimeError(f"the page threw and gave no result {PAGE_ERROR_GRACE_S} s later")
            if now > deadline:
                raise TimeoutError(f"no result within {PAGE_TIMEOUT_S} s")
            page.wait_for_timeout(1000)
        result = page.evaluate(f"window.{BENCH_MARKER}")
        if "error" not in result and result.get("views"):
            try:
                result["timings"].update(frames(context, page, result["views"]))
            except Exception as e:  # the benchmark's own result still stands
                fail(f"{side}: the frames weren't timed ({e.__class__.__name__}: {e})")
    except Exception as e:  # a timeout or a page that died
        for line in console:
            print(f"  console: {line}")
        first = f"; first console error: {console[0]}" if console else ""
        fail(f"{side}: no benchmark result ({e.__class__.__name__}: {e}){first}")
        return None
    finally:
        context.close()
    if yard is not None and result.get("yard") != yard:
        fail(f"{side}: the page played {result.get('yard')}, not {yard}")
    # Reported before a failed run returns: a WORLD DATA problem is often
    # what made the run fail.
    if side.startswith("head"):
        for line in console:
            fail(f"{side}: console error: {line}")
        for p in result.get("problems", []):
            fail(f"{side}: {p}")
    if "error" in result:
        fail(f"{side}: the benchmark failed: {result['error']}")
        return None
    return result


def medians(results):
    """Each timing's median over a side's loads, its runs pooled."""
    runs = {}
    for r in results:
        for key, v in r["timings"].items():
            runs.setdefault(key, []).extend(v)
    return {key: statistics.median(v) for key, v in runs.items() if v}


def pooled(results):
    """A side's loads, pooled: each timing's median, and the scenario."""
    out = {"median": medians(results), "scenario": results[0]["scenario"], "version": results[0]["version"]}
    if any(r["scenario"] != out["scenario"] for r in results):
        fail(f"v{out['version']}: the scenario differs between page loads")
    return out


def regressed(h, b):
    """Whether a head median `h` is a regression on a base median `b`."""
    return b is not None and h > b * (1 + REGRESSION_TOLERANCE) and h - b > REGRESSION_FLOOR_MS


def suspects(results):
    """The timings that look like a regression on the loads so far."""
    if not results.get("base") or not results["head"]:
        return []
    head, base = medians(results["head"]), medians(results["base"])
    return [k for k in sorted(head, key=order) if compared(k) and regressed(head[k], base.get(k))]


def ms(v):
    return "—" if v is None else f"{v:.2f} ms" if v < 100 else f"{v:.0f} ms"


def show(key, v):
    """A timing's value for the report: ms, or a number for a count a frame
    and for the frames a second."""
    name = family(key)[0]
    if v is None or (name != "frameRate" and FRAME_COUNTERS.get(name, ("", 1000))[1] == 1000):
        return ms(v)
    return f"{v:.0f}" if name == "frameRate" else f"{v:.2f}"


def over_budget(key, v, where=""):
    """Whether a head median is over its budget, with a warning if so."""
    budget = budget_of(key)
    if budget is None or v is None or v <= budget:
        return False
    print(f"::warning::{where}{label(key)}: {show(key, v)}, over its budget of {show(key, budget)}.")
    return True


def main():
    base_sha = os.environ["BASE_SHA"]
    accepted = os.environ.get("PERF_ACCEPTED", "").lower() == "true"
    head_path = pathlib.Path(GAME)
    rows, notes = [], []
    with tempfile.TemporaryDirectory() as tmp:
        base_path = base_page(base_sha, tmp)
        sides = {"head": head_path} if base_path is None else {"head": head_path, "base": base_path}
        results = {side: [] for side in sides}
        others = {}  # yard id: the head's one result for each other yard
        tried = []   # every other yard loaded, whether it gave a result or not
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=os.environ.get("PERF_CHROMIUM") or None,
                                        args=GC_FLAGS)
            pairs = []  # the pairs played so far, one entry each

            def play(loads):
                for n in range(loads):
                    # Each pair swaps which side goes first, so neither
                    # always loads into a browser the other just warmed.
                    order = list(sides.items())
                    pairs.append(n)
                    for side, path in (order if len(pairs) % 2 else order[::-1]):
                        print(f"Load {n + 1} of {loads}: {side}", flush=True)
                        r = load(browser, path, side)
                        if r is not None:
                            results[side].append(r)
            try:
                play(PAGE_LOADS)
                suspect = suspects(results)
                if suspect:
                    print(f"Looks slower: {', '.join(suspect)}. Confirming on "
                          f"{CONFIRM_LOADS} more loads a side.", flush=True)
                    play(CONFIRM_LOADS)
                    notes.append(f"{', '.join(label(k) for k in suspect)} looked slower after "
                                 f"{PAGE_LOADS} loads a side, so {CONFIRM_LOADS} more were played "
                                 "and every timing judged on all of them.")
                # Every other yard, on the head, checked once.
                if results["head"]:
                    first = results["head"][0]
                    for yard in first.get("yards", []):
                        if yard == first.get("yard"):
                            continue
                        tried.append(yard)
                        print(f"Checking the head's yard {yard}", flush=True)
                        r = load(browser, head_path, "head", yard)
                        if r is not None:
                            others[yard] = r
            finally:
                browser.close()
    if not results["head"]:
        return 1
    head = pooled(results["head"])
    base = pooled(results["base"]) if results.get("base") else None
    if base is None:
        notes.append(f"The base ({base_sha[:7]}) has no benchmark page, so only the head is timed.")
    yard = results["head"][0].get("yard", "the first yard")

    def judge(key):
        """A compared timing's base median, change and verdict on the head."""
        h, b = head["median"][key], base["median"].get(key) if base else None
        change = f"{(h - b) / b * 100:+.1f}%" if b else "—"
        verdicts = []
        if regressed(h, b):
            if accepted:
                verdicts.append("accepted")
                print(f"::warning::{label(key)}: {ms(h)} against {ms(b)} on the base ({change}), "
                      "a regression accepted by the perf-accepted label.")
            else:
                verdicts.append("regression")
                fail(f"{label(key)}: {ms(h)} against {ms(b)} on the base ({change}), "
                     f"slower by more than {REGRESSION_TOLERANCE:.0%} and {REGRESSION_FLOOR_MS} ms.")
        return b, change, verdicts

    for key in sorted(head["median"], key=order):
        if is_frame(key):
            continue
        h = head["median"][key]
        b, change, verdicts = judge(key)
        if over_budget(key, h):
            verdicts.append("over budget")
        budget = budget_of(key)
        rows.append(f"| {label(key)} | {ms(b)} | {ms(h)} | {change} | "
                    f"{'—' if budget is None else ms(budget)} | {', '.join(verdicts) or 'ok'} |")

    # The frame loop, a row a view: the first yard's compared, then each
    # other yard's, the head's alone.
    parts = [k for k in FRAME_COUNTERS if k != FRAME_COMPARED]
    frame_rows = []

    def frame_row(name, med, view, b, change, verdicts, where=""):
        over = [FRAME_COUNTERS[k][2] for k in FRAME_COUNTERS if over_budget(f"{k}.{view}", med.get(f"{k}.{view}"), where)]
        if over:
            verdicts = verdicts + ["over budget: " + ", ".join(over)]
        cells = [show(f"{k}.{view}", med.get(f"{k}.{view}")) for k in parts + ["frameRate"]]
        frame_rows.append(f"| {name} | {view_name(view)} | {ms(b)} | {ms(med[f'{FRAME_COMPARED}.{view}'])} | {change} | "
                          + " | ".join(cells) + f" | {', '.join(verdicts) or 'ok'} |")

    def views_of(med):
        return [v for v in FRAME_VIEWS if f"{FRAME_COMPARED}.{v}" in med]

    for view in views_of(head["median"]):
        frame_row(yard, head["median"], view, *judge(f"{FRAME_COMPARED}.{view}"))
    other_meds = {y: medians([r]) for y, r in others.items()}
    for y, med in other_meds.items():
        for view in views_of(med):
            frame_row(y, med, view, None, "—", [], f"{y}: ")

    lines = [
        "## Performance",
        "",
        f"Medians of each timing's runs, pooled over {len(results['head'])} page loads of the head"
        + (f" and {len(results['base'])} of the base" if base else "") + f", on {yard}.",
        "",
        "| Timing | Base | Head | Change | Budget | Verdict |",
        "|---|---|---|---|---|---|",
        *rows,
        "",
    ]
    if frame_rows:
        budgets = ", ".join(f"{FRAME_COUNTERS[k][2]} {show(k, v)}" for k, v in FRAME_BUDGET.items())
        lines += [
            "### A frame, as the browser runs it",
            "",
            f"Each view's own loop over {FRAME_SECONDS} s, a frame: the main-thread time (compared with the base's on {yard}), "
            "and the script, style and layout time in it; the rest of it is mostly drawing the canvas. "
            f"Budgets a frame: {budgets}.",
            "",
            "| Yard | View | Base | Head | Change | Script | Style | Layout | Style recalcs | Layouts | Frames/s | Verdict |",
            "|---|---|---|---|---|---|---|---|---|---|---|---|",
            *frame_rows,
            "",
        ]
    if other_meds:
        keys = sorted({k for med in other_meds.values() for k in med if not is_frame(k)}, key=order)
        lines += [
            "### The other yards",
            "",
            "One load each of the head: checked, and held to the budgets, but not compared.",
            "",
            "| Timing | Budget | " + " | ".join(other_meds) + " |",
            "|---|---|" + "---|" * len(other_meds),
        ]
        for key in keys:
            budget = budget_of(key)
            cells = [ms(med.get(key)) + (" (over budget)" if over_budget(key, med.get(key), f"{y}: ") else "")
                     for y, med in other_meds.items()]
            lines.append(f"| {label(key)} | {'—' if budget is None else ms(budget)} | " + " | ".join(cells) + " |")
        lines.append("")
    shas = {"Base": base_sha, "Head": os.environ.get("HEAD_SHA", "")}
    for side, r in (("Base", base), ("Head", head)):
        if r is None:
            continue
        s = r["scenario"]
        lines.append(f"- **{side}** (v{r['version']}, {shas[side][:7] or 'working tree'}): "
                     + ", ".join(f"{k} {v}" for k, v in s.items()) + ".")
    for y, r in others.items():
        lines.append(f"- **Head, {y}**: " + ", ".join(f"{k} {v}" for k, v in r["scenario"].items()) + ".")
    problems = [e for e in errors if e.startswith("head")]
    yards = 1 + len(tried)
    lines += ["", f"Checks: {len(problems)} problem{'s' if len(problems) != 1 else ''} on the head, "
              f"over {yards} yard{'s' if yards != 1 else ''}."]
    def where(p):  # "head: x" → "x"; "head (rufino): x" → "rufino: x"
        return p[6:] if p.startswith("head: ") else p[6:].replace("): ", ": ", 1)
    lines += [f"- {where(p)}" for p in problems]
    lines += [""] + notes
    report = "\n".join(lines) + "\n"
    print(report)
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as f:
            f.write(report)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
