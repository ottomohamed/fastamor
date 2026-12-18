import sys,re,os
from html.parser import HTMLParser
H=os.path.dirname(os.path.abspath(__file__));P=set(open(H+'/src/internal_paths.txt').read().split('\n'))
OK=set('p h2 h3 ul ol li strong em table thead tbody tr th td a img br'.split())
bad=0
def say(*a):
    global bad;bad+=1;print(*a)
for s in sys.argv[1:]:
    isd=os.path.isdir(f'{H}/destinations/{s}');C={}
    for l in('en','ar','fr','es'):
        f=f"{H}/{'destinations' if isd else 'articles'}/{s}/{l}.html"
        if not os.path.exists(f): say(s,l,'MISSING');continue
        L=open(f,encoding='utf-8').read().split('\n');n=4 if isd else 3
        if L[n-1].strip(): say(s,l,'header: blank line expected at line',n)
        body='\n'.join(L[n:]);t=re.sub(r'\s+',' ',re.sub('<[^>]+>',' ',body));w=len(t.split())
        if isd:
            if len(L[2])>60: say(s,l,'best time too long',len(L[2]))
            fp=re.sub('<[^>]+>','',(re.search(r'<p>(.*?)</p>',body,re.S) or [0,''])[1])
            if not 100<=len(fp)<=165: say(s,l,'first paragraph length',len(fp))
        else:
            if len(L[0])>60: say(s,l,'title',len(L[0]))
            if not 100<=len(L[1])<=155: say(s,l,'excerpt',len(L[1]))
        lo,hi=((400,800) if isd else (1150,2100))
        if l=='ar': lo=int(lo*.8)
        if not lo<=w<=hi: say(s,l,'words',w)
        if re.search('[—–!¡]|[\U0001F300-\U0001FAFF]','\n'.join(L)): say(s,l,'dash, exclamation or emoji:',re.findall('.{20}(?:[—–!¡]|[\U0001F300-\U0001FAFF]).{10}','\n'.join(L))[:3])
        if l=='ar' and re.search('[٠-٩]',t): say(s,l,'Arabic-Indic digits')
        st=[];er=[]
        class X(HTMLParser):
            def handle_starttag(q,g,a):
                if g not in OK: er.append('tag '+g)
                for k,v in a:
                    if k not in('href','src','alt','loading'): er.append('attr '+k)
                if g not in('img','br'): st.append(g)
            def handle_endtag(q,g):
                if not st or st.pop()!=g: er.append('unbalanced '+g)
        X().feed(body)
        if er or st: say(s,l,er[:4],st[:3])
        hr=re.findall(r'href="([^"]+)"',body);pre='' if l=='en' else '/'+l;nint=0
        for u in hr:
            if u.startswith('/'):
                nint+=1
                q=u if l=='en' else (u[len(pre):] or '/' if u.startswith(pre+'/') or u==pre else 'WRONG LANGUAGE')
                if q not in P and not(isd and q.startswith('/destination/')): say(s,l,'bad internal link',u)
            elif not u.startswith('https://'): say(s,l,'link',u)
        if nint<(2 if isd else 4): say(s,l,'internal links',nint)
        C[l]=tuple(body.count('<'+g) for g in('h2','h3','li>','tr>','a ','img'))
    if len(set(C.values()))>1: say(s,'structure differs (h2,h3,li,tr,a,img)',C)
print('PROBLEMS' if bad else 'ALL OK',bad)
