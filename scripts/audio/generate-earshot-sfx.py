#!/usr/bin/env python3
"""
Audio Engine V1 – Soundeffekte mit Earshot erzeugen (https://github.com/Leonxlnx/earshot, fester Commit).

    bash scripts/audio/setup-earshot.sh
    .cache/earshot-venv/bin/python -I scripts/audio/generate-earshot-sfx.py              # nur fehlende Dateien
    .cache/earshot-venv/bin/python -I scripts/audio/generate-earshot-sfx.py --only map.marker
    .cache/earshot-venv/bin/python -I scripts/audio/generate-earshot-sfx.py --force map.marker   # bewusst neu
    .cache/earshot-venv/bin/python -I scripts/audio/generate-earshot-sfx.py --dry-run

Bauplan: config/sfx-earshot.json (Design-ID, Seed, Länge, Achsen). Je Eintrag:
  1. Earshot rendert über die offizielle CLI (`earshot make --sound …` bzw. `earshot sfx render …`), ohne Listening-Modelle.
  2. Normalisierung: Einzeleffekte auf ein einheitliches Momentan-Maximum (Standard −16 LUFS), Atmos auf integriert −23 LUFS,
     True Peak ≤ −1 dBTP (4-fach überabgetastet). Die Mischlautstärke regelt src/lib/sfx-v1.ts – nicht die Datei.
  3. Ausgabe 48 kHz Stereo: Einzeleffekte WAV 16 bit, Atmos MP3 192 kbit/s (Loops werden in Remotion überblendet).
  4. Herkunft (Earshot-Version/Commit, Design, Seed, Parameter, Quellaufnahmen aus Earshots CREDITS.md), Messwerte und
     SHA-256 → references/audio-engine/manifest.json.

Vorhandene Dateien werden NIE stillschweigend überschrieben (fertige Folgen klingen gleich); `--force <id>` ist eine bewusste Entscheidung.
Kein Netzwerk, keine Modelle, kein API-Key.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONFIG = ROOT / 'config' / 'sfx-earshot.json'
OUT_DIR = ROOT / 'public' / 'sfx' / 'earshot'
MANIFEST = ROOT / 'references' / 'audio-engine' / 'manifest.json'


def die(msg: str) -> None:
    print(f'✘ {msg}', file=sys.stderr)
    sys.exit(1)


try:
    import numpy as np
    import soundfile as sf
    from scipy import signal
except ImportError as e:  # pragma: no cover - Hinweis statt Traceback
    die(f'{e.name} fehlt – bitte mit der Earshot-Umgebung starten: bash scripts/audio/setup-earshot.sh && '
        f'.cache/earshot-venv/bin/python -I {Path(__file__).relative_to(ROOT)}')

SR = 48000


# ---------------------------------------------------------------- Messung (ITU-R BS.1770 / EBU R128)
def _k_weight(x: np.ndarray, sr: int = SR) -> np.ndarray:
    """K-Filter (Vorfilter + RLB) nach BS.1770-4 für 48 kHz."""
    b1 = [1.53512485958697, -2.69169618940638, 1.19839281085285]
    a1 = [1.0, -1.69065929318241, 0.73248077421585]
    b2 = [1.0, -2.0, 1.0]
    a2 = [1.0, -1.99004745483398, 0.99007225036621]
    y = signal.lfilter(b1, a1, x, axis=0)
    return signal.lfilter(b2, a2, y, axis=0)


def _block_loudness(x: np.ndarray, win: float, hop: float) -> np.ndarray:
    p = (_k_weight(x) ** 2).sum(axis=1)
    n, h = int(win * SR), max(1, int(hop * SR))
    if len(p) < n:
        return np.array([-0.691 + 10 * np.log10(p.sum() / n + 1e-24)])
    c = np.concatenate([[0.0], np.cumsum(p)])
    starts = np.arange(0, len(p) - n + 1, h)
    ms = (c[starts + n] - c[starts]) / n
    return -0.691 + 10 * np.log10(ms + 1e-24)


def lufs_momentary_max(x: np.ndarray) -> float:
    """lautestes 400-ms-Fenster (kurze Klänge mit Nullen aufgefüllt, wie ein Messgerät)."""
    return float(_block_loudness(x, 0.4, 0.01).max())


def lufs_integrated(x: np.ndarray) -> float:
    L = _block_loudness(x, 0.4, 0.1)
    L = L[L > -70]
    if not len(L):
        return -70.0
    rel = 10 * np.log10(np.mean(10 ** (L / 10))) - 10
    L2 = L[L > rel]
    return float(10 * np.log10(np.mean(10 ** (L2 / 10)))) if len(L2) else float(rel + 10)


def true_peak_db(x: np.ndarray) -> float:
    up = signal.resample_poly(x, 4, 1, axis=0) if len(x) > 8 else x
    return float(20 * np.log10(max(np.abs(x).max(), np.abs(up).max()) + 1e-12))


def low_share(x: np.ndarray, hz: float = 120.0) -> float:
    """Anteil der Energie unter `hz` (für die Regel „keine unnötigen lauten Bässe“)."""
    m = x.mean(axis=1)
    spec = np.abs(np.fft.rfft(m)) ** 2
    f = np.fft.rfftfreq(len(m), 1 / SR)
    tot = spec.sum() + 1e-24
    return float(spec[f < hz].sum() / tot)


def centroid_hz(x: np.ndarray) -> float:
    m = x.mean(axis=1)
    spec = np.abs(np.fft.rfft(m))
    f = np.fft.rfftfreq(len(m), 1 / SR)
    return float((spec * f).sum() / (spec.sum() + 1e-24))


# ---------------------------------------------------------------- Earshot
def earshot_bin() -> Path:
    exe = Path(sys.executable).with_name('earshot')
    if not exe.exists():
        die(f'earshot-Befehl nicht gefunden neben {sys.executable} – bash scripts/audio/setup-earshot.sh')
    return exe


def earshot_version() -> str:
    try:
        from importlib.metadata import version
        return version('earshot')
    except Exception:  # noqa: BLE001
        return 'unbekannt'


def installed_commit() -> str | None:
    try:
        from importlib.metadata import distribution
        raw = distribution('earshot').read_text('direct_url.json')
        if raw:
            return json.loads(raw).get('vcs_info', {}).get('commit_id')
    except Exception:  # noqa: BLE001
        return None
    return None


def render_raw(entry: dict, out: Path) -> dict:
    """Rendert mit der offiziellen CLI und gibt deren JSON-Antwort zurück."""
    exe = str(earshot_bin())
    tool = entry['tool']
    if tool == 'make':
        cmd = [exe, 'make', '--sound', entry['sound'], '-o', str(out), '--json']
        if 'seed' in entry:
            cmd += ['--seed', str(entry['seed'])]
        for key in ('dur', 'events', 'pitch'):
            if key in entry:
                cmd += [f'--{key}', str(entry[key])]
        for axis in ('bright', 'hard', 'ring', 'size', 'space', 'width', 'energy', 'motion'):
            if axis in entry:
                cmd += [f'--{axis}', str(entry[axis])]
    elif tool == 'sfx':
        # ohne Seed: die kuratierte Standard-Aufnahme der Bank („the delivered final“), ebenfalls deterministisch
        cmd = [exe, 'sfx', 'render', entry['sound'], '-o', str(out), '--json']
        if 'seed' in entry:
            cmd += ['--seed', str(entry['seed'])]
        for key in ('dur', 'pitch', 'apex'):
            if key in entry:
                cmd += [f'--{key}', str(entry[key])]
    else:
        die(f"{entry['id']}: unbekanntes tool {tool!r} (make | sfx)")

    env = {**os.environ, 'EARSHOT_OFFLINE': '1', 'HF_HUB_OFFLINE': '1'}
    res = subprocess.run(cmd, capture_output=True, text=True, env=env, cwd=out.parent)
    if res.returncode != 0:
        die(f"{entry['id']}: earshot fehlgeschlagen ({' '.join(cmd[1:4])})\n{res.stderr[-2000:]}")
    try:
        start = res.stdout.index('{')
        return json.loads(res.stdout[start:])
    except ValueError:
        return {'raw': res.stdout[-2000:]}


_CREDIT_FILES = None


def credit_lines() -> list[str]:
    global _CREDIT_FILES
    if _CREDIT_FILES is None:
        import earshot
        base = Path(earshot.__file__).parent
        lines: list[str] = []
        for f in sorted(base.glob('data/*/CREDITS.md')):
            lines += [ln.strip() for ln in f.read_text('utf8').splitlines() if ln.strip().startswith('- ')]
        _CREDIT_FILES = lines
    return _CREDIT_FILES


def provenance(entry: dict) -> dict:
    """Quellaufnahmen eines Designs: das Design selbst + alle in seiner Beschreibung genannten gelernten Designs."""
    if entry['tool'] == 'sfx':
        return {
            'origin': 'earshot-bank',
            'note': 'im Code synthetisiert (Earshot-Film-Sound-Bank, als Rezept gespeichert) – keine Aufnahme Dritter',
            'recordings': [],
        }

    from earshot.sounds import registry
    registry.load()
    design = registry.get(entry['sound'])
    ids = {entry['sound']}
    ids |= set(re.findall(r'\(([a-z_]+/[a-z_0-9]+)\)', design.fn.__doc__ or ''))
    recs = []
    for line in credit_lines():
        for sid in ids:
            # Formate: "- `door/shut` (1): …" (gelernte Dinge) bzw. "- `street` (city/street, city/distant): …" (Atmos)
            if line.startswith(f'- `{sid}`') or re.search(rf'\((?:[^)]*\b){re.escape(sid)}(?:\b[^)]*)\)', line.split(':')[0]):
                recs.append(line[2:])
                break
    tags = getattr(design, 'tags', ())
    return {
        'origin': 'earshot-learned' if recs or 'real' in tags else 'earshot-code',
        'note': ('neu gerendert aus Kenndaten gemeinfreier Aufnahmen (CC0/Public Domain), keine Originalaufnahme wird ausgeliefert'
                 if recs else 'im Code synthetisiert (Earshot-Katalog) – keine Aufnahme Dritter'),
        'designKind': design.kind,
        'designSays': list(design.says[:1]),
        'derivedFrom': sorted(ids - {entry['sound']}),
        'recordings': recs,
    }


# ---------------------------------------------------------------- Ausgabe
def to_stereo48(y: np.ndarray, sr: int) -> np.ndarray:
    y = np.asarray(y, np.float64)
    if y.ndim == 1:
        y = y[:, None]
    if sr != SR:
        from math import gcd
        g = gcd(sr, SR)
        y = signal.resample_poly(y, SR // g, sr // g, axis=0)
    if y.shape[1] == 1:
        y = np.repeat(y, 2, axis=1)
    return y[:, :2]


def normalize(y: np.ndarray, kind: str, master: dict) -> tuple[np.ndarray, float]:
    conf = master[kind]
    ceiling = conf['truePeakDb']
    if kind == 'oneshot':
        gain = conf['lufsMax'] - lufs_momentary_max(y)
    else:
        gain = conf['lufsIntegrated'] - lufs_integrated(y)
    tp_after = true_peak_db(y) + gain
    if tp_after > ceiling:  # lieber leiser als verzerrt
        gain -= tp_after - ceiling
    return y * 10 ** (gain / 20), gain


def fade_edges(y: np.ndarray, ms_in: float = 1.0, ms_out: float = 8.0) -> np.ndarray:
    y = y.copy()
    a, b = int(SR * ms_in / 1000), int(SR * ms_out / 1000)
    if a > 1:
        y[:a] *= (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, a)))[:, None]
    if b > 1:
        y[-b:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, b)))[:, None]
    return y


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open('rb') as fh:
        for chunk in iter(lambda: fh.read(1 << 16), b''):
            h.update(chunk)
    return h.hexdigest()


def measure_file(path: Path, kind: str) -> dict:
    if path.suffix == '.mp3':
        res = subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', '-i', str(path), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                             capture_output=True)
        if res.returncode != 0:
            die(f'MP3 nicht lesbar: {path}')
        y = np.frombuffer(res.stdout, np.float32).reshape(-1, 2).astype(np.float64)
        sr = SR
    else:
        y, sr = sf.read(str(path), always_2d=True)
        y = to_stereo48(y, sr)
    return {
        **timing(y),
        'durationSec': round(len(y) / SR, 3),
        'lufsMomentaryMax': round(lufs_momentary_max(y), 1),
        'lufsIntegrated': round(lufs_integrated(y), 1) if kind == 'ambience' else None,
        'truePeakDb': round(true_peak_db(y), 2),
        'lowShareBelow120Hz': round(low_share(y), 3),
        'spectralCentroidHz': round(centroid_hz(y)),
    }


def audit(path: Path, category: str | None = None) -> dict:
    """Earshots modellfreie Prüfung (Klicks, abgeschnittene Enden, Clipping, DC, Nachklang, billige Pitch-Glides) am fertigen
    Einzeleffekt. `category` gibt Kontext (z. B. „riser“: ein Riser darf auf seinem Höhepunkt enden)."""
    cmd = [str(earshot_bin()), 'sfx', 'check', str(path), '--json'] + (['--category', category] if category else [])
    res = subprocess.run(cmd, capture_output=True, text=True,
                         env={**os.environ, 'EARSHOT_OFFLINE': '1'})
    try:
        data = json.loads(res.stdout[res.stdout.index('{'):])
    except ValueError:
        return {'ok': None, 'summary': (res.stdout or res.stderr).strip()[-300:]}
    item = (data.get('results') or data.get('files') or [data])[0] if isinstance(data, dict) else data[0]
    chk = item.get('checks', item)
    return {
        'ok': chk.get('ok'),
        'warnings': [w.get('code', w) if isinstance(w, dict) else w for w in chk.get('warnings', [])],
        'summary': chk.get('summary') or item.get('summary'),
    }


def timing(y: np.ndarray) -> dict:
    """Einsatz (−40 dB unter Spitze) und lautester Moment (10-ms-RMS) in Sekunden – für bildgenaue Ausrichtung (align: peak)."""
    m = np.abs(y).max(axis=1)
    thr = m.max() * 10 ** (-40 / 20)
    onset = int(np.argmax(m >= thr))
    p = (y ** 2).mean(axis=1)
    k = max(1, int(0.01 * SR))
    c = np.concatenate([[0.0], np.cumsum(p)])
    rms = c[k:] - c[:-k] if len(p) > k else np.array([p.sum()])
    return {'onsetSec': round(onset / SR, 3), 'peakSec': round((int(np.argmax(rms)) + k / 2) / SR, 3)}


def config_hash(entry: dict, master: dict, earshot: dict) -> str:
    blob = json.dumps({'entry': entry, 'master': master[entry['type']], 'commit': earshot['commit']}, sort_keys=True)
    return hashlib.sha256(blob.encode()).hexdigest()[:16]


def load_manifest() -> dict:
    if MANIFEST.exists():
        return json.loads(MANIFEST.read_text('utf8'))
    return {'$comment': 'Automatisch geschrieben von scripts/audio/generate-earshot-sfx.py und scripts/audio/import-openverse.mjs – nicht von Hand ändern.', 'version': 1, 'sounds': {}}


def write_manifest(man: dict) -> None:
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    man['sounds'] = dict(sorted(man['sounds'].items()))
    MANIFEST.write_text(json.dumps(man, ensure_ascii=False, indent='\t') + '\n', 'utf8')


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--only', nargs='*', default=None, help='nur diese IDs (fehlende) erzeugen')
    ap.add_argument('--force', nargs='*', default=None, help='diese IDs bewusst NEU erzeugen (ändert Folgen, die sie nutzen)')
    ap.add_argument('--dry-run', action='store_true', help='nur anzeigen, was erzeugt würde')
    args = ap.parse_args()

    cfg = json.loads(CONFIG.read_text('utf8'))
    earshot_cfg, master = cfg['earshot'], cfg['master']
    entries = cfg['sounds']
    ids = [e['id'] for e in entries]
    if len(ids) != len(set(ids)):
        die('doppelte IDs in config/sfx-earshot.json')

    got_v, got_c = earshot_version(), installed_commit()
    if got_v != earshot_cfg['version'] or (got_c and got_c != earshot_cfg['commit']):
        die(f"Earshot {got_v} @ {got_c} installiert, Bauplan verlangt {earshot_cfg['version']} @ {earshot_cfg['commit']} – bash scripts/audio/setup-earshot.sh")

    if shutil.which('ffmpeg') is None:
        die('ffmpeg fehlt (für MP3-Atmos)')

    wanted = set(args.only or []) | set(args.force or [])
    unknown = wanted - set(ids)
    if unknown:
        die(f'unbekannte IDs: {sorted(unknown)}')

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    man = load_manifest()
    made = kept = 0
    for e in entries:
        sid = e['id']
        if wanted and sid not in wanted:
            continue
        ext = e.get('format') or ('mp3' if e['type'] == 'ambience' else 'wav')
        target = OUT_DIR / f"{sid}.{ext}"
        force = args.force is not None and sid in args.force
        if target.exists() and not force:
            kept += 1
            prev = man['sounds'].get(sid, {})
            if prev.get('configHash') != config_hash(e, master, earshot_cfg):
                print(f'! {sid}: Bauplan geändert, Datei bleibt unverändert (bewusst neu: --force {sid})')
            else:
                print(f'= {target.relative_to(ROOT)} (vorhanden, unverändert)')
            continue
        if args.dry_run:
            print(f"+ {sid}: earshot {e['tool']} {e['sound']} seed {e.get('seed', 0)} → {target.relative_to(ROOT)}")
            continue

        with tempfile.TemporaryDirectory() as tmp:
            raw = Path(tmp) / 'raw.wav'
            info = render_raw(e, raw)
            y, sr = sf.read(str(raw), always_2d=True)
            y = to_stereo48(y, sr)
            y, gain = normalize(y, e['type'], master)
            if e['type'] == 'oneshot':
                y = fade_edges(y)
            if ext == 'wav':
                sf.write(str(target), np.clip(y, -1, 1), SR, subtype='PCM_16')
            else:
                tmpwav = Path(tmp) / 'amb.wav'
                sf.write(str(tmpwav), np.clip(y, -1, 1), SR, subtype='PCM_24')
                br = master['ambience']['bitrate']
                res = subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', '-y', '-i', str(tmpwav), '-c:a', 'libmp3lame', '-b:a', br,
                                      '-ar', str(SR), '-ac', '2', '-map_metadata', '-1', '-write_xing', '1', str(target)],
                                     capture_output=True, text=True)
                if res.returncode != 0:
                    die(f'{sid}: MP3-Kodierung fehlgeschlagen\n{res.stderr[-1500:]}')

        take = (info.get('takes') or [info.get('meta') or {}])[0]
        checks = take.get('checks') or info.get('checks') or {}
        rel = target.relative_to(ROOT / 'public').as_posix()
        man['sounds'][sid] = {
            'file': rel,
            'source': 'earshot',
            'category': e['category'],
            'type': e['type'],
            'description': e['description'],
            'earshot': {
                'version': earshot_cfg['version'],
                'commit': earshot_cfg['commit'],
                'repository': earshot_cfg['repository'],
                'tool': f"earshot {'make --sound' if e['tool'] == 'make' else 'sfx render'}",
                'design': e['sound'],
                'seed': take.get('seed', e.get('seed')),
                'params': {k: e[k] for k in ('dur', 'events', 'pitch', 'apex', 'bright', 'hard', 'ring', 'size', 'space', 'width', 'energy', 'motion') if k in e},
                'member': take.get('member'),
                'checks': {'ok': checks.get('ok'), 'warnings': [w.get('code', w) if isinstance(w, dict) else w for w in checks.get('warnings', [])]},
            },
            'provenance': provenance(e),
            'license': {
                'name': 'Earshot-Ausgabe: frei nutzbar, auch kommerziell, ohne Namensnennung',
                'url': f"{earshot_cfg['repository']}/blob/{earshot_cfg['commit']}/README.md#licence",
                'toolLicense': 'MIT',
            },
            'processing': [
                f"earshot {e['tool']} {e['sound']} (Seed {e.get('seed', 0)})",
                f"Pegel {gain:+.1f} dB → " + (f"Momentan-Max {master['oneshot']['lufsMax']} LUFS" if e['type'] == 'oneshot'
                                               else f"integriert {master['ambience']['lufsIntegrated']} LUFS")
                + f", True Peak ≤ {master[e['type']]['truePeakDb']} dBTP",
                '48 kHz Stereo, ' + ('WAV PCM 16 bit' if ext == 'wav' else f"MP3 {master['ambience']['bitrate']}")
                + (', Rand-Fades 1/8 ms' if e['type'] == 'oneshot' else ' (Loop, Überblendung in Remotion)'),
            ],
            'audit': audit(target, e.get('auditCategory')) if e['type'] == 'oneshot' and ext == 'wav' else None,
            'measured': measure_file(target, e['type']),
            'sha256': sha256(target),
            'bytes': target.stat().st_size,
            'generated': dt.date.today().isoformat(),
            'configHash': config_hash(e, master, earshot_cfg),
        }
        m = man['sounds'][sid]['measured']
        print(f"✔ {rel}: {e['sound']} · {m['durationSec']} s · M-max {m['lufsMomentaryMax']} LUFS · TP {m['truePeakDb']} dBTP")
        made += 1

    if not args.dry_run:
        write_manifest(man)
        # Remotion-Index (src/lib/sfx-v1-files.ts) aus dem Manifest neu schreiben
        if shutil.which('node'):
            subprocess.run(['node', str(ROOT / 'scripts' / 'audio' / 'build-sfx-index.mjs')], check=True)
        else:
            print('! node fehlt – bitte node scripts/audio/build-sfx-index.mjs ausführen')
    print(f'\n{made} erzeugt, {kept} vorhanden · Manifest: {MANIFEST.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
