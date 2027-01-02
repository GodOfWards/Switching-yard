# Screenshots

Each yard's start view as the game looks now, portrait and landscape: the
yard chosen, nothing touched, two seconds after it loads. This is the set
the main README shows. Every other screenshot (browser checks, reviews,
sketches) lives in the project files under `screenshots/<topic>/`, not here
(#198).

<<<<<<< HEAD
Shown: **v0.44.16**.
=======
Shown: **v0.44.16**.
>>>>>>> origin/main

| Yard | Portrait | Landscape |
|---|---|---|
| Junín | [junin-portrait.png](junin-portrait.png) | [junin-landscape.png](junin-landscape.png) |
| Rufino | [rufino-portrait.png](rufino-portrait.png) | [rufino-landscape.png](rufino-landscape.png) |
| Palmira | [palmira-portrait.png](palmira-portrait.png) | [palmira-landscape.png](palmira-landscape.png) |

## Retaking them

A pull request that changes how any yard looks at its start (palette, HUD,
track, a new yard) retakes the whole set in its version commit, when it
leaves draft, so the HUD in the pictures shows the new version. It updates
the version above in the same commit. A new version number alone isn't a
change of look: the set isn't retaken for that (retunable). To retake it:

    python tools/build.py
    for yard in junin rufino palmira; do
      python tools/browser_check.py --yard $yard --name $yard --out docs/screenshots --settle 2
    done

A new yard adds its id to the loop and a row to the table. Older pictures
are in git history, and the versioned shots this folder held (up to
v0.30.0, plus five v0.30.3 mill shots removed by #220) are in the project
files under `screenshots/repo-archive/`.
