#!/usr/bin/env python3
"""Rufino's east end as game track: WORLD DATA's NODES, SEGMENTS, SWITCHES and MAP_EDGES.

Content tool for #144, not part of the game. Reads a saved OpenStreetMap
export of Rufino yard (railway ways, with their nodes) and prints
JavaScript to paste into Rufino's entry in WORLD DATA's YARDS, replacing
everything from `const NODES` to the end of `const MAP_EDGES`. The method
is in docs/reference/rufino-yard.md. It lays track the way
tools/junin_east.py does, with that tool's functions and settings; only the
frame, the slice and the names are Rufino's.

Needs only the standard library.

  python3 tools/rufino_east.py rufino-2026-12-19.osm > east.js
"""
import collections, math, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import junin_east as J  # noqa: E402
import xml.etree.ElementTree as ET  # noqa: E402

# The frame: turned so the main line runs along x, eastward; y is to its right.
STATION = (-62.7108153, -34.2607679)  # lon, lat of OSM's station node, the origin
ALPHA = math.radians(14)              # the yard's bearing, south of east (104°)
X_WEST, X_EAST = -230, 1450           # m along, where the map is cut (Tom, 2026-12-14, #144)
ROOT_AT = (451, -39)                  # near the ladder's last switch (R13), where the slice starts
OFFSET = (0, -31.95)                  # frame point that becomes the game's (0, 0): the main line abreast of the station

# Names. Switches are R1 to R19 from west to east. Ways and the ends of
# track are OSM's; the names are the game's.
YARD_WAYS = ["1001299486", "216827364", "1001299493", "385908691",  # yard tracks 1 to 7, from the main
             "1001299491", "385908692", "1001299490"]
LADDER_WAY = "385908692"              # track 6 runs on east as the ladder
YARD_BODY = 100                       # m along; a yard track's piece crosses here
WAY_NAMES = {"1001299492": "yard8", "1001299484": "siding", "216822186": "s1", "216822185": "s2"}  # to their ends
LINK_NAMES = {"1290166831": "sm9Siding", "1001299483": "crossover"}
REF_NAMES = {"SM-C": "main", "SM-9": "sm9", "SM-10": "sm10"}
TRACK7_WEST = "216827370"             # track 7 west of R4 is OSM's diagonal, whose east part is C's spur
DEPOT_LEAD_SWITCHES = {"R1", "R2", "R3"}
SPUR_C_END = "11962179917"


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
        if tags.get("railway") != "rail": continue
        nds = [nd.get("ref") for nd in w.iter("nd")]
        for a, b in zip(nds, nds[1:]):
            adj[a].add(b); adj[b].add(a)
            way[frozenset((a, b))] = (w.get("id"), tags.get("ref", ""))
    return P, adj, way


def slice_graph(P, adj, way):
    """Every track joined to the ladder between the cuts; a track crossing a cut ends there."""
    root = min(adj, key=lambda n: math.dist(P[n], ROOT_AT))
    G, seen, todo = collections.defaultdict(set), {root}, [root]
    while todo:
        n = todo.pop()
        for m in sorted(adj[n]):
            x = P[m][0]
            if not X_WEST <= x <= X_EAST:
                X = X_WEST if x < X_WEST else X_EAST
                a, b = P[n], P[m]; f = (X - a[0]) / (b[0] - a[0])
                cut = "cut%s_%s" % (n, m); P[cut] = (X, a[1] + (b[1] - a[1]) * f)
                G[n].add(cut); G[cut].add(n); way[frozenset((n, cut))] = way[frozenset((n, m))]
                continue
            G[n].add(m); G[m].add(n)
            if m not in seen: seen.add(m); todo.append(m)
    return G


def name_edge(e, way, swn, P):
    ws = [way[frozenset((a, b))] for a, b in zip(e, e[1:])]
    ids, refs = {w[0] for w in ws}, {w[1] for w in ws} - {""}
    ends = {swn.get(e[0]), swn.get(e[-1])}
    if refs: return REF_NAMES[refs.pop()]
    if len(ids) == 1 and next(iter(ids)) in LINK_NAMES: return LINK_NAMES[next(iter(ids))]
    if e[-1] == SPUR_C_END or e[0] == SPUR_C_END: return "spurC"
    if ids == {TRACK7_WEST}:
        return "depotLead" if ends <= DEPOT_LEAD_SWITCHES | {None} else "yard7"
    across = min(P[n][0] for n in e) < YARD_BODY < max(P[n][0] for n in e)
    for i, w in enumerate(YARD_WAYS):
        if ids == {w} and across and not (w == LADDER_WAY and ends - {"R3", "R5"}):
            return "yard%d" % (i + 1)
    for w, nm in WAY_NAMES.items():
        if ids == {w} and None in ends: return nm
    return "".join(sorted(ends - {None}, key=lambda s: int(s[1:])))  # the ladder: e.g. R5R7


def main():
    P, adj, way = read(sys.argv[1])
    G = slice_graph(P, adj, way)
    key, edges = J.chains(G)
    sw = J.switches(G, P, key, edges)
    swn = {s: "R%d" % (i + 1) for i, s in enumerate(sorted(sw, key=lambda s: P[s][0]))}
    east_end = max((k for k in key if len(G[k]) == 1), key=lambda k: (P[k][0], P[k][1]))  # the main's east cut
    order, todo = {east_end: 0}, [east_end]          # distance from the main's east cut, in links
    while todo:
        n = todo.pop(0)
        for m in sorted(G[n], key=lambda z: P[z]):
            if m not in order: order[m] = order[n] + 1; todo.append(m)
    edges = [e if order[e[0]] < order[e[-1]] else e[::-1] for e in edges]
    names = [name_edge(e, way, swn, P) for e in edges]
    pieces, moved = J.lay(P, sw, edges, order)
    print("Switches moved out (switch, metres):", [(swn[s], d) for s, d in moved], file=sys.stderr)

    def k(p): return (round(p[0] - OFFSET[0], 2), round(p[1] - OFFSET[1], 2))
    node_at = {k(P[s]): n for s, n in swn.items()}
    end_names = {}
    for e, nm in zip(edges, names):
        for n in (e[0], e[-1]):
            if len(G[n]) == 1:
                if nm in ("main", "s1", "s2") or nm.startswith("yard") or nm in ("depotLead", "siding", "spurC", "sm10", "sm9"):
                    end = nm + ("West" if nm == "main" and P[n][0] < 0 else "East" if nm == "main" else "") + "End"
                    assert end not in end_names.values(), end
                    end_names[n] = end; node_at[k(P[n])] = end
    # A track's pieces are numbered from west to east.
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
    edge_nodes = ["mainWestEnd", "mainEastEnd", "sm10End", "sm9End"]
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
    # Indented for Rufino's entry in WORLD DATA's YARDS (#22).
    print("\n".join("      " + l if l else l for l in out))


if __name__ == "__main__":
    main()
