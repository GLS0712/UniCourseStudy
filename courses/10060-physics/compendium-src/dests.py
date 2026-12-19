import sys, json
from pypdf import PdfReader
r = PdfReader(sys.argv[1])
out = {}
for name, d in r.named_destinations.items():
    try: out[str(name).lstrip('/')] = r.get_destination_page_number(d) + 1
    except Exception: pass
print(json.dumps(out))
