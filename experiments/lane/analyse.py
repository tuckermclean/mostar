"""Regenerate the comparison tables. A paired unit is one seed, never one action."""
import csv
from pathlib import Path
from statistics import mean, stdev

folder = Path(__file__).resolve().parent / 'results'
runs = {}
with (folder / 'seeds.csv').open() as f:
    for row in csv.DictReader(f):
        seed, arm = int(row.pop('seed')), row.pop('arm')
        assert seed not in runs.setdefault(arm, {})
        runs[arm][seed] = {k:float(v) for k,v in row.items() if v}
assert len(runs)==16 and all(sorted(rows)==list(range(1,101)) for rows in runs.values())
lines = ['# Matched trials','', 'Means over 100 seeds. Counts cover fourteen days. Travel uses days 8–14.', '',
         '|Arm|Mean deficit|Travel / 100 relief|Gifts|Repeated gifts|Sales|Takes|Tips|Immediate reversals|Moves|',
         '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|']
for arm,rows in runs.items():
    means=[mean(r[k] for r in rows.values()) for k in 'lack late gifts repeat sales takes tips reversals moves'.split()]
    lines.append('|'+arm+'|'+''.join(f'{x:.2f}|' for x in means))
lines+=['','## Paired differences','','Intervals use mean ± 1.984 × sample standard error over matched seed differences. These describe simulation variability under fixed assumptions. The two extra policies are exploratory. No multiple comparison correction.',
        '', '|Comparison|Metric|First|Second|Change|Approx. 95% interval|Seeds up / down|',
        '|---|---|---:|---:|---:|---:|---:|']
def compare(a,b,metrics):
    for k in metrics.split():
        before=[runs[a][i][k] for i in range(1,101)]
        after=[runs[b][i][k] for i in range(1,101)]
        diffs=[y-x for x,y in zip(before,after)]
        d=mean(diffs)
        margin=1.984*stdev(diffs)/10
        lines.append(f'|{a} → {b}|{k}|{mean(before):.2f}|{mean(after):.2f}|{d:+.2f}|{d-margin:+.2f} to {d+margin:+.2f}|{sum(x>0 for x in diffs)} / {sum(x<0 for x in diffs)}|')
compare('B','C','late lateLack travel0 travel1 travel2 travel3')
compare('safe','pulse','before during after lack3 relief')
compare('G','scarce','lack gifts unused takes')
compare('low','high','subject reach')
compare('anonymous','G','gifts pairs repeat repeatPct reversals moves lack lack0 lack1 lack2 lack3')
compare('F','G','tips lack late')
compare('G','extra','lack')
for b in ['stay','feedback']:
    compare('G',b,'reversals moves lack gifts repeat repeatPct')
compare('anonymous','feedback','lack reversals repeatPct')
g=runs['G'].values()
lines+=['',f"Probe across {sum(x['eligible'] for x in g):.0f} directed giving pairs. The familiar cue won {sum(x['prefer'] for x in g):.0f} strict comparisons vs {sum(x['baseline'] for x in g):.0f} after masking identity.",
        '',f"Additional need in extra. Mean deficit {mean(x['unmet1'] for x in runs['extra'].values()):.2f}, total relief per run {mean(x['gain1'] for x in runs['extra'].values()):.2f}."]
(folder/'comparisons.md').write_text('\n'.join(lines)+'\n')
