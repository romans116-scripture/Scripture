from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json
root = Path(__file__).resolve().parents[1]
out = root.parent / 'Scripture-iPad.zip'
prefix = 'Scripture.swiftpm/'
swift = (root/'ios/Scripture.swift').read_text().replace('Bundle.main.url(', 'Bundle.module.url(')
assert 'Bundle.module.url(' in swift
with ZipFile(out, 'w', ZIP_DEFLATED) as z:
    z.write(root/'ipad/Package.swift',prefix+'Package.swift')
    z.writestr(prefix+'Scripture.swift',swift)
    for base,folder in [(root,'shared'),(root/'ios','Assets.xcassets')]:
        for file in sorted((base/folder).rglob('*')):
            if file.is_file() and not file.name.startswith('.'):
                z.write(file,prefix+str(file.relative_to(base)))
with ZipFile(out) as z:
    assert z.testzip() is None
    for f in ['text.js','links.js','study.js','app.js','index.html','LICENSE.txt']:
        assert z.read(prefix+'shared/'+f)==(root/'shared'/f).read_bytes()
    books, chapters, verses, index = json.loads(z.read(prefix+'shared/text.js').split(b'=',1)[1])
    assert (len(books),len(chapters),len(verses))==(66,1189,31102)
    print(out, out.stat().st_size, len(index))
