#!/usr/bin/env python3
"""
Frankfurt World 2.0 – packt amtliche Geobasisdaten (HVBG, § 18 HVGG: freie Nutzung ohne Bedingungen) zu einer kompakten Stadtdatei.

  python3 -I scripts/world/pack_world.py --lod2 <ordner mit *.gml> --alkis <alkis.xml> --cache <arbeitsordner> --out public/world/frankfurt-stadt.bin

Quellen (Downloadcenter „Geodaten online“, https://gds.hessen.de, siehe references/frankfurt-world-2/sources.md):
- 3D-Gebäudemodelle LoD2, Kreisfreie Stadt Frankfurt (Stand 26.06.2026): Frankfurt Bezirk 1, 9–33, Bockenheim, Main
- ALKIS Bestandsdatenausgabe Grundriss, Frankfurt am Main (Stand 03.12.2026): Straßen, Wege, Plätze, Grün, Bahn, Gewässer

Koordinaten der Ausgabe: Meter, x Osten, z Norden, Ursprung ETRS89/UTM32 (477277, 5550712) nahe der Mitte des Eisernen Stegs, y oben,
0 = Wasserspiegel des Mains (92,2 m NHN). Stadtebene einheitlich +5,6 m, Tiefkai +2,0 m (vereinfachtes Gelände, siehe sources.md).
Benötigt: numpy, shapely>=2, mapbox_earcut (nur zum Erzeugen der Datei, nicht beim Rendern).
"""
import argparse, glob, gzip, json, mmap, os, pickle, re, struct, sys, math
from multiprocessing import Pool
import numpy as np
import shapely
from shapely.geometry import Polygon, MultiPolygon, box, Point, LineString
from shapely.ops import unary_union
from shapely.strtree import STRtree
import mapbox_earcut as earcut

OX, OZ = 477277.0, 5550712.0
CITY, LOW = 5.6, 2.0
X0, X1, Z0, Z1 = -2900, 2500, -1700, 1900  # Bereich mit einzelnen Gebäuden
ap = argparse.ArgumentParser()
for k in ('lod2', 'alkis', 'cache', 'out'): ap.add_argument('--' + k)
A = ap.parse_args() if __name__ == '__main__' else None


# ---------------------------------------------------------------- Lesen
def read_gml(fn):
    t = open(fn, encoding='utf8').read(); out = []
    for m in re.finditer(r'<bldg:Building gml:id="([^"]+)">(.*?)</bldg:Building>', t, re.S):
        b = m.group(2); fn_ = re.search(r'<bldg:function>([^<]*)', b); roofs, ground = [], []
        for s in re.finditer(r'<bldg:(RoofSurface|GroundSurface)\b.*?</bldg:\1>', b, re.S):
            for p in re.finditer(r'<gml:Polygon\b.*?</gml:Polygon>', s.group(0), re.S):
                rings = []
                for r in re.finditer(r'<gml:posList[^>]*>([^<]*)', p.group(0)):
                    v = np.array(r.group(1).split(), float).reshape(-1, 3)[:-1]; v[:, 0] -= OX; v[:, 1] -= OZ; rings.append(v)
                (roofs if s.group(1) == 'RoofSurface' else ground).append(rings)
        if roofs and ground: out.append((m.group(1), int((fn_.group(1) if fn_ else '0_0').split('_')[-1]), roofs, ground))
    return out


WANT = {b'AX_Strassenverkehr', b'AX_Weg', b'AX_Platz', b'AX_Bahnverkehr', b'AX_Fliessgewaesser', b'AX_Hafenbecken', b'AX_StehendesGewaesser',
        b'AX_SportFreizeitUndErholungsflaeche', b'AX_Wald', b'AX_Gehoelz', b'AX_Friedhof', b'AX_Schiffsverkehr'}


def ring(x):
    pts = []
    for m in re.finditer(rb'<gml:posList[^>]*>([^<]*)', x):
        v = list(map(float, m.group(1).split()))
        for i in range(0, len(v) - 1, 2):
            p = (v[i] - OX, v[i + 1] - OZ)
            if not pts or pts[-1] != p: pts.append(p)
    return pts


def read_alkis(job):
    fn, a, b = job; out = []; rx = re.compile(rb'<adv:(AX_[A-Za-z]+) gml:id="')
    with open(fn, 'rb') as f:
        m = mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ); pos = a
        while True:
            q = rx.search(m, pos, min(b + 200, len(m)))
            if not q or q.start() >= b: break
            e = m.find(b'</adv:' + q.group(1) + b'>', q.end()); pos = e
            if q.group(1) not in WANT: continue
            s = m[q.start():e]
            for pp in re.finditer(rb'<gml:PolygonPatch>(.*?)</gml:PolygonPatch>', s, re.S):
                ex = ring(re.search(rb'<gml:exterior>(.*?)</gml:exterior>', pp.group(1), re.S).group(1))
                if len(ex) < 4 or not (X0 - 1100 < ex[0][0] < X1 + 1100 and Z0 - 900 < ex[0][1] < Z1 + 900): continue
                ho = [ring(h.group(1)) for h in re.finditer(rb'<gml:interior>(.*?)</gml:interior>', pp.group(1), re.S)]
                out.append((q.group(1).decode(), Polygon(ex, [h for h in ho if len(h) > 3])))
    return out


def cached(name, fn):
    p = os.path.join(A.cache, name)
    if os.path.exists(p): return pickle.load(open(p, 'rb'))
    d = fn(); pickle.dump(d, open(p, 'wb')); return d


def load():
    with Pool(4) as pool:
        def gml():
            seen = {}
            for r in pool.map(read_gml, sorted(glob.glob(A.lod2 + '/*.gml')), chunksize=1):
                for b in r: seen[b[0]] = b
            return list(seen.values())
        def alk():
            n = os.path.getsize(A.alkis); k = 24
            return [x for r in pool.map(read_alkis, [(A.alkis, n * i // k, n * (i + 1) // k) for i in range(k)], chunksize=1) for x in r]
        return cached('lod2.pkl', gml), cached('alkis.pkl', alk)


# ---------------------------------------------------------------- Landmarken: (Schlüssel, x, z, Radius, Mindesthöhe, 'ersetzt' = eigenes Modell)
LM = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'landmark-zuordnung.json')))


def simplify(v, tol):
    """Kollineare/fast kollineare Punkte einer 3D-Dachfläche entfernen (Höhe mitgeprüft)."""
    v = [tuple(p) for p in v]; changed = True
    while changed and len(v) > 3:
        changed = False
        for i in range(len(v)):
            a, b, c = np.array(v[i - 1]), np.array(v[i]), np.array(v[(i + 1) % len(v)]); ac = c - a; L = np.linalg.norm(ac)
            d = np.linalg.norm(b - a) if L < 1e-6 else np.linalg.norm(np.cross(ac, b - a)) / L
            if d < tol: v.pop(i); changed = True; break
    return v


def keyhole(rings):
    ex = [tuple(p) for p in rings[0]]
    for h in rings[1:]:
        h = [tuple(p) for p in h]
        if len(h) < 3: continue
        best = min(((math.dist(a[:2], b[:2]), i, j) for i, a in enumerate(ex) for j, b in enumerate(h)))
        _, i, j = best; ex = ex[:i + 1] + h[j:] + h[:j + 1] + ex[i:]
    return ex


def cls_of(f):
    if f in (3041, 3042, 3043, 3044, 3045, 3046, 3047, 3048): return 3
    if 3000 <= f < 4000: return 2
    if f in (2100, 2110, 2111, 2112, 2113, 2120, 2130, 2140, 2141, 2142, 2143) or 2500 <= f < 2800: return 4
    if 2460 <= f < 2470: return 5
    if 2000 <= f < 3000: return 1
    return 0


def main():
    lod, alk = load(); print('gelesen', len(lod), len(alk))
    B = []; dev = {}
    fl = unary_union([p if p.is_valid else p.buffer(0) for t, p in alk if t == 'AX_Fliessgewaesser']); fl = shapely.prepared.prep(max(fl.geoms, key=lambda g: g.area).buffer(-1))
    core = LineString([(-1500, -900), (-880, -480), (-300, -150), (0, 0), (600, -20), (1500, -80), (1750, -90)]).buffer(430).union(box(-1300, 0, 500, 900))
    for bid, f, roofs, ground in lod:
        g = ground[0][0]; cx, cz = g[:, 0].mean(), g[:, 1].mean()
        if not (X0 < cx < X1 and Z0 < cz < Z1): continue
        gp = Polygon(g[:, :2]).buffer(0)
        if fl.intersects(gp) and (fl.contains(Point(cx, cz)) or gp.length > 160): continue
        base = min(r[0][:, 2].min() for r in ground); top = max(r[0][:, 2].max() for r in roofs); h = top - base
        lm = 0; skip = False
        for k, l in enumerate(LM):
            if h >= l.get('minH', 0) and math.hypot(cx - l['x'], cz - l['z']) < l['r']:
                lm = k + 1; skip = l.get('ersetzt', False)
                if skip: dev.setdefault(l['id'], []).append((bid, round(h, 1), [[(round(p[0], 1), round(p[1], 1), round(p[2] - base, 1)) for p in r[0]] for r in roofs]))
                break
        if skip: continue
        inner = core.contains(Point(cx, cz)); area = abs(Polygon(g[:, :2]).area)
        if (h < 3.2 or area < 28) and not lm: continue
        if not inner and (area < 55 or h < 5): continue
        tol = 0.25 if inner or lm else 0.7
        P = []
        for r in roofs:
            v = keyhole(r) if len(r) > 1 and any(abs(Polygon(q[:, :2]).area) > 12 for q in r[1:]) else [tuple(p) for p in r[0]]
            v = simplify(v, tol)
            if len(v) < 3: continue
            a = Polygon([p[:2] for p in v]); 
            if abs(a.area) < (0.8 if inner else 3): continue
            s = sum((v[i][0] - v[i - 1][0]) * (v[i][1] + v[i - 1][1]) for i in range(len(v)))
            if s > 0: v = v[::-1]  # einheitlich gegen den Uhrzeigersinn (von oben, x rechts / z oben)
            if len(v) > 250: v = simplify(v, 1.2)[:250]
            P.append([(p[0], p[1], p[2] - base) for p in v])
        if P: B.append((cls_of(f), lm, 1 if inner else 0, P, h, area))
    # räumlich sortieren (Schlangenlinie über 100-m-Zellen) → kleine Differenzen, bessere Kompression
    def ordnung(b):
        p = b[3][0][0]; i = int((p[0] - X0) // 100); j = int((p[1] - Z0) // 100); return (i, j if i % 2 else -j)
    B.sort(key=ordnung)
    print('Gebäude', len(B), 'Flächen', sum(len(b[3]) for b in B), 'Punkte', sum(len(p) for b in B for p in b[3]))
    # Wände: Kanten, die von einem gleich hohen/höheren Nachbarn verdeckt sind, entfallen; teilweise verdeckte Kanten werden fensterlose Brandwände
    q = lambda p: (round(p[0] / 0.35), round(p[1] / 0.35))
    E = {}
    for bi, b in enumerate(B):
        for p in b[3]:
            for i in range(len(p)): E.setdefault((q(p[i]), q(p[(i + 1) % len(p)])), []).append((bi, min(p[i][2], p[(i + 1) % len(p)][2])))
    flags = []; nw = [0, 0, 0]
    for bi, b in enumerate(B):
        for p in b[3]:
            for i in range(len(p)):
                c, d = p[i], p[(i + 1) % len(p)]; o = E.get((q(d), q(c)), []); hh = max(c[2], d[2]); fl = 1
                for bj, hj in o:
                    if hj >= hh - 0.3: fl = 0; break
                    if hj > 2.5: fl = 2
                if math.dist(c[:2], d[:2]) < 0.05: fl = 0
                flags.append(fl); nw[fl] += 1
    print('Kanten ohne/Fassade/Brandwand', nw)
    def z(a, t=np.uint16):
        q = np.asarray(a, np.int64); q = np.where(q >= 0, q * 2, -q * 2 - 1); assert q.max() <= np.iinfo(t).max, 'Differenz zu groß'
        return q.astype(t)
    xs = np.array([round(v[0] * 10) for b in B for p in b[3] for v in p], np.int32); zs = np.array([round(v[1] * 10) for b in B for p in b[3] for v in p], np.int32)
    ys = np.array([round(v[2] * 10) for b in B for p in b[3] for v in p], np.int32)
    T = np.uint32
    sec = {'b_cls': np.array([b[0] | b[2] << 3 for b in B], np.uint8), 'b_lm': np.array([b[1] for b in B], np.uint8), 'b_np': np.array([min(255, len(b[3])) for b in B], np.uint8),
           'p_nv': np.array([len(p) for b in B for p in b[3][:255]], np.uint8), 'v_x': z(np.diff(xs, prepend=0), T), 'v_z': z(np.diff(zs, prepend=0), T), 'v_y': z(np.diff(ys, prepend=0)), 'e_f': np.array(flags, np.uint8)}
    assert max(len(b[3]) for b in B) < 256
    # ---------------------------------------------------------------- Boden
    by = {}
    for t, p in alk:
        p = p if p.is_valid else p.buffer(0)
        by.setdefault(t, []).append(p)
    U = lambda *t: unary_union([p for k in t for p in by.get(k, [])]).buffer(0.05).buffer(-0.05)
    river = U('AX_Fliessgewaesser', 'AX_Hafenbecken', 'AX_Schiffsverkehr')
    river = max(river.geoms, key=lambda g: g.area) if river.geom_type != 'Polygon' else river
    isl = [Polygon(h) for h in river.interiors if Polygon(h).area > 250]
    river = Polygon(river.exterior, [i.exterior for i in isl]).simplify(0.6)
    ponds = U('AX_StehendesGewaesser')
    green = U('AX_SportFreizeitUndErholungsflaeche', 'AX_Friedhof', 'AX_Wald', 'AX_Gehoelz'); rail = U('AX_Bahnverkehr')
    street = U('AX_Strassenverkehr'); path = U('AX_Weg'); platz = U('AX_Platz')
    houses = [Polygon([(v[0], v[1]) for v in p]).buffer(0) for b in B for p in b[3] if b[2]]; ht = STRtree(houses)
    near = lambda g: unary_union([houses[i] for i in ht.query(g)])
    # Tiefkai: Grün-/Bahnstreifen am Ufer + mindestens 17 m Uferstreifen, ohne Häuser, geglättet
    strip = [g for g in (list(green.geoms) if green.geom_type == 'MultiPolygon' else [green]) if g.distance(river) < 4]
    prom = unary_union(strip).intersection(river.buffer(78)).union(river.buffer(17)).difference(river).union(unary_union(isl))
    prom = prom.difference(near(river.buffer(90)).buffer(7)).buffer(-3).buffer(6).buffer(-3).difference(river)
    prom = unary_union([g for g in (prom.geoms if prom.geom_type == 'MultiPolygon' else [prom]) if g.area > 400]).simplify(0.7)
    ext = box(X0 - 1000, Z0 - 700, X1 + 500, Z1 + 700)
    high = ext.difference(prom).difference(river)
    river = river.intersection(ext); prom = prom.intersection(ext)
    clean = lambda g, t=0.45: shapely.set_precision(g.simplify(t), 0.05)
    parts = lambda g: [q for p in g.geoms for q in parts(p)] if hasattr(g, 'geoms') else [g] if g.geom_type == 'Polygon' and g.area > 3 else []
    L = {'land': (high, CITY), 'tief': (prom, LOW), 'wasser': (river, 0.0)}
    for n, g in (('gruen', green), ('bahn', rail), ('strasse', street), ('weg', path), ('platz', platz), ('teich', ponds)):
        L[n + '_h'] = (g.intersection(high), CITY); L[n + '_t'] = (g.intersection(prom), LOW)
    info = {}
    for n, (g, y) in L.items():
        V, I = [], []; soll = ist = 0.0; g = clean(g)
        # Kachelweise (400 m) triangulieren: große Straßennetze mit vielen Innenringen sonst fehleranfällig
        K = 400; stuecke = []
        for q in parts(g):
            x0, z0, x1, z1 = q.bounds
            for i in range(int(x0 // K), int(x1 // K) + 1):
                streifen = q.intersection(box(i * K, z0 - 1, i * K + K, z1 + 1))
                for j in range(int(z0 // K), int(z1 // K) + 1): stuecke += parts(streifen.intersection(box(i * K, j * K, i * K + K, j * K + K)))
        for p in stuecke:
            rs = [np.array(p.exterior.coords)[:-1]] + [np.array(h.coords)[:-1] for h in p.interiors if Polygon(h).area > 6]
            a = np.concatenate(rs).astype(np.float64); idx = earcut.triangulate_float64(a, np.cumsum([len(r) for r in rs]).astype(np.uint32))
            t = a[idx].reshape(-1, 3, 2); ist += np.abs((t[:, 1, 0] - t[:, 0, 0]) * (t[:, 2, 1] - t[:, 0, 1]) - (t[:, 1, 1] - t[:, 0, 1]) * (t[:, 2, 0] - t[:, 0, 0])).sum() / 2; soll += p.area
            I.append(idx.astype(np.uint32) + sum(len(v) for v in V)); V.append(a)
        if not V: continue
        assert abs(g.area - soll) < 0.01 * soll + 400, f'Kachelung {n}: {soll:.0f} statt {g.area:.0f} m²'
        assert abs(ist - soll) < 0.02 * soll + 50, f'Triangulierung {n}: {ist:.0f} statt {soll:.0f} m²'
        a = np.concatenate(V); i = np.concatenate(I); info[n] = [len(a), len(i), y]
        sec['g_' + n + '_v'] = z(np.diff(np.round(a * 10).astype(np.int32), axis=0, prepend=np.zeros((1, 2), np.int32)).T.ravel(), np.uint32); 
        lo = np.zeros(len(i), np.int32); lo[:] = np.diff(i.astype(np.int64), prepend=0); sec['g_' + n + '_i'] = z(lo, np.uint32)
    print('Boden', info)
    # Kaimauern: Polylinien [x0,z0,x1,z1,y0,y1] (Außenseite zum Wasser/Tiefkai)
    Q = []
    rp = shapely.prepared.prep(prom.buffer(0.3))
    for p in parts(river):
        for r in [p.exterior] + list(p.interiors):
            c = list(r.simplify(0.5).coords); ccw = r.is_ccw
            for a, b in zip(c, c[1:]):
                if min(a[0], b[0]) < X0 - 990 or max(a[0], b[0]) > X1 + 490: continue
                L_ = math.dist(a, b)
                if L_ < 0.3: continue
                nx, nz = (b[1] - a[1]) / L_, -(b[0] - a[0]) / L_
                if not ccw: nx, nz = -nx, -nz
                low = rp.contains(Point((a[0] + b[0]) / 2 + nx * 2, (a[1] + b[1]) / 2 + nz * 2))
                Q.append((a[0], a[1], b[0], b[1], 0.0, LOW if low else CITY))
    rb = river.buffer(1.2); pr = shapely.prepared.prep(rb)
    for p in parts(prom):
        for r in [p.exterior] + list(p.interiors):
            c = list(r.simplify(0.5).coords)
            for a, b in zip(c, c[1:]):
                if math.dist(a, b) < 0.3 or pr.contains(Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)): continue
                Q.append((a[0], a[1], b[0], b[1], LOW, CITY))
    sec['q'] = np.round(np.array(Q) * 10).astype(np.int16).T.ravel(); print('Mauerstücke', len(Q))
    # ---------------------------------------------------------------- Laternen und Bäume (deterministisch gesetzt, Illustration)
    rng = np.random.default_rng(20261224); lam = []; occ = {}
    def put(lst, occ, x, z_, d, *rest):
        k = (int(x // d), int(z_ // d))
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                for a in occ.get((k[0] + i, k[1] + j), []):
                    if (a[0] - x) ** 2 + (a[1] - z_) ** 2 < d * d: return False
        occ.setdefault(k, []).append((x, z_)); lst.append((x, z_) + rest); return True
    def along(g, step, off, y, d):
        for p in parts(g):
            for r in [p.exterior] + list(p.interiors):
                n = int(r.length // step)
                for i in range(n):
                    pt = r.interpolate((i + 0.5) * step); put(lam, occ, pt.x, pt.y, d, y)
    lz = box(-2300, -900, 1900, 1250)
    along(prom.buffer(-2.2).intersection(lz), 27, 0, LOW, 20)
    along(high.buffer(-2.0).intersection(river.buffer(120)).intersection(street.buffer(-1.2)), 27, 0, CITY, 20)
    along(street.intersection(high).buffer(-2.2).intersection(lz), 31, 0, CITY, 24)
    along(platz.union(path).intersection(high).buffer(-1.5).intersection(lz), 30, 0, CITY, 22)
    houset = near(river.buffer(260)).buffer(2.5)
    tr = []; occ = {}
    ok = shapely.prepared.prep(prom.difference(river.buffer(5)).difference(houset)); 
    for off, st in ((9, 8.5), (17, 9.0), (29, 9.5), (44, 11), (60, 12)):
        for g in parts(river):
            for r in [g.buffer(off).exterior] + [h for h in g.buffer(-0.1).interiors]:
                for i in range(int(r.length // st)):
                    pt = r.interpolate((i + 0.3 + 0.35 * rng.random()) * st)
                    if ok.contains(pt) and rng.random() < 0.86: put(tr, occ, pt.x, pt.y, 6.2, LOW, 8.5 + 5.5 * rng.random())
    for g, dens, y in ((green.intersection(high).difference(path), 0.0062, CITY),):
        for p in parts(g):
            if p.area < 60: continue
            pp = shapely.prepared.prep(p.buffer(-2)); x0, z0, x1, z1 = p.bounds; far = p.distance(Point(-300, 200)) > 1500
            for _ in range(int((x1 - x0) * (z1 - z0) * dens * (0.4 if far else 1))):
                x, z_ = rng.uniform(x0, x1), rng.uniform(z0, z1)
                if pp.contains(Point(x, z_)): put(tr, occ, x, z_, 6.5, y, 8 + 7 * rng.random())
    # Straßenbäume an breiten Straßen (Allee-Anmutung)
    wide = street.intersection(high).buffer(-7).buffer(4.4).intersection(lz)
    for p in parts(wide):
        for r in [p.exterior] + list(p.interiors):
            for i in range(int(r.length // 12)):
                pt = r.interpolate((i + 0.5) * 12)
                if rng.random() < 0.42 and not river.buffer(8).contains(pt): put(tr, occ, pt.x, pt.y, 9, CITY, 7 + 3.5 * rng.random())
    hall = STRtree(houses); tr = [t for t in tr if not any(houses[i].distance(Point(t[0], t[1])) < 2.0 for i in hall.query(Point(t[0], t[1]).buffer(2.0)))]
    lam = [t for t in lam if not river.contains(Point(t[0], t[1]))]
    sec['lampen'] = np.round(np.array(lam) * 10).astype(np.int16).T.ravel(); sec['baeume'] = np.round(np.array(tr) * 10).astype(np.int16).T.ravel()
    print('Laternen', len(lam), 'Bäume', len(tr))
    # Flussmittellinie für Boote/Kamerapfade
    head = {'version': 2, 'ursprung': [OX, OZ], 'stadt': CITY, 'tief': LOW, 'boden': info, 'landmarken': [l['id'] for l in LM], 'sektionen': {}}
    blob = b''
    for n, a in sec.items():
        while len(blob) % 4: blob += b'\0'
        head['sektionen'][n] = [len(blob), len(a), a.dtype.name]; blob += a.tobytes()
    h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 8) % 4)
    raw = b'FFW2' + struct.pack('<I', len(h)) + h + blob; gz = gzip.compress(raw, 9, mtime=0)
    os.makedirs(os.path.dirname(A.out), exist_ok=True); open(A.out, 'wb').write(gz); print('roh', len(raw) // 1024, 'KB → gzip', len(gz) // 1024, 'KB', A.out)
    json.dump(dev, open(os.path.join(A.cache, 'landmarken-roh.json'), 'w'))
    for k, v in dev.items(): print('ersetzt', k, len(v))


if __name__ == '__main__': main()
