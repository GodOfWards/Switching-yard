#!/usr/bin/env python3
"""Rail network from OpenStreetMap: the lines out of a station to their next junction.

Research tool for #52, not part of the game. Reads an OSM extract (.osm.pbf),
keeps the network-level track (railway=rail or railway=disused, without a
`service` tag, not tourism, and the lifted lines a yard takes as open), and walks every line out of the start station
until it meets a real junction or ends. Writes GeoJSON, a summary table and a
map picture. The method is in docs/reference/rail-network-junin.md; Rufino's
lines are in docs/reference/rail-network-rufino.md, Palmira's in
docs/reference/rail-network-palmira.md.

Needs: pip install osmium matplotlib

  python3 tools/rail_network.py extract argentina.osm.pbf network.json
  python3 tools/rail_network.py walk network.json out/        # Junín by default
  python3 tools/rail_network.py game docs/reference/rail-network-junin.geojson > network.js
  python3 tools/rail_network.py --yard rufino extract argentina.osm.pbf rufino.json   # and so on
  python3 tools/rail_network.py neighbours > neighbours.js

`game` writes the NETWORK_LINES block for the yard's entry in WORLD DATA's YARDS: the lines in
the yard's own metres (its track tool's frame: tools/junin_east.py,
tools/rufino_east.py or tools/palmira_east.py), simplified, with the lines closed by the game's year
marked. It needs nothing beyond the stdlib.

`neighbours` writes the NEIGHBOUR_LINES block that follows YARDS in WORLD DATA
(#159): for each yard, every other yard's station and lines, from their
docs/reference/rail-network-<yard>.geojson, in the viewing yard's metres, so
its Map can draw them faintly. Only yards joined by a line are each other's
neighbours: one of them has a line that ends at the other's station, as SM-C
joins Junín and Rufino. The other yard's line that comes back to the
viewing yard is left out: the viewer's own line already runs there. Stdlib only.
"""
import argparse, collections, json, math, os, sys

# The yards' stations (#144): each walk starts at one, and `game` writes its
# lines in that yard's own frame, from its track tool. `offset` is the frame
# point that becomes the game's (0, 0), where the track tool works it out
# as it runs rather than naming it as OFFSET: tools/palmira_east.py prints
# it ("Origin: the south main at frame y -8.70"). `open` names lines lifted
# in OSM (railway=abandoned, or razed:railway) that the yard takes as open in
# the game's years; `onward` names lines walked on from where one of the
# yard's lines ends, drawn from the station by way of that line.
STARTS = {
    "junin": {"name": "Junín", "lon": -60.9498, "lat": -34.5842, "frame": "junin_east"},
    "rufino": {"name": "Rufino", "lon": -62.7108153, "lat": -34.2607679, "frame": "rufino_east"},
    # SM-26 and SM-27 are open until #245 dates them, and SM-28 runs on from
    # Fray Luis Beltrán to Espejo, San Juan's way to Palmira (Tom, 2026-12-30, #336).
    "palmira": {"name": "Palmira", "lon": -68.5621417, "lat": -33.0473632, "frame": "palmira_east",
                "offset": (0, -8.70), "open": ("SM-26", "SM-27"), "onward": ("SM-28",),
                "stops": ("Fray Luis Beltrán", "José Néstor Lencinas", "Espejo")},
}
START = dict(STARTS["junin"])
BOX_DEG = (3.0, 2.5)        # half-width, half-height of the box kept by `extract`
STATION_AREA_M = 3000       # track inside this radius of the start is the station itself
BRANCH_SEARCH_M = 20000     # how far along the track a branch is followed when judging a junction
BRANCH_MIN_M = 5000         # a branch reaching less far than this is a spur, not a line
STATION_SNAP_M = 400        # a station node this close to a line is on it
SIMPLIFY_M = 50             # Douglas-Peucker tolerance for the size estimate
KEEP = ("rail", "disused")
LIFTED = ("abandoned", "razed")  # OSM's railway= values, or lifecycle prefixes, for track taken up
# Lines closed by the game's years (1977 or later; docs/reference/rail-network-fa-era.md).
# A walk passes the place where one leaves, as a station, not a junction (#142),
# and the game draws them as closed.
# SM-11, Rufino to Villa María, is probably closed by then; its year isn't
# found (docs/reference/rufino-yard.md), so it has none (#144).
CLOSED = {"SM-5": 1977, "SM-8": 1976, "SM-11": None}
# A walk along a San Martín line also passes where another railway's line
# (a ref not starting SM-) crosses it, as at Diego de Alvear, where the
# Mitre's Rosario–Puerto Belgrano line (GM-68) crosses SM-C with a connecting
# track (#142); not where one ends at it, as the Sarmiento's at Huinca
# Renancó on SM-10 (#144). It crosses when its track lies on both sides of
# the line walked, read along the last CROSS_BACK_M of the walk.
OWN_PREFIX = "SM-"
REF_SEARCH_M = 5000         # how far along an unnamed track to look for the line it belongs to
CROSS_BACK_M = 1000         # how far back along the walk its direction is read, for a crossing
STATION_TAGS = ("station", "halt")


def metres(a, b, lat0=None):
    kx = 111320 * math.cos(math.radians(START["lat"] if lat0 is None else lat0))
    return math.hypot((a[0] - b[0]) * kx, (a[1] - b[1]) * 110540)


# ---------------------------------------------------------------- extract

def extract(pbf, out):
    import osmium
    x0, y0 = START["lon"] - BOX_DEG[0], START["lat"] - BOX_DEG[1]
    x1, y1 = START["lon"] + BOX_DEG[0], START["lat"] + BOX_DEG[1]
    inside = lambda lo, la: x0 <= lo <= x1 and y0 <= la <= y1
    ways, stations = [], []

    class H(osmium.SimpleHandler):
        def way(self, w):
            t = w.tags
            tags = dict(t)
            # A lifted line the yard takes as open is kept, marked abandoned
            # whichever way OSM tags it, so it is drawn and counted apart.
            lifted = t.get("railway") in LIFTED or any(f"{k}:railway" in t for k in LIFTED)
            if lifted and t.get("ref") in START.get("open", ()) and "service" not in t:
                tags["railway"] = "abandoned"
            elif t.get("railway") not in KEEP or "service" in t or t.get("usage") == "tourism":
                return
            try:
                pts = [(n.ref, n.lon, n.lat) for n in w.nodes]
            except osmium.InvalidLocationError:
                return
            if any(inside(lo, la) for _, lo, la in pts):
                ways.append({"id": w.id, "tags": tags, "nodes": pts})

        def node(self, n):
            t = n.tags
            old = t.get("disused:railway") or t.get("abandoned:railway") or (
                "station" if t.get("historic") == "railway_station" else None)
            if (t.get("railway") in STATION_TAGS or old in STATION_TAGS) and inside(n.location.lon, n.location.lat):
                stations.append({"id": n.id, "tags": dict(n.tags),
                                 "lon": n.location.lon, "lat": n.location.lat})

    H().apply_file(pbf, locations=True, idx="flex_mem")
    json.dump({"box": [x0, y0, x1, y1], "ways": ways, "stations": stations}, open(out, "w"))
    print(f"{len(ways)} ways, {len(stations)} stations -> {out}")


# ---------------------------------------------------------------- graph

class Graph:
    def __init__(self, data):
        self.pos, self.adj, self.edge = {}, collections.defaultdict(set), {}
        for w in data["ways"]:
            nodes = w["nodes"]
            for ref, lo, la in nodes:
                self.pos[ref] = (lo, la)
            for (a, *_), (b, *_) in zip(nodes, nodes[1:]):
                if a == b:
                    continue
                self.adj[a].add(b); self.adj[b].add(a)
                self.edge[frozenset((a, b))] = w
        self.stations = data["stations"]

    def length(self, a, b):
        return metres(self.pos[a], self.pos[b])

    def reach(self, start, first, blocked, limit):
        """Nodes reachable from `start` through `first` without entering `blocked`,
        up to `limit` metres of track; returns (nodes, furthest straight-line metres)."""
        dist = {first: self.length(start, first)}
        todo, seen, far = [first], {first}, 0.0
        while todo:
            n = todo.pop()
            far = max(far, metres(self.pos[n], self.pos[start]))
            for m in self.adj[n]:
                if m in blocked or m in seen:
                    continue
                d = dist[n] + self.length(n, m)
                if d <= limit:
                    dist[m] = d; seen.add(m); todo.append(m)
        return seen, far

    def groups(self, node, firsts, blocked):
        """Branches from `node` merged where they meet again: [(firsts, far)]."""
        found = [([f], *self.reach(node, f, blocked | {node}, BRANCH_SEARCH_M)) for f in firsts]
        merged = True
        while merged:
            merged = False
            for i in range(len(found)):
                for j in range(i + 1, len(found)):
                    if found[i][1] & found[j][1]:
                        a, b = found[i], found.pop(j)
                        found[i] = (a[0] + b[0], a[1] | b[1], max(a[2], b[2]))
                        merged = True
                        break
                if merged:
                    break
        return found


def first_ref(g, a, b):
    """The ref of the line track a->b belongs to: its own, or the first one met
    within REF_SEARCH_M beyond it."""
    ref = g.edge[frozenset((a, b))]["tags"].get("ref")
    if ref:
        return ref
    dist, todo, seen = {b: 0.0}, [b], {a, b}
    while todo:
        n = todo.pop(0)
        for m in g.adj[n]:
            if m in seen:
                continue
            r = g.edge[frozenset((n, m))]["tags"].get("ref")
            if r:
                return r
            d = dist[n] + g.length(n, m)
            if d <= REF_SEARCH_M:
                dist[m] = d; seen.add(m); todo.append(m)
    return None


def crosses(g, path, ref):
    """Whether line `ref`'s track lies on both sides of the walk near its end
    (within REF_SEARCH_M): it crosses the line walked, rather than ending
    at it."""
    cur = g.pos[path[-1]]
    back = next((g.pos[n] for n in reversed(path[:-1]) if metres(g.pos[n], cur) >= CROSS_BACK_M), g.pos[path[0]])
    kx = 111320 * math.cos(math.radians(START["lat"]))
    d = ((cur[0] - back[0]) * kx, (cur[1] - back[1]) * 110540)
    sides = set()
    for e, w in g.edge.items():
        if w["tags"].get("ref") != ref:
            continue
        for n in e:
            p = g.pos[n]
            if metres(p, cur) <= REF_SEARCH_M:
                v = ((p[0] - cur[0]) * kx, (p[1] - cur[1]) * 110540)
                c = d[0] * v[1] - d[1] * v[0]
                if abs(c) > 1e-6:
                    sides.add(c > 0)
    return len(sides) == 2


def passes(g, path, m, same):
    """A branch a walk on line `same` goes past: a closed line, or another
    railway's line that crosses it (not one that ends there)."""
    cur = path[-1]
    ref = first_ref(g, cur, m)
    if ref == same or ref is None:
        return False
    if ref in CLOSED:
        return True
    return (same or "").startswith(OWN_PREFIX) and not ref.startswith(OWN_PREFIX) and crosses(g, path, ref)


def walk_line(g, prev, cur, area):
    """Follow a line from prev->cur until a real junction or its end."""
    path, seen = [prev, cur], {prev, cur} | area
    while True:
        nxt = [m for m in g.adj[cur] if m != prev]
        same = g.edge[frozenset((prev, cur))]["tags"].get("ref")
        nxt = [m for m in nxt if not passes(g, path, m, same)] or nxt
        if not nxt:
            return path, "end"
        if len(nxt) == 1:
            if nxt[0] in seen:
                return path, "loop"
            prev, cur = cur, nxt[0]
        else:
            # A branch that leads back into the start station is the way we came.
            gs = [(f, far) for f, nodes, far in g.groups(cur, [prev] + nxt, set())
                  if prev in f or not nodes & area]
            incoming = next(i for i, (f, _) in enumerate(gs) if prev in f)
            lines = [i for i, (f, far) in enumerate(gs) if i != incoming and far >= BRANCH_MIN_M]
            # The line runs on but meets its own track again behind us (a loop
            # at the station, as at Laboulaye): a line leaving here is a junction.
            through = [m for m in gs[incoming][0] if m != prev and m in nxt
                       and g.edge[frozenset((cur, m))]["tags"].get("ref") == same]
            if through and same and lines:
                return path, "junction"
            if len(lines) >= 2:
                return double_track(g, path, seen, [m for i in lines for m in gs[i][0] if m in nxt and m not in seen])
            onward = [i for i in range(len(gs)) if i != incoming]
            if not onward:
                return path, "loop"
            best = max(onward, key=lambda i: gs[i][1])
            options = [m for m in gs[best][0] if m in nxt and m not in seen]
            if not options:
                return path, "loop"
            options.sort(key=lambda m: g.edge[frozenset((cur, m))]["tags"].get("ref") != same)
            prev, cur = cur, options[0]
        path.append(cur); seen.add(cur)


def follow(g, prev, cur, ref, area):
    """Follow line `ref` from prev->cur along its own track (or unnamed track
    leading to it) until it
    comes to one of the yard's `stops` or its own track runs out. For a yard
    whose junctions OSM draws among a station's loops, where `walk_line`
    can't tell them (Palmira: Fray Luis Beltrán, Alto Verde). Where it
    divides it takes the branch reaching furthest from the yard, so double
    track that comes back towards it isn't taken."""
    stops = [(s["lon"], s["lat"]) for s in g.stations if s["tags"].get("name") in START["stops"]]
    stops = [p for p in stops if metres(p, g.pos[prev]) > STATION_AREA_M]   # not the stop it starts from
    path, seen = [prev, cur], {prev, cur} | area
    while True:
        if any(metres(g.pos[cur], p) <= STATION_SNAP_M for p in stops):
            return path, "junction"
        nxt = [m for m in g.adj[cur] if m not in seen]
        own = [m for m in nxt if g.edge[frozenset((cur, m))]["tags"].get("ref") == ref] or [
            m for m in nxt if not g.edge[frozenset((cur, m))]["tags"].get("ref") and first_ref(g, cur, m) == ref]
        if not own:
            return path, "end"
        out = lambda m: max(metres(g.pos[n], (START["lon"], START["lat"])) for n in g.reach(cur, m, seen, BRANCH_SEARCH_M)[0])
        prev, cur = cur, max(own, key=out)
        path.append(cur); seen.add(cur)


def double_track(g, path, seen, firsts):
    """At a split, a line that only divides into tracks of its own ref is double
    track, not a junction (SM-B at Membrillar, #107): walk each track and keep the
    nearest junction. Otherwise the split is the junction."""
    prev, cur = path[-2], path[-1]
    ref = g.edge[frozenset((prev, cur))]["tags"].get("ref")
    if not ref or any(g.edge[frozenset((cur, m))]["tags"].get("ref") != ref for m in firsts):
        return path, "junction"
    track = lambda p: sum(g.length(a, b) for a, b in zip(p, p[1:]))
    tries = [walk_line(g, cur, m, seen) for m in firsts]
    sub, how = min(tries, key=lambda t: (t[1] != "junction", track(t[0])))
    return path + sub[1:], how


def off_line(p, pts):
    """(index of the nearest segment, metres) from point p to the polyline pts."""
    kx = 111320 * math.cos(math.radians(START["lat"]))
    px, py = p[0] * kx, p[1] * 110540
    best = (0, float("inf"))
    for k, ((ax, ay), (bx, by)) in enumerate(zip(pts, pts[1:])):
        ax, ay, bx, by = ax * kx, ay * 110540, bx * kx, by * 110540
        L = (bx - ax) ** 2 + (by - ay) ** 2 or 1e-9
        t = max(0, min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / L))
        d = math.hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay))
        if d < best[1]:
            best = (k, d)
    return best


def nearest_station(g, p):
    best = min(g.stations, key=lambda s: metres((s["lon"], s["lat"]), p))
    d = metres((best["lon"], best["lat"]), p)
    name = best["tags"].get("name", "?").removeprefix("Estación ")   # OSM's "Estación Tres Porteñas"
    return name if d < 1000 else f"{d / 1000:.0f} km from {name}"


def simplify(pts, tol):
    if len(pts) < 3:
        return pts
    a, b = pts[0], pts[-1]
    kx = 111320 * math.cos(math.radians(START["lat"]))
    ax, ay, bx, by = a[0] * kx, a[1] * 110540, b[0] * kx, b[1] * 110540
    L = math.hypot(bx - ax, by - ay) or 1e-9
    d = [abs((bx - ax) * (ay - p[1] * 110540) - (ax - p[0] * kx) * (by - ay)) / L for p in pts]
    i = max(range(1, len(pts) - 1), key=lambda k: d[k])
    if d[i] <= tol:
        return [a, b]
    return simplify(pts[: i + 1], tol)[:-1] + simplify(pts[i:], tol)


def walk(src, outdir):
    sys.setrecursionlimit(100000)
    data = json.load(open(src))
    g = Graph(data)
    origin = (START["lon"], START["lat"])
    area = {n for n in g.adj if metres(g.pos[n], origin) <= STATION_AREA_M}
    exits = [(a, b) for a in area for b in g.adj[a] if b not in area]
    # Exits that meet again outside the station are one line (double track, loops).
    used, lines = set(), []
    for a, b in exits:
        if (a, b) in used:
            continue
        nodes, far = g.reach(a, b, area, BRANCH_SEARCH_M)
        same = [(c, d) for c, d in exits if d in nodes]
        used.update(same)
        if far < BRANCH_MIN_M:
            continue
        lines.append(follow(g, a, b, first_ref(g, a, b), area) if "stops" in START else walk_line(g, a, b, area))
    # Two exits that run side by side and meet beyond the station are one line:
    # keep the one with the most track in use.
    def in_use(path):
        return sum(g.length(p, q) for p, q in zip(path, path[1:])
                   if g.edge[frozenset((p, q))]["tags"]["railway"] == "rail")
    # A followed line (`stops`) may end on another's track, as SM-26 comes
    # back onto SM-D at Alto Verde: only the track before its end counts.
    inner = (lambda p: set(p[2:-1])) if "stops" in START else (lambda p: set(p[2:]))
    kept = []
    for path, how in sorted(lines, key=lambda l: -in_use(l[0])):
        if not any(inner(path) & inner(k) for k, _ in kept):
            kept.append((path, how))
    lines = [(path, how, START["name"]) for path, how in kept]
    # Lines followed on from a stop where one of the yard's lines ends
    # (`onward`): each from its track nearest that stop, away from it.
    for ref in START.get("onward", ()):
        ends = [path[-1] for path, how, _ in lines if how == "junction"]
        on = [n for e, w in g.edge.items() if w["tags"].get("ref") == ref for n in e]
        end, a = min(((e, n) for e in ends for n in on), key=lambda t: metres(g.pos[t[0]], g.pos[t[1]]))
        bs = [m for m in g.adj[a] if g.edge[frozenset((a, m))]["tags"].get("ref") == ref]
        b = max(bs, key=lambda m: g.reach(a, m, {a}, BRANCH_SEARCH_M)[1])
        lines.append((*follow(g, a, b, ref, area | {end}), nearest_station(g, g.pos[end])))

    feats, rows = [], []
    for path, how, start in lines:
        pts = [g.pos[n] for n in path]
        segs = [g.edge[frozenset((p, q))] for p, q in zip(path, path[1:])]
        by = collections.Counter()
        for (p, q), w in zip(zip(path, path[1:]), segs):
            by[w["tags"]["railway"]] += g.length(p, q)
        names = collections.Counter()
        for (p, q), w in zip(zip(path, path[1:]), segs):
            t = w["tags"]
            names[(t.get("ref") or t.get("disused:ref") or "", t.get("name") or t.get("disused:name") or "")] += g.length(p, q)
        (ref, name), _ = names.most_common(1)[0]
        gauges = {w["tags"].get("gauge") for w in segs} - {None}
        on = []
        for s in g.stations:
            sp = (s["lon"], s["lat"])
            k, d = off_line(sp, pts)
            if metres(sp, origin) > STATION_AREA_M and d <= STATION_SNAP_M:
                on.append((k, metres(pts[0], sp), s["tags"].get("name")))
        on = [name for *_, name in sorted(on)]
        end = pts[-1]
        end_name = nearest_station(g, end)
        total = sum(by.values())
        kept = simplify(pts, SIMPLIFY_M)
        rows.append({"from": start, "ref": ref, "name": name, "km": round(total / 1000, 1),
                     "rail_km": round(by["rail"] / 1000, 1), "disused_km": round(by["disused"] / 1000, 1),
                     **({"abandoned_km": round(by["abandoned"] / 1000, 1)} if by["abandoned"] else {}),
                     "gauge": "/".join(sorted(gauges)), "ends": how, "end_name": end_name,
                     "end": [round(end[0], 5), round(end[1], 5)], "stations": len(on),
                     "osm_points": len(pts), "points_at_50m": len(kept)})
        feats.append({"type": "Feature", "properties": dict(rows[-1], station_names=on),
                      "geometry": {"type": "LineString", "coordinates": [[round(x, 6), round(y, 6)] for x, y in pts]}})

    os.makedirs(outdir, exist_ok=True)
    json.dump({"type": "FeatureCollection", "features": feats},
              open(os.path.join(outdir, "lines.geojson"), "w"), ensure_ascii=False)
    for r in sorted(rows, key=lambda r: -r["km"]):
        print(json.dumps(r, ensure_ascii=False))
    picture(g, feats, data["box"], os.path.join(outdir, "lines.png"))


GAME_SIMPLIFY_M = 200      # Douglas-Peucker tolerance for the game's copy; retunable


def frame_of(start):
    """The yard's track tool's projection and the frame point that is the game's (0, 0)."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    frame = __import__(start["frame"])
    return frame.project, start.get("offset") or frame.OFFSET


def from_station(feats):
    """Each line's points from the yard's station: a line followed on from a
    stop (`onward`, its `from` another station) is drawn by way of the line
    that ends there, as the game draws every line from the station."""
    by_end = {f["properties"]["end_name"]: f for f in feats}
    out = []
    for f in feats:
        p, pts = f["properties"], f["geometry"]["coordinates"]
        if p["from"] in by_end:
            pts = by_end[p["from"]]["geometry"]["coordinates"] + pts
        out.append((p, pts))
    return out


def game(src):
    """The lines as a WORLD DATA block, in the game's metres."""
    project, OFFSET = frame_of(START)
    out = [f"      // The lines out of {START['name']} to their next junction (#52), for the Map's",
           "      // outermost step (#53). Generated by tools/rail_network.py game from",
           f"      // docs/reference/{os.path.basename(src)}: OSM, simplified to",
           f"      // {GAME_SIMPLIFY_M} m, in the yard's metres. `closed` lines had stopped by the",
           "      // game's years. Don't edit by hand.",
           "      const NETWORK_LINES = ["]
    for p, pts in from_station(json.load(open(src))["features"]):
        pts = simplify(pts, GAME_SIMPLIFY_M)
        xy = [project(lo, la) for lo, la in pts]
        xy = ", ".join(f"[{round(x - OFFSET[0])}, {round(y - OFFSET[1])}]" for x, y in xy)
        closed = ", closed: true" if p["ref"] in CLOSED else ""
        out.append(f'        {{ id: "{p["ref"]}", to: "{p["end_name"]}", km: {p["km"]}{closed},')
        out.append(f"          points: [{xy}] }},")
    out.append("      ];")
    print("\n".join(out))


def neighbours():
    """Each yard's view of the other yards' lines (#159), as a WORLD DATA block."""
    ref = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "docs", "reference")
    feats = {y: json.load(open(os.path.join(ref, f"rail-network-{y}.geojson")))["features"] for y in STARTS}
    # Yards are neighbours when a line of one ends at the other's station.
    joined = lambda a, b: any(f["properties"]["end_name"] == STARTS[b]["name"] for f in feats[a])
    out = ["  // Each yard's view of the other yards (#159): their stations and the lines",
           "  // out of them, for the Map's outermost step, drawn faintly under the",
           "  // yard's own lines with their destinations. In the viewing yard's metres;",
           "  // the other yard's line back to the viewing yard is left out, as the",
           "  // viewer's own line runs there. Generated by tools/rail_network.py",
           "  // neighbours from docs/reference/rail-network-<yard>.geojson, simplified to",
           f"  // {GAME_SIMPLIFY_M} m as each yard's own NETWORK_LINES. Don't edit by hand.",
           "  const NEIGHBOUR_LINES = {"]
    for viewer, v in STARTS.items():
        project, offset = frame_of(v)
        at = lambda lo, la: tuple(round(c - o) for c, o in zip(project(lo, la), offset))
        out.append(f"    {viewer}: [")
        for other, o in STARTS.items():
            if other == viewer or not (joined(viewer, other) or joined(other, viewer)):
                continue
            START.clear(); START.update(o)      # simplified in the other yard's own way
            sx, sy = at(o["lon"], o["lat"])
            out.append(f'      {{ yard: "{other}", station: {{ name: "{o["name"]}", x: {sx}, y: {sy} }}, lines: [')
            for p, pts in from_station(feats[other]):
                if p["end_name"] == v["name"]:
                    continue
                xy = ", ".join(f"[{x}, {y}]" for x, y in (at(lo, la) for lo, la in simplify(pts, GAME_SIMPLIFY_M)))
                closed = ", closed: true" if p["ref"] in CLOSED else ""
                out.append(f'        {{ id: "{p["ref"]}", to: "{p["end_name"]}", km: {p["km"]}{closed},')
                out.append(f"          points: [{xy}] }},")
            out.append("      ] },")
        out.append("    ],")
    out.append("  };")
    print("\n".join(out))


def picture(g, feats, box, out):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    fig, ax = plt.subplots(figsize=(9, 8), dpi=110)
    for key, w in g.edge.items():
        a, b = tuple(key)
        style = "-" if w["tags"]["railway"] == "rail" else ":"
        ax.plot([g.pos[a][0], g.pos[b][0]], [g.pos[a][1], g.pos[b][1]], style, color="#bbb", lw=0.6)
    colors = plt.get_cmap("tab10")
    for i, f in enumerate(feats):
        xs, ys = zip(*f["geometry"]["coordinates"])
        p = f["properties"]
        lifted = p.get("abandoned_km", 0) > p["km"] / 2
        ax.plot(xs, ys, "--" if lifted else "-", color=colors(i % 10), lw=2.2, label=f'{p["ref"] or "—"} {p["name"]} · {p["from"]} → {p["end_name"]} · {p["km"]} km' + (" · lifted" if lifted else ""))
        ax.plot(xs[-1], ys[-1], "o", color=colors(i % 10))
        ax.annotate(p["end_name"], (xs[-1], ys[-1]), fontsize=8, xytext=(4, 4), textcoords="offset points")
    ax.plot(START["lon"], START["lat"], "s", color="k")
    ax.annotate(START["name"], (START["lon"], START["lat"]), fontsize=10, weight="bold", xytext=(5, -12), textcoords="offset points")
    ax.set_aspect(1 / math.cos(math.radians(START["lat"])))
    xs = [x for f in feats for x, _ in f["geometry"]["coordinates"]]
    ys = [y for f in feats for _, y in f["geometry"]["coordinates"]]
    ax.set_xlim(min(xs) - 0.3, max(xs) + 0.3); ax.set_ylim(min(ys) - 0.3, max(ys) + 0.3)
    ax.legend(loc="lower left", fontsize=7)
    ax.set_title(f"Lines out of {START['name']} to their next junction · OSM rail (solid), disused or lifted (dotted)\n© OpenStreetMap contributors, ODbL", fontsize=9)
    fig.tight_layout(); fig.savefig(out)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    e = sub.add_parser("extract"); e.add_argument("pbf"); e.add_argument("out")
    w = sub.add_parser("walk"); w.add_argument("network"); w.add_argument("outdir")
    gm = sub.add_parser("game"); gm.add_argument("geojson")
    sub.add_parser("neighbours")
    ap.add_argument("--yard", choices=STARTS, default="junin", help="the station to start from (default junin)")
    a = ap.parse_args()
    START.clear(); START.update(STARTS[a.yard])
    if a.cmd == "extract": extract(a.pbf, a.out)
    elif a.cmd == "walk": walk(a.network, a.outdir)
    elif a.cmd == "neighbours": neighbours()
    else: game(a.geojson)
