#!/usr/bin/env python3
"""The Performance check, ported from Ashfall's (docs/performance.md). Run
from the repository root by .github/workflows/performance.yml, which runs it
only when index.html changed. Exits 1 on a failure.

It opens the game's benchmark page (index.html?bench, CHECKS in the game) in
headless Chromium at a phone's size, PAGE_LOADS times for the pull request's
head and as many for its base, interleaved and swapping which goes first,
so a runner that slows part-way through slows both sides. Each load plays the benchmark's fixed scenarios
and leaves its result on window.switchingBenchResults. Each timing's runs
are pooled across a side's loads, and the two medians compared. When any
timing looks like a regression, CONFIRM_LOADS more loads a side are played
and every timing is judged again on all of them, so one noisy load can't
fail the job but a real slowdown still does (#128):

- A regression fails the job: head slower than base by more than
  REGRESSION_TOLERANCE and by more than REGRESSION_FLOOR_MS. The
  `perf-accepted` label (PERF_ACCEPTED) turns it into a warning.
- A head median over its BUDGET_MS warns, and never fails.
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
# The budgets are on the reference runner (ubuntu-latest), in milliseconds:
# what a timing should cost there, leaving room for a phone several times
# slower inside a 16.7 ms frame. Over one warns.
BUDGET_MS = {"step": 1, "stepMoving": 1, "render": 4, "renderAged": 4, "save": 4}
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

# The compared timings, in report order, with what each times.
TIMINGS = {
    "step": "step(), a fresh yard standing (per step)",
    "stepMoving": "step(), the loco under power (per step)",
    "render": "render(), a fresh yard",
    "renderAged": "render(), aged 30 days",
    "save": "autosave, aged 30 days",
    "saveAll": "full save, aged 30 days",
    "skip": "a skip to the next event (mean of 30 days')",
}

errors = []


def fail(msg):
    errors.append(msg)
    print(f"::error::{msg}")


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


def load(browser, path, side, yard=None):
    """One page load's result, or None after reporting why there is none.
    `yard` plays that yard instead of the first. The head's console errors
    and checks' problems fail the job."""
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


def pooled(results):
    """A side's loads, pooled: each timing's runs across every load and
    their median, and the scenario."""
    out = {"runs": {}, "median": {}}
    for key in TIMINGS:
        runs = [t for r in results for t in r["timings"].get(key, [])]
        out["runs"][key] = runs
        out["median"][key] = statistics.median(runs) if runs else None
    out["scenario"] = results[0]["scenario"]
    out["version"] = results[0]["version"]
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
    def median(side, key):
        runs = [t for r in results[side] for t in r["timings"].get(key, [])]
        return statistics.median(runs) if runs else None
    return [k for k in TIMINGS
            if median("head", k) is not None and regressed(median("head", k), median("base", k))]


def ms(v):
    return "—" if v is None else f"{v:.2f} ms"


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
                    notes.append(f"{', '.join(TIMINGS[k] for k in suspect)} looked slower after "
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

    for key, label in TIMINGS.items():
        h = head["median"][key]
        b = base["median"][key] if base else None
        if h is None:
            continue
        change = f"{(h - b) / b * 100:+.1f}%" if b else "—"
        budget = BUDGET_MS.get(key)
        verdicts = []
        if regressed(h, b):
            if accepted:
                verdicts.append("accepted")
                print(f"::warning::{label}: {ms(h)} against {ms(b)} on the base ({change}), "
                      "a regression accepted by the perf-accepted label.")
            else:
                verdicts.append("regression")
                fail(f"{label}: {ms(h)} against {ms(b)} on the base ({change}), "
                     f"slower by more than {REGRESSION_TOLERANCE:.0%} and {REGRESSION_FLOOR_MS} ms.")
        if budget is not None and h > budget:
            verdicts.append("over budget")
            print(f"::warning::{label}: {ms(h)}, over its {budget} ms budget.")
        rows.append(f"| {label} | {ms(b)} | {ms(h)} | {change} | "
                    f"{'—' if budget is None else f'{budget} ms'} | {', '.join(verdicts) or 'ok'} |")

    lines = [
        "## Performance",
        "",
        f"Medians of each timing's runs, pooled over {len(results['head'])} page loads of the head"
        + (f" and {len(results['base'])} of the base." if base else "."),
        "",
        "| Timing | Base | Head | Change | Budget | Verdict |",
        "|---|---|---|---|---|---|",
        *rows,
        "",
    ]
    shas = {"Base": base_sha, "Head": os.environ.get("HEAD_SHA", "")}
    for side, r in (("Base", base), ("Head", head)):
        if r is None:
            continue
        s = r["scenario"]
        lines.append(f"- **{side}** (v{r['version']}, {shas[side][:7] or 'working tree'}): "
                     + ", ".join(f"{k} {v}" for k, v in s.items()) + ".")
    for yard, r in others.items():
        meds = {k: statistics.median(v) for k, v in r["timings"].items() if v}
        for key, budget in BUDGET_MS.items():
            if key in meds and meds[key] > budget:
                print(f"::warning::{yard}: {TIMINGS[key]}: {ms(meds[key])}, over its {budget} ms budget.")
        lines.append(f"- **Head, {yard}** (one load, checked, not compared): "
                     + ", ".join(f"{k} {v}" for k, v in r["scenario"].items()) + "; "
                     + ", ".join(f"{k} {ms(meds[k])}" for k in TIMINGS if k in meds) + ".")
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
