# Screenshots

Each yard's start view as the game looks now, portrait and landscape: the
yard chosen, nothing touched, two seconds after it loads. This is the set
the main README shows. Every other screenshot (browser checks, reviews,
sketches) lives in the project files under `screenshots/<topic>/`, not here
(#198).

Shown: **v0.30.0**.

| Yard | Portrait | Landscape |
|---|---|---|
| Junín | [junin-portrait.png](junin-portrait.png) | [junin-landscape.png](junin-landscape.png) |
| Rufino | [rufino-portrait.png](rufino-portrait.png) | [rufino-landscape.png](rufino-landscape.png) |

## Retaking them

A pull request that changes how a yard looks at its start (palette, HUD,
track, a new yard) retakes the set with the browser check, from the built
game, and updates the version above:

    python tools/build.py
    for yard in junin rufino; do
      python tools/browser_check.py --yard $yard --name $yard --out docs/screenshots --settle 2
    done

A new yard adds its id to the loop and a row to the table. Older pictures
are in git history.
