# Builds load.json (read by the SQL loader) from the checked HTML files.
import os,re,json
H=os.path.dirname(os.path.abspath(__file__));o={'articles':{},'destinations':{}}
for k,n,f in(('articles',3,('title','excerpt')),('destinations',4,('name','country','best_time'))):
    for s in sorted(os.listdir(f'{H}/{k}')):
        r={}
        for l in('en','ar','fr','es','de'):
            p=f'{H}/{k}/{s}/{l}.html'
            if not os.path.exists(p): continue
            L=open(p,encoding='utf-8').read().split('\n')
            for i,x in enumerate(f): r[f'{x}_{l}']=L[i].strip()
            r[('body_' if k=='articles' else 'description_')+l]='\n'.join(L[n:]).strip()
        if len(r)==(len(f)+1)*5: o[k][s]=r
o['uae']=json.load(open(H+'/uae_notice.json'))
json.dump(o,open(H+'/load.json','w'),ensure_ascii=False);print({k:list(v) for k,v in o.items()})
