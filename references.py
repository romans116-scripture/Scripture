"""Run from Scripture with the ZIP from https://a.openbible.info/data/cross-references.zip"""
import json,sys,zipfile
from pathlib import Path
books,chapters,verses,_=json.loads(Path('shared/text.js').read_text().split('=',1)[1])
codes='Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev'.split()
assert len(codes)==len(books)==66
ids={}
links=[{} for v in verses]
for i,(c,n,_) in enumerate(verses):
 b,ch,_=chapters[c]
 ids[f'{codes[b]}.{ch}.{n}']=i
lines=zipfile.ZipFile(sys.argv[1]).read('cross_references.txt').decode().splitlines()
print(lines[0])
for row in lines[1:]:
 src,dest,score=row.split('\t')
 parts=dest.split('-')
 i,a,b=map(ids.get,[src,parts[0],parts[-1]])
 if None in (i,a,b) or b<a or a<=i<=b or int(score)<0:continue
 links[i][a,b]=int(score)
out=[]
for group in links:
 row=[]
 for a,b in sorted(group,key=lambda k:(-group[k],k)):
  row.extend((a,b))
 out.append(row)
print(sum(map(len,out))//2,sum(map(bool,out)),max(map(len,out)))
Path('shared/links.js').write_text('// OpenBible.info CC BY 4.0, adapted 2026-12-07 data. See Settings.\nconst links='+json.dumps(out,separators=(',',':')))
