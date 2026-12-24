"""Blender geometry check of CPU captures; fails on refused actions or excessive mesh penetration.
blender -b -t 2 --python-exit-code 1 --python test-contact-measure.py -- outputs/contact-touch-final.json outputs/contact-report.json
"""
import json, runpy, sys
from pathlib import Path
args = sys.argv[sys.argv.index('--') + 1:]
if not args:
    raise ValueError('Pass the capture JSON after --')
measure = runpy.run_path('art/cabin-furniture/reach.py', run_name='contact_geometry')
results = measure['run'](args[0])
report = []
for r in results:
    refused = r[2] is None
    failures = [] if refused else [dict(region=k[0], obstacle=k[1], depth_mm=round(v[0]*1000,2), time_s=v[1], frames=v[3]) for k,v in r[2].items()]
    entry = dict(layout=r[0], action=r[1], passed=not refused and not failures, refused=refused, failures=failures)
    if not refused:
        entry.update(frames=r[3], goal_gap_mm=round(float(r[4][0])*1000,1) if r[4][0]<9 else None, hand_cup_gap_mm=round(float(r[4][1])*1000,1) if r[4][1]<9 else None)
    report.append(entry)
    print(entry['layout'], entry['action'], 'PASS' if entry['passed'] else 'FAIL', failures)
summary = dict(method='0.1 s sampled deformed vertices against real triangles; 8 mm fingers / 4 mm other regions', passed=sum(r['passed'] for r in report), total=len(report), results=report)
if len(args)>1:
    Path(args[1]).write_text(json.dumps(summary, ensure_ascii=False, indent=2))
print('CONTACT_GEOMETRY', summary['passed'], '/', summary['total'])
if len(report)!=18 or not all(r['passed'] for r in report):
    raise AssertionError('Contact geometry regression failed; inspect the report')
