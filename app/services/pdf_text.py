"""Hindi, Marathi (Devanagari) and Gujarati text for the printed card.

The PDF's built-in Helvetica has no Indian letters, so runs of them are set in
bundled Noto Sans fonts. These scripts also need shaping: vowel signs move and
consonants join. ReportLab shapes a whole word in the font of its first letter,
which garbles words such as "5mlदिन", so ShapedParagraph shapes each run alone.
"""
from __future__ import annotations

import re
from itertools import groupby
from pathlib import Path

from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont, shapeFragWord
from reportlab.platypus import Paragraph
from reportlab.platypus.paragraph import _getFragWords, _processed_frags

FONT_DIR = Path(__file__).resolve().parent.parent / "data" / "fonts"
FONTS = ("NotoSansDevanagari", "NotoSansGujarati")

for _family in FONTS:
    _bold = _family + "-Bold"
    pdfmetrics.registerFont(TTFont(_family, FONT_DIR / f"{_family}-Regular.ttf", shapable=True))
    pdfmetrics.registerFont(TTFont(_bold, FONT_DIR / f"{_family}-Bold.ttf", shapable=True))
    pdfmetrics.registerFontFamily(_family, normal=_family, bold=_bold, italic=_family, boldItalic=_bold)

# Joiners and the danda (full stop) belong to the run they follow.
_DEVANAGARI = re.compile("[\u0900-\u097f][\u0900-\u097f\u200c\u200d]*")
_GUJARATI = re.compile("[\u0a80-\u0aff][\u0a80-\u0aff\u0964\u0965\u200c\u200d]*")


def mark_indic(escaped: str) -> str:
    """Wrap each run of Indian letters, in already escaped text, in its font."""
    # Gujarati first: its runs may hold a danda, which is a Devanagari code point.
    parts = []
    last = 0
    for match in _GUJARATI.finditer(escaped):
        parts += [_mark_devanagari(escaped[last:match.start()]),
                  f'<font name="NotoSansGujarati">{match.group()}</font>']
        last = match.end()
    parts.append(_mark_devanagari(escaped[last:]))
    return "".join(parts)


def _mark_devanagari(text: str) -> str:
    return _DEVANAGARI.sub(lambda m: f'<font name="NotoSansDevanagari">{m.group()}</font>', text)


def _shape_word(word: list) -> list:
    """Shape one ReportLab word, [width, (style, text), ...], run by run."""
    pieces = []
    width = 0
    for font, run in groupby(word[1:], key=lambda piece: piece[0].fontName):
        run = list(run)
        run_width = sum(pdfmetrics.stringWidth(text, font, style.fontSize) for style, text in run)
        shaped = [run_width, *run]
        if font.startswith(FONTS):
            shaped = shapeFragWord(shaped)
        width += shaped[0]
        pieces += shaped[1:]
    return word.__class__([width, *pieces])


class ShapedParagraph(Paragraph):
    """A Paragraph that draws Indian letters correctly; others are unchanged."""

    def breakLines(self, width):
        if not _processed_frags(self.frags) and any(
            getattr(frag, "fontName", "").startswith(FONTS) for frag in self.frags
        ):
            self.frags = [
                _shape_word(word)
                if any(style.fontName.startswith(FONTS) for style, _ in word[1:]) else word
                for word in _getFragWords(self.frags)
            ]
        return super().breakLines(width)
