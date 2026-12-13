#!/usr/bin/env python3
"""Baut installer/kuechenglotze-installer.html aus installer/src/installer.html und den Vorlagen im Repo."""
import json, pathlib, yaml
R = pathlib.Path(__file__).resolve().parent.parent
yaml_dateien = sorted([*R.glob('automationen/*.yaml'), *R.glob('skripte/*.yaml'), R / 'dashboard/kuechen-glotze.yaml', R / 'dashboard/kamera-karte.yaml'])
text_dateien = ['karten/bilderrahmen-card.js', 'karten/kg-uhr-card.js', 'node-red/bilderrahmen-flow.json', 'helfer/batterie-probleme.jinja',
                'pakete/kuechenglotze_termine.yaml', 'pakete/kuechenglotze_schule.yaml', 'pakete/kuechenglotze_cartoons.yaml']
vorlagen = {
    'yaml': {str(p.relative_to(R)): yaml.safe_load(p.read_text(encoding='utf-8')) for p in yaml_dateien},
    'texte': {t: (R / t).read_text(encoding='utf-8') for t in text_dateien},
}
quelle = (R / 'installer/src/installer.html').read_text(encoding='utf-8')
json_text = json.dumps(vorlagen, ensure_ascii=False).replace('</', '<\\/')
assert quelle.count('/*__VORLAGEN__*/null') == 1
ziel = R / 'installer/kuechenglotze-installer.html'
ziel.write_text(quelle.replace('/*__VORLAGEN__*/null', json_text), encoding='utf-8')
print(ziel.relative_to(R), f'{ziel.stat().st_size // 1024} KB')
