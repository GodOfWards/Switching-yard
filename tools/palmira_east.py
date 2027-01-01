#!/usr/bin/env python3
"""Palmira's east end as game track: WORLD DATA's NODES, SEGMENTS, SWITCHES and MAP_EDGES.

Content tool for #243 (the build of #336's design), not part of the game.
Reads the saved OpenStreetMap export of Palmira (railway ways, with their
nodes) and prints JavaScript to paste into Palmira's entry in WORLD DATA's
YARDS, replacing everything from `const NODES` to the end of
`const MAP_EDGES`. The method is in docs/reference/palmira-yard.md
("How the east end became game track"). It lays track the way
tools/junin_east.py does, with that tool's functions and settings; the
frame, the slice, the names, the two branches put back from OSM's
lifecycle tags, the invented east crossover and the invented South Yard
are Palmira's.

Needs only the standard library.

  python3 tools/palmira_east.py palmira-2026-12-28.osm > east.js
"""
import collections, math, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import junin_east as J  # noqa: E402
import xml.etree.ElementTree as ET  # noqa: E402

# The frame: turned so the main line runs along x, eastward; y is to its right.
STATION = (-68.5621417, -33.0473632)  # lon, lat of OSM's station node
ALPHA = math.radians(32.4)            # the main line's bearing, south of east (122.4°): levels it to 0.02°
X_WEST, X_EAST = -100, 2450           # m along, where the map is cut (Tom, 2026-12-30, #336)
MAIN_WEST = -350                      # m; where the two mains are cut instead, 250 m further west, so a
                                      # through train stopped at the station stands on the map (Tom,
                                      # 2027-01-01, #385); no switch lies on them there
NORTH_CUT = (-225, 760)               # north of y = -225, west of x = 760: the balloon loop and the four
                                      # tracks beyond it, left out (#336); a track cut off there is dropped
ROOT_AT = (1298, -19)                 # where the yard's lead joins track 1, where the slice starts

# Ways. Names are the game's (implementation choices, retunable); ways
# are OSM's. North Yard tracks are numbered from the main-line side.
LEFT_OUT_WAYS = {"1597653191"}        # a 21 m stub of spur into the depot area, at the west cut
SOUTH_MAIN = {"1178513911", "1178513917", "1597904261", "1597904264", "451264408"}  # the main beside the platform
# Abandoned or razed in OSM, laid as open (Tom, 2026-12-30, #336): SM-26's
# abandoned 182 m and its razed route on south (ways 1597722197, 279426476,
# 176128684), and SM-27's abandoned way.
BRANCHES = {"SM-26": "sm26", "SM-27": "sm27"}
SM26_CONTINUES = {"1597722200"}       # the yard track SM-26 runs on from, to the south lead
SOUTH_CUT = 175                       # m; where SM-26's razed route leaves the map, south of the fan
# Each rule: OSM way, the x range the edge's middle lies in, the track's name.
INF = float("inf")
RULES = [
    ("1189992860", -INF, 1298, "yard1"), ("1189992860", 1298, INF, "lead"),
    ("1597544991", -INF, 795, "yard2"),  ("1597544991", 795, INF, "lead"),
    ("1597545018", -INF, INF, "yard3"),  ("1597545017", -INF, INF, "yard4"),
    ("123122615", -INF, 599, "yard5"),
    ("1597653222", -40, 646, "yard6"),   ("1597653223", -INF, INF, "yard7"),
    ("123122632", 37, 694, "yard8"),     ("123122632", -INF, 37, "westLadder"),
    ("242088425", -INF, INF, "yard9"),   ("123122588", -INF, INF, "yard10"),
    ("123122596", -INF, INF, "yard11"),  ("123122630", -INF, 390, "yard12"),
    ("1597653218", -INF, INF, "yard13"), ("1597653219", -INF, INF, "yard14"),
    ("123122623", -INF, INF, "depotLead"), ("1597653180", -INF, INF, "depotSpur"),
    ("1597544992", -INF, 1141, "spurLead"), ("1597544992", 1141, INF, "d1"),
    ("123122601", -INF, INF, "d2"),
    ("1189992855", -INF, 97, "dock"),    ("1189992855", 97, INF, "l1"), ("1189992856", -INF, INF, "l1"),
    ("123122619", 465, INF, "southLead"),
    ("1189992859", -INF, INF, "crossover"),
    ("1189992858", -INF, INF, "l2"),     ("1189992857", -INF, INF, "l3"),
    ("1597904269", -INF, INF, "l4"),     ("1597904270", -INF, INF, "l5"),
    ("1597722201", -INF, INF, "f1"),     ("1597904272", -INF, INF, "f2"),
    ("1597904271", -INF, INF, "f3"),     ("123122611", 1125, INF, "f4"),
    ("1597904282", -INF, INF, "f5"),     ("1597904281", -INF, INF, "f6"),
    ("1597904280", -INF, INF, "f7"),     ("1597904279", -INF, INF, "f8"),
    ("1597904278", -INF, INF, "f9"),     ("1597904277", -INF, INF, "f10"),
    ("123122606", 1313, INF, "f11"),     ("1597904273", -INF, INF, "f12"),
    ("123122603", 1028, INF, "f13"),     ("1597904274", 1067, INF, "f14"),
    ("1597904275", 1103, INF, "f15"),    ("1597904276", -INF, INF, "f16"),
]
# The east-end spurs north of the spurs' lead, besides D1 and D2: E1 to E6,
# from the lead outward (by where they cross x = SPURS_AT).
SPUR_WAYS = {"1597544993", "1597544994", "1597904284", "1597904286", "1597904287", "1597909040"}
SPURS_AT = 1250

# The South Yard: invented (Tom, 2026-12-30, #336), on the strip where the
# 1985 caption's Playa Sur most likely stood (docs/reference/palmira-yard.md,
# section 3). Drawn to FA practice: four tracks 5 m apart north of the main,
# S1 nearest it, each end a ladder of 1-in-6 turnouts 30 m apart. At the west
# it leaves the lead short of the lead's own junction with the main, so moves
# between the two yards stay off the main; at the east it joins the main
# 32 m short of SM-27's junction. Retunable.
NORTH_MAIN_EAST = {"1178513913", "1597904263"}   # the north main's ways east of the crossover
EVEN_FROM = 1600                      # m; east of here the north main is laid MAINS_APART north of the south main
MAINS_APART = 4.5                     # m between the mains' centres, as Junín's yard tracks (analogue)
# The east crossover: invented (#336 review; Tom can overrule it there). A
# train from the east runs on the south main (left-hand running, RITO art.
# 248: #335's findings), and the South Yard joins only the north main, so
# this crossover, facing a westbound train, takes it over to the north main
# short of SM-27 and P68, as today's crossover west of the South Yard does
# for the North Yard. Drawn to FA practice like that one, about 75 m long
# for the mains' 4.5 m; clear of SM-27's switch and of the shunting-limit
# boards at the east cut, with room for a loco and a few cars between P71
# and the board. Retunable.
EAST_CROSSOVER = dict(north_x=2215, south_x=2290)
SOUTH_YARD = dict(
    lead_x=1440,          # m; its switch on the lead, where the lead starts to curve into the main
    approach_x=1500,      # m; the approach reaches S1's line here
    west_x=1540,          # m; the west ladder's first switch, on S1
    east_x=2070,          # m; the east ladder's last switch, short of S1
    main_x=2130,          # m; its switch on the main
    s1_off=10,            # m north of the main for S1
    spacing=5, ladder=30, slope=6, tracks=4,
    body=45,              # m from a ladder's switch to where its track runs straight

)

def project(lon, lat):
    e = (lon - STATION[0]) * 111320 * math.cos(math.radians(STATION[1]))
    n = (lat - STATION[1]) * 110540
    return (e * math.cos(ALPHA) - n * math.sin(ALPHA), -(e * math.sin(ALPHA) + n * math.cos(ALPHA)))


def read(path):
    root = ET.parse(path).getroot()
    P = {n.get("id"): project(float(n.get("lon")), float(n.get("lat"))) for n in root.iter("node")}
    adj, way = collections.defaultdict(set), {}
    for w in root.iter("way"):
        tags = {t.get("k"): t.get("v") for t in w.iter("tag")}
        if w.get("id") in LEFT_OUT_WAYS: continue
        gone = tags.get("railway") in ("abandoned", "razed") or "razed:railway" in tags or "abandoned:railway" in tags
        if tags.get("railway") != "rail" and not (gone and tags.get("ref") in BRANCHES): continue
        nds = [nd.get("ref") for nd in w.iter("nd")]
        for a, b in zip(nds, nds[1:]):
            adj[a].add(b); adj[b].add(a)
            way[frozenset((a, b))] = (w.get("id"), tags.get("ref", ""))
    return P, adj, way


def slice_graph(P, adj, way):
    """Every track joined to the lead between the cuts; a track crossing the
    west or east cut ends there, and one crossing the north cut is dropped
    back to its switch."""
    root = min(adj, key=lambda n: math.dist(P[n], ROOT_AT))
    G, seen, todo, dropped = collections.defaultdict(set), {root}, [root], set()
    while todo:
        n = todo.pop()
        for m in sorted(adj[n]):
            x, y = P[m]
            if y < NORTH_CUT[0] and x < NORTH_CUT[1]:
                dropped.add(n); continue
            w = way[frozenset((n, m))]
            west = MAIN_WEST if w[1] == "SM-D" else X_WEST     # the mains run on further west (#385)
            if not west <= x <= X_EAST or y > SOUTH_CUT:
                a, b = P[n], P[m]
                if y > SOUTH_CUT: f = (SOUTH_CUT - a[1]) / (b[1] - a[1])
                else: f = ((west if x < west else X_EAST) - a[0]) / (b[0] - a[0])
                cut = "cut%s_%s" % (n, m); P[cut] = (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)
                G[n].add(cut); G[cut].add(n); way[frozenset((n, cut))] = way[frozenset((n, m))]
                continue
            G[n].add(m); G[m].add(n)
            if m not in seen: seen.add(m); todo.append(m)
    todo = [n for n in dropped if len(G[n]) == 1]
    while todo:
        n = todo.pop()
        if len(G[n]) != 1: continue
        (m,) = G[n]; G[m].discard(n); del G[n]
        if len(G[m]) == 1 and not m.startswith("cut"): todo.append(m)
    return G, root


def split_at(P, G, way, track_ways, x, name):
    """A new node `name` where one of OSM's ways `track_ways` crosses x."""
    for a in list(G):
        for b in list(G[a]):
            if way.get(frozenset((a, b)), ("",))[0] in track_ways and P[a][0] < x < P[b][0]:
                f = (x - P[a][0]) / (P[b][0] - P[a][0])
                P[name] = (x, P[a][1] + (P[b][1] - P[a][1]) * f)
                G[a].discard(b); G[b].discard(a)
                for n in (a, b): G[n].add(name); G[name].add(n); way[frozenset((n, name))] = way[frozenset((a, b))]
                return P[name]
    raise SystemExit("ways %s don't cross x = %s" % (track_ways, x))


def link(G, way, P, pts, track):
    """Synthetic track through the named points, in order."""
    for a, b in zip(pts, pts[1:]):
        G[a].add(b); G[b].add(a); way[frozenset((a, b))] = ("synthetic", track)


def even_mains(P, G, way):
    """OSM's north main east of the crossover has few nodes and comes within
    2.5 m of the south main; it is laid MAINS_APART north of it there."""
    south = sorted({P[n] for a in G for n in (a,) for b in G[a] if way[frozenset((a, b))][0] in SOUTH_MAIN})
    for n in G:
        if P[n][0] > EVEN_FROM and any(way[frozenset((n, m))][0] in NORTH_MAIN_EAST for m in G[n]):
            P[n] = (P[n][0], y_at(south, P[n][0]) - MAINS_APART)


def south_yard(P, G, way):
    """The invented South Yard (SOUTH_YARD above), added to the graph. Each
    track's switch on a ladder stands the turnout's rise short of the
    track's line, so the track comes straight off its curve; its body runs
    on from points `body` m from either end."""
    sy = SOUTH_YARD
    split_at(P, G, way, {"1189992860"}, sy["lead_x"], "syLead")
    split_at(P, G, way, NORTH_MAIN_EAST, sy["main_x"], "syMain")
    main_y = y_at(sorted(P[n] for n in G if any(way[frozenset((n, m))][1] == "SM-D" and way[frozenset((n, m))][0] not in SOUTH_MAIN
                                                for m in G[n])), sy["west_x"])
    ys = [main_y - sy["s1_off"] - i * sy["spacing"] for i in range(sy["tracks"])]
    angle = math.atan(1 / sy["slope"])
    rise = J.TURNOUT_RADIUS * (1 - math.cos(angle))
    P["syApproach"] = (sy["approach_x"], ys[0])
    link(G, way, P, ["syLead", "syApproach"], "syApproach")
    west, east, n = [], [], sy["tracks"]
    corner = (n - 2) * sy["ladder"] + (sy["spacing"] + rise) * sy["slope"]   # where the last track meets the diagonal's line
    for i in range(n):
        w, e = "syW%d" % (i + 1), "syE%d" % (i + 1)
        if i == n - 1:                              # a corner on the diagonal, not a switch
            P[w], P[e] = (sy["west_x"] + corner, ys[i]), (sy["east_x"] - corner, ys[i])
        else:                                       # S1 runs straight on from the approach at the west
            P[w] = (sy["west_x"] + i * sy["ladder"], ys[i] + (rise if i else 0))
            P[e] = (sy["east_x"] - i * sy["ladder"], ys[i] + rise)
        P[w + "b"] = (P[w][0] + sy["body"], ys[i]); P[e + "b"] = (P[e][0] - sy["body"], ys[i])
        link(G, way, P, [w, w + "b", e + "b", e], "s%d" % (i + 1))
        west.append(w); east.append(e)
    link(G, way, P, ["syApproach"] + west, "syWest")
    link(G, way, P, east[::-1] + ["syMain"], "syEast")


def east_crossover(P, G, way):
    """The invented crossover east of SM-27 (EAST_CROSSOVER above)."""
    split_at(P, G, way, NORTH_MAIN_EAST, EAST_CROSSOVER["north_x"], "xoNorth")
    split_at(P, G, way, SOUTH_MAIN, EAST_CROSSOVER["south_x"], "xoSouth")
    link(G, way, P, ["xoNorth", "xoSouth"], "eastCrossover")


def name_edge(e, way, P):
    ws = [way[frozenset((a, b))] for a, b in zip(e, e[1:])]
    ids, refs = {w[0] for w in ws}, {w[1] for w in ws} - {""}
    if "synthetic" in ids:
        tracks = [r for r in refs if r[0] == "s" and r[1:].isdigit()] or [r for r in refs if r in ("syApproach", "eastCrossover")]
        return tracks[0] if tracks else None
    if ids & SOUTH_MAIN: return "southMain"
    if "SM-D" in refs: return "main"
    for ref, nm in BRANCHES.items():
        if ref in refs: return nm
    if ids <= SM26_CONTINUES: return "sm26"
    if ids & SPUR_WAYS: return "spurE"            # numbered below
    mid = (P[e[0]][0] + P[e[-1]][0]) / 2
    for w, lo, hi, nm in RULES:
        if w in ids and lo <= mid < hi: return nm
    return None                                   # a link in a ladder: named by its switches


def y_at(pts, x):
    for a, b in zip(pts, pts[1:]):
        if min(a[0], b[0]) <= x <= max(a[0], b[0]) and a[0] != b[0]:
            return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])
    return None


def main():
    P, adj, way = read(sys.argv[1])
    G, root = slice_graph(P, adj, way)
    even_mains(P, G, way)
    south_yard(P, G, way)
    east_crossover(P, G, way)
    key, edges = J.chains(G)
    sw = J.switches(G, P, key, edges)
    assert all(len(G[k]) <= 3 for k in key), "a node joins more than three tracks"
    swn = {s: "P%d" % (i + 1) for i, s in enumerate(sorted(sw, key=lambda s: (P[s][0], P[s][1])))}
    # The main's east cut: the north one of the two mains' ends there.
    east_end = min((k for k in key if len(G[k]) == 1 and P[k][0] > X_EAST - 1 and abs(P[k][1]) < 20), key=lambda k: P[k][1])
    order, todo = {east_end: 0}, [east_end]          # distance from the main's east cut, in links
    while todo:
        n = todo.pop(0)
        for m in sorted(G[n], key=lambda z: P[z]):
            if m not in order: order[m] = order[n] + 1; todo.append(m)
    edges = [e if order[e[0]] < order[e[-1]] else e[::-1] for e in edges]
    names = [name_edge(e, way, P) for e in edges]
    # The spurs E1 to E6, from the lead outward where they cross SPURS_AT.
    spur_edges = sorted((i for i, nm in enumerate(names) if nm == "spurE" and len(G[edges[i][-1]]) == 1 or
                         nm == "spurE" and len(G[edges[i][0]]) == 1), key=lambda i: -y_at([P[n] for n in edges[i]], SPURS_AT))
    for j, i in enumerate(spur_edges): names[i] = "e%d" % (j + 1)
    for i, nm in enumerate(names):
        if nm is None or nm == "spurE":
            ends = [swn[n] for n in (edges[i][0], edges[i][-1]) if n in swn]
            names[i] = "".join(sorted(ends, key=lambda s: int(s[1:])))
    pieces, moved = J.lay(P, sw, edges, order)
    print("Switches moved out (switch, metres):", [(swn[s], d) for s, d in moved], file=sys.stderr)

    # The game's (0, 0): the south main, beside the platform, abreast of the station building.
    south = sorted((P[n] for i, e in enumerate(edges) if names[i] == "southMain" for n in e), key=lambda p: p[0])
    offset = (0, y_at(south, 0))
    print("Origin: the south main at frame y %.2f" % offset[1], file=sys.stderr)

    def k(p): return (round(p[0] - offset[0], 2), round(p[1] - offset[1], 2))
    node_at = {k(P[s]): n for s, n in swn.items()}
    for e, nm in zip(edges, names):
        for n in (e[0], e[-1]):
            if len(G[n]) == 1:
                end = nm + ("West" if nm in ("main", "southMain") and P[n][0] < 0 else "East" if nm in ("main", "southMain") else "") + "End"
                assert end not in node_at.values(), end
                node_at[k(P[n])] = end
    by_name = collections.defaultdict(list)
    for p in pieces:
        a, b = p[1], p[2]
        if a[0] > b[0]: p = (p[0], b, a, -p[3])      # every piece runs west to east
        by_name[names[p[0]]].append(p)
    segs = {}
    for nm, ps in by_name.items():
        ps.sort(key=lambda p: p[1][0] + p[2][0])
        for j, (ei, a, b, r) in enumerate(ps):
            sid = nm if len(ps) == 1 else "%s_%d" % (nm, j + 1)
            for kk, label in ((k(a), j), (k(b), j + 1)):
                node_at.setdefault(kk, "%sBend%d" % (nm, label))
            segs[sid] = dict(a=node_at[k(a)], b=node_at[k(b)], r=round(r, 1), edge=ei)
    nodes = {v: kk for kk, v in node_at.items()}
    assert len(nodes) == len(node_at), "two places share a node name"
    first = {}
    for sid, sg in segs.items(): first.setdefault(sid.split("_")[0], min(P[n][0] for n in edges[sg["edge"]]))
    segs = dict(sorted(segs.items(), key=lambda kv: (first[kv[0].split("_")[0]], int(kv[0].split("_")[1]) if "_" in kv[0] else 0)))

    def seg_toward(s, nb):
        for sid, sg in segs.items():
            e = edges[sg["edge"]]
            if swn[s] in (sg["a"], sg["b"]) and ((e[0] == s and e[1] == nb) or (e[-1] == s and e[-2] == nb)):
                return sid
    sws = {swn[s]: dict(trunk=seg_toward(s, v["trunk"]), legs=[seg_toward(s, x) for x in v["legs"]],
                        normal=seg_toward(s, v["straight"])) for s, v in sw.items()}
    # Track 2 runs on west toward the depot and the main, as it really does:
    # the crude comes and goes by it (#381).
    edge_nodes = ["mainWestEnd", "mainEastEnd", "southMainWestEnd", "southMainEastEnd", "sm26End", "sm27End", "yard2End"]
    assert all(n in nodes for n in edge_nodes), [n for n in edge_nodes if n not in nodes]

    out = ["const NODES = {"]
    w = max(map(len, nodes)) + 2
    out += ["  %s{ x: %s, y: %s }," % ((kk + ":").ljust(w), x, y) for kk, (x, y) in sorted(nodes.items(), key=lambda kv: (kv[1][0], kv[1][1]))]
    out += ["};", "const SEGMENTS = {"]
    w = max(map(len, segs)) + 2
    out += ['  %s{ a: "%s", b: "%s"%s },' % ((kk + ":").ljust(w), s["a"], s["b"], ", r: %s" % s["r"] if s["r"] else "")
            for kk, s in segs.items()]
    out += ["};", "const SWITCHES = {"]
    out += ['  %s{ trunk: "%s", legs: ["%s", "%s"], normal: "%s" },' % ((kk + ":").ljust(5), s["trunk"], *s["legs"], s["normal"])
            for kk, s in sorted(sws.items(), key=lambda kv: int(kv[0][1:]))]
    out += ["};",
            "// Ends of track where the line runs on beyond the map: no buffer stop.",
            "const MAP_EDGES = [" + ", ".join('"%s"' % n for n in edge_nodes) + "];"]
    # Indented for Palmira's entry in WORLD DATA's YARDS (#22).
    print("\n".join("      " + l if l else l for l in out))


if __name__ == "__main__":
    main()
