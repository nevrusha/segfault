"""Prepare the browser compiler for local use and GitHub Pages."""
from pathlib import Path
import hashlib, tarfile, urllib.request, io, sys
dest = Path(__file__).parent / 'site' / 'clang'
dest.mkdir(exist_ok=True)
def get(url):
    return urllib.request.urlopen(url, timeout=120).read()
data = Path(sys.argv[1]).read_bytes() if len(sys.argv)>1 else get("https://registry.npmjs.org/@yowasp/clang/-/clang-21.1.4-3.tgz")
if hashlib.sha512(data).hexdigest() != "c5e000ee216f0d9fc2df677f87f0434a99b111978f9e8ae98be11f68e4435b024dddcf6b1571ef515a076fe6a5a3c53c8cd6b124c5812cb19e713e790ff61028":
    raise ValueError("Unexpected compiler archive")
with tarfile.open(fileobj=io.BytesIO(data)) as archive:
    for entry in archive:
        if entry.name.startswith("package/gen/") and entry.isfile():
            (dest / Path(entry.name).name).write_bytes(archive.extractfile(entry).read())
for name, url in {
    "clang": "YoWASP/clang/develop/LICENSE.txt",
    "runtime": "YoWASP/runtime-js/develop/LICENSE.txt",
    "llvm": "llvm/llvm-project/llvmorg-21.1.4/llvm/LICENSE.TXT",
    "libc": "WebAssembly/wasi-libc/main/LICENSE"
}.items():
    (dest / ("LICENSE-"+name+".txt")).write_bytes(get("https://raw.githubusercontent.com/"+url))
