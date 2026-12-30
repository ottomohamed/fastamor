import json
m=json.load(open('meta.json')); a=dict(m)
for l in ['en','ar','fr','es','de']: a[f'body_{l}']=open(f'body_{l}.html').read()
json.dump(a,open('article.json','w'),ensure_ascii=False,indent=1)
