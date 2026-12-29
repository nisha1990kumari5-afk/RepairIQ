"""Assemble Phase 06 Lighthouse summary JSONs from raw per-route reports."""
import json

D = 'docs/phase-06/evidence/lighthouse'
MOBILE = ['home', 'device', 'problem', 'guide', 'diagnostic-question', 'diagnostic-outcome']


def row(path):
    r = json.load(open(path, encoding='utf-8'))
    a = r['audits']
    mt = a['mainthread-work-breakdown']['details']['items']
    se = [i['duration'] for i in mt if i['group'] == 'scriptEvaluation']
    return {
        'scores': {n: round(c['score'] * 100) if c.get('score') is not None else None
                   for n, c in r['categories'].items()},
        'metrics': {m: round(a[m].get('numericValue') or 0, 4) for m in [
            'first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time',
            'speed-index', 'cumulative-layout-shift', 'interactive']},
        'mainthread_work': a['mainthread-work-breakdown'].get('displayValue'),
        'script_evaluation_ms': round(se[0], 1) if se else 0,
    }


def main():
    for tag in ('baseline', 'final'):
        routes = {k: row(f'{D}/{tag}-{k}-mobile.json') for k in MOBILE}
        json.dump({
            'tool': 'Lighthouse 13.9.1, system Chrome 159.0.8154.113',
            'preset': 'mobile-default (Lighthouse simulated throttling)',
            'note': ('baseline diagnostic-outcome measured invalid trail /diagnose/s/y; '
                     'final diagnostic-outcome uses real stop outcome /diagnose/y; '
                     'outlier runs disclosed in performance-remediation.md'),
            'routes': routes,
        }, open(f'{D}/{tag}-mobile-summary.json', 'w', encoding='utf-8'), indent=2)
    desktop = {'home': row(f'{D}/final-home-desktop.json')}
    json.dump({
        'tool': 'Lighthouse 13.9.1, system Chrome 159.0.8154.113',
        'preset': 'desktop',
        'routes': desktop,
    }, open(f'{D}/final-desktop-summary.json', 'w', encoding='utf-8'), indent=2)
    print('summaries written; final desktop CLS =', desktop['home']['metrics']['cumulative-layout-shift'])


if __name__ == '__main__':
    main()
