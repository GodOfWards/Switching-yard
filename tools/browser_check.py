#!/usr/bin/env python3
"""The browser check (#160): loads the built game headless at a phone's
size, portrait and then landscape, and reports what a player would hit.

For each orientation it opens index.html in a fresh page, waits for the
game to start, runs the optional steps file, lets the game settle, takes a
screenshot, and runs the game's own checks (worldProblems, stateProblems).
Console errors and uncaught exceptions are collected throughout. It exits 1
when any orientation has a console error, a problem from the checks, or a
step that throws.

    python tools/browser_check.py [--yard ID] [--steps FILE] [--name NAME]
                                  [--out DIR] [--settle SECONDS]

--steps is a JS file, the body of an async function run in the page, with
`sw` bound to window.switching (the testing handle in CHECKS). It drives
the feature under test; whatever it returns is printed. `sw.step(seconds)`
runs the clock on the game's fixed step, so sw.step(0.1) is six steps, as
in play (#206). For example, to throw a switch and run the clock a
minute:

    sw.throwSwitch(Object.keys(sw.state.switches)[0]);
    for (let i = 0; i < 600; i++) sw.step(0.1);
    return sw.state.clock;

--yard sets the yard by id, as the yard chooser would; without it the
first yard in YARDS plays. An id the game doesn't know is a failure, not
a silent fallback to the first yard. Screenshots go to --out (default
/tmp/browser-check) as <name>-portrait.png and <name>-landscape.png. Copy
the ones worth keeping into the project files under screenshots/<topic>/;
docs/screenshots/ holds only each yard's start view (its README).

Needs Python 3 and Playwright (pip install playwright==1.56.0, the version
the Performance check pins, then python -m playwright install chromium).
BROWSER_CHECK_CHROMIUM names a Chromium to launch instead of Playwright's
own.
"""

import argparse
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GAME = ROOT / "index.html"

# A phone held upright, and the same phone turned. The Performance check
# uses the same portrait size.
VIEWPORTS = {
    "portrait": {"width": 390, "height": 844},
    "landscape": {"width": 844, "height": 390},
}
SCALE = 2                 # screenshots are for people to look at
START_TIMEOUT_S = 15      # for window.switching to appear
LAST_YARD_KEY = "switching-game.last-yard"   # as in WORLD DATA


def check(browser, orientation, args, steps):
    """One orientation: returns (problems, step result)."""
    context = browser.new_context(viewport=VIEWPORTS[orientation], device_scale_factor=SCALE,
                                  has_touch=True, is_mobile=True)
    if args.yard:
        context.add_init_script(f"try {{ localStorage.setItem({LAST_YARD_KEY!r}, {args.yard!r}); }} catch (e) {{}}")
    page = context.new_page()
    problems = []
    page.on("console", lambda m: problems.append(f"console error: {m.text}") if m.type == "error" else None)
    page.on("pageerror", lambda e: problems.append(f"uncaught: {e}"))
    result = None
    try:
        page.goto(GAME.as_uri(), wait_until="load")
        page.wait_for_function("() => window.switching && window.switching.state", timeout=START_TIMEOUT_S * 1000)
    except Exception as e:
        context.close()
        return problems + [f"the game didn't start: {e}"], None
    try:
        # PERSISTENCE writes the yard actually played back under LAST_YARD_KEY.
        played = page.evaluate(f"() => localStorage.getItem({LAST_YARD_KEY!r})")
        if args.yard and played != args.yard:
            problems.append(f"asked for yard {args.yard!r} but {played!r} is playing: is the id right?")
        if steps:
            try:
                result = page.evaluate(f"async () => {{ const sw = window.switching;\n{steps}\n}}")
            except Exception as e:   # a step that throws is a finding, not a crash
                problems.append(f"steps threw: {e}")
        page.wait_for_timeout(args.settle * 1000)
        shot = args.out / f"{args.name}-{orientation}.png"
        page.screenshot(path=str(shot))
        checks = page.evaluate("() => [...window.switching.worldProblems(), ...window.switching.stateProblems()]")
        problems += [f"check: {p}" for p in checks]
        print(f"{orientation}: screenshot {shot}")
    except Exception as e:
        problems.append(f"the check itself failed: {e}")
    finally:
        context.close()
    return problems, result


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--yard", help="yard id to play (default: the first in YARDS)")
    parser.add_argument("--steps", type=Path, help="JS file of steps to run against window.switching")
    parser.add_argument("--name", default="check", help="screenshot name prefix")
    parser.add_argument("--out", type=Path, default=Path("/tmp/browser-check"), help="screenshot folder")
    parser.add_argument("--settle", type=float, default=1.0, help="seconds to let the game run before the screenshot")
    args = parser.parse_args()
    if not GAME.exists():
        sys.exit(f"{GAME} not found: run python tools/build.py first")
    args.out.mkdir(parents=True, exist_ok=True)
    steps = args.steps.read_text() if args.steps else ""

    from playwright.sync_api import sync_playwright
    failed = False
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("BROWSER_CHECK_CHROMIUM") or None)
        try:
            for orientation in VIEWPORTS:
                problems, result = check(browser, orientation, args, steps)
                if result is not None:
                    print(f"{orientation}: steps returned {result!r}")
                for line in problems:
                    print(f"{orientation}: {line}")
                failed |= bool(problems)
        finally:
            browser.close()
    print("browser check: FAILED" if failed else "browser check: clean")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
