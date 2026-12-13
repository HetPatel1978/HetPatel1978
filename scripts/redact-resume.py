"""Remove the phone number from the résumé PDF (true redaction, not a drawn box).

Usage:  python -I scripts/redact-resume.py <input.pdf> <output.pdf>
Needs:  pip install pymupdf

The contact line ("+1 (...) ... | site | linkedin | email | github") is removed with
real redaction (the glyphs are deleted from the content stream). It is then rewritten
without the phone at the same position and size, in Times (metrically identical to the
LaTeX Nimbus Roman font), and its links are re-created over the new text. The script
fails if any phone-like text remains anywhere in the output.
"""

import re
import sys

import pymupdf

# Phone formats like +1 (555) 555-5555, 555-555-5555, 555.555.5555, +44 20 7946 0958.
# Deliberately does not match DOIs or version numbers such as 10.22214/ijraset.2025.73089.
PHONE = re.compile(r"(?:\+\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b|\+\d{1,3}(?:[\s.-]\d{2,4}){2,4}\b")
SEP = " | "
FONT = "tiro"  # Base-14 Times-Roman


def contact_line(page):
    for block in page.get_text("dict")["blocks"]:
        for line in block.get("lines", []):
            text = "".join(s["text"] for s in line["spans"])
            if PHONE.search(text):
                return line, text
    raise SystemExit("No phone number found on page 1; nothing to redact.")


def main(src, dst):
    doc = pymupdf.open(src)
    page = doc[0]
    line, text = contact_line(page)
    spans = line["spans"]
    size = spans[0]["size"]
    x0, baseline = spans[0]["origin"]
    bbox = pymupdf.Rect(line["bbox"])

    # Items to keep: every non-separator piece except the phone.
    items = [p.strip() for p in text.split("|")]
    items = [p for p in items if p and not PHONE.fullmatch(p)]

    # Remember each item's link before removing the line.
    links = [ln for ln in page.get_links() if pymupdf.Rect(ln["from"]).intersects(bbox)]
    uri_for = {}
    for item in items:
        for hit in page.search_for(item, clip=bbox):
            for ln in links:
                if pymupdf.Rect(ln["from"]).intersects(hit):
                    uri_for[item] = ln["uri"]
    for ln in links:
        page.delete_link(ln)

    # True redaction of the whole contact line.
    page.add_redact_annot(bbox + (-1, -1, 1, 1))
    page.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE)

    # Rewrite the line without the phone, and re-create links.
    new_text = SEP.join(items)
    page.insert_text((x0, baseline), new_text, fontname=FONT, fontsize=size, color=(0, 0, 0))
    x = x0
    for i, item in enumerate(items):
        w = pymupdf.get_text_length(item, fontname=FONT, fontsize=size)
        if item in uri_for:
            rect = pymupdf.Rect(x, bbox.y0, x + w, bbox.y1)
            page.insert_link({"kind": pymupdf.LINK_URI, "from": rect, "uri": uri_for[item]})
        x += w
        if i < len(items) - 1:
            x += pymupdf.get_text_length(SEP, fontname=FONT, fontsize=size)

    doc.save(dst, garbage=4, deflate=True, clean=True)
    doc.close()

    # Verify: no phone-like text anywhere in the output.
    out = pymupdf.open(dst)
    for n, p in enumerate(out):
        found = PHONE.findall(p.get_text())
        if found:
            raise SystemExit(f"Phone-like text still on page {n + 1}: {found}")
    print(f"Wrote {dst}. Contact line is now: {new_text}")
    print(f"Links re-created: {len(uri_for)} of {len(items)}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
