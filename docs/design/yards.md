# Yards

The build is #22; the second yard is Rufino's east end (#144).

## Rules

- **One yard is played at a time:** Junín's east end, or Rufino's east
  end (#144). Rufino has its traffic, road trains and jobs as Junín does,
  with no industries or through trains yet (below).
- **Each yard keeps its own save.** Choosing one never touches another's;
  the yard last played opens at load.
- **The ↺ button opens the New yard sheet:** each yard with its day and
  time if it has a save, **Go on** to play a saved one, **Start** for one
  not yet played, and **Start <yard> again** for the one being played,
  which asks first because the yard as it stands is lost.
- **Cars between yards are trips off the map**, as at every other station
  off the map. A car pool shared by yards is not part of this.
- **No made-up yards.** The made-up yard of v0.2.2 is dropped for good.

- **At Rufino, fuel is brought out to the yard engine wherever it
  stands** (#144): there is no fuel point to drive to. For now it comes
  when the tank runs dry, as at Junín; bringing it out sooner comes with
  Rufino's jobs.

## Rufino

Rufino works by Junín's rules (`traffic.md`, `jobs.md`,
`living-railway.md`), with these differences. The roles and timetable
are #144's (Tom, 2026-12-14); the rest are implementation choices,
retunable.

- **Track roles:** 1 arrivals from every side; 2 Buenos Aires; 3 the
  ports, in set-out order (Venado Tuerto, Villa Constitución, Rosario, San
  Lorenzo); 4 Mendoza; 5 San Rafael; 6 local; 7 empties and storage; 8,
  across the main, bad order. A car another crew clears off Track 1
  goes to 7.
- **Road trains, one arrival a shift:** from Mendoza at 06:30, onto
  Track 1 at the west end; from Venado Tuerto at 14:30, in off SM-9 by
  the SM-9 siding; from Junín at 22:30, in over the crossover. Departures:
  to Venado Tuerto at 08:30 from 3, by the siding; to Retiro at 11:00
  from 2, over the crossover; to San Rafael at 16:00 from 5, **every
  other day**; to Mendoza at 18:00 and 04:30 from 4. West-end trains
  appear and vanish there, as Mendoza's do at Junín.
- **Two ways in and out at the east end**, each with its own routes:
  over the crossover (held at Coronel Roseti when refused) and by the
  SM-9 siding (held at Tarragona).
- **A departure's road loco comes from the depot**, off the map to the
  west: along the main through the station, over R16 onto SM-9, where it
  reverses clear of R17, then back by the siding onto its train. While
  it runs it holds the main, and the player can't be given it.
- **SM-10's stations** (Huinca Renancó, San Rafael) send their cars back
  on the arrival from Mendoza, since both come in at the west end; they
  go out on San Rafael's train.
- **Rufino's own loads** (grain out, merchandise and materials in) are
  loaded and unloaded by the shift-change placeholder, on Tracks 6 and 7,
  until La Cesira and the Gran Sud tracks are built.
- **The yard engine starts on the ladder** between R5 and R7, off every
  yard track and every road route.

## Open

- Rufino's industries, La Cesira and the Gran Sud tracks (#144), then
  the branch's authority and the through trains (#143).
