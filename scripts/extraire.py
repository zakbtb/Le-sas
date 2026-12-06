import sys, re, json
src, out = sys.argv[1], sys.argv[2]
html = open(src, encoding='utf-8').read()
def bloc(i):
    m = re.search(r'<script id="%s" type="application/json">(.*?)</script>' % i, html, re.S)
    return json.loads(m.group(1))
etat, graine = bloc('etat'), bloc('graine')
json.dump(etat, open(out + '/etat.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(graine, open(out + '/graine.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
import datetime
print('maj', etat.get('maj'), datetime.datetime.fromtimestamp(etat['maj']/1000, datetime.timezone.utc))
def desc(o, p=''):
    for k, v in o.items():
        if isinstance(v, list): print(p + k, 'liste', len(v))
        elif isinstance(v, dict):
            print(p + k, 'objet', len(v))
            if p.count('.') < 1: desc(v, p + k + '.')
        else: print(p + k, '=', repr(v)[:60])
print('--- ETAT'); desc(etat)
print('--- GRAINE'); desc(graine)
st = etat['stagiaires']
print('stag taches', sum(len(j['taches']) for j in st['jours']))
print('plan taches', sum(len(w['taches']) for w in graine['semaines']), 'cap taches', sum(len(w['taches']) for w in graine['capSemaines']))
print('cap coches vraies', sum(1 for v in etat['cap']['fait'].values() if v), 'creneaux', sum(len([x for x in v.values() if x]) for v in etat['planning']['semaine'].values()))
print('taches faites', sum(1 for t in etat['taches'] if t['fait']))
