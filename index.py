import json,re,sys,pathlib
root=pathlib.Path(sys.argv[1])
def load(n):return json.loads((root/(n.replace(' ','')+'.json')).read_text())
B=load('Books')
V=[]
I={}
C=[]
for b,name in enumerate(B):
 for c,ch in enumerate(load(name)['chapters'],1):
  assert int(ch['chapter'])==c
  C.append([b,c,len(V)])
  for v,row in enumerate(ch['verses'],1):
   assert int(row['verse'])==v
   t=row['text'].strip()
   assert t and '<' not in t
   for w in sorted(set(re.findall('[a-z]+',t.lower()))):I.setdefault(w,[]).append(len(V))
   V.append([len(C)-1,v,t])
print(*map(len,[B,C,V,I]))
assert (len(B),len(C),len(V))==(66,1189,31102)
open('shared/text.js','w').write('const [B,C,V,I]='+json.dumps([B,C,V,I],separators=(',',':')))
