# Rewrites the PDF's links that start with a placeholder address (argv[2]) to start with argv[3] instead, in place.
# Chrome prints every link as an absolute address; the links to the app's Solver must be relative to the PDF
# (../../index.html#...), so they work wherever the app's folder is. Prints how many links it changed.
import sys
from pypdf import PdfWriter
from pypdf.generic import NameObject, TextStringObject

path, old, new = sys.argv[1:4]
pdf = PdfWriter(clone_from=path)
n = 0
for page in pdf.pages:
    for annot in page.get('/Annots') or []:
        action = annot.get_object().get('/A')
        action = action.get_object() if action is not None else None
        uri = action.get('/URI') if action is not None else None
        if uri is not None and str(uri).startswith(old):
            action[NameObject('/URI')] = TextStringObject(new + str(uri)[len(old):])
            n += 1
pdf.write(path)
print(n)
