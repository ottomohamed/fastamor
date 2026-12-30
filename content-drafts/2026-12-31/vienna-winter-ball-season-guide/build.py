import json
m=json.load(open('meta.json'))
a=dict(m)
for l in ['en','ar','fr','es','de']:
    s=open(f'body_{l}.html').read()
    for k,v in [('IMAGE_DESC_'+l,m.get('image_desc_'+l,'')),]: pass
    s=s.replace('IMAGE_DESC',m['image_desc_'+l]).replace('IMAGE_AUTHOR',m['image_author']).replace('IMAGE_PAGE',m['image_file_page']).replace('IMAGE_LIC_URL',m['image_licence_url']).replace('IMAGE_LIC',m['image_licence'])
    a['body_'+l]=s
json.dump(a,open('article.json','w'),ensure_ascii=False,indent=1)
for l in ['en','ar','fr','es','de']: print(l,len(m['title_'+l]),len(m['excerpt_'+l]))
