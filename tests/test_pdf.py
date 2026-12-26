import io

from pypdf import PdfReader

from app.services import pdf_text
from tests.conftest import make_record_payload


def _pdf_text(pdf: bytes) -> str:
    reader = PdfReader(io.BytesIO(pdf))
    return "\n".join(page.extract_text() for page in reader.pages)


def test_pdf_generation(client, patient):
    rid = client.post("/api/records", json=make_record_payload(patient["id"]))
    rid = rid.json()["id"]
    resp = client.get(f"/api/records/{rid}/pdf")
    assert resp.status_code == 200
    assert resp.headers["content-type"] == "application/pdf"
    assert "discharge_Test_Patient" in resp.headers["content-disposition"]
    pdf = resp.content
    assert pdf.startswith(b"%PDF")
    assert len(pdf) > 2000
    text = _pdf_text(pdf)
    assert "Test Patient" in text
    assert "DISCHARGE CARD" in text
    assert "Acute gastroenteritis with dehydration" in text
    assert "ORS sachet" in text
    assert "DRAFT" not in text  # record is final
    client.delete(f"/api/records/{rid}")


def test_pdf_exam_block_and_ward(client, patient):
    rid = client.post("/api/records", json=make_record_payload(
        patient["id"], pallor="yes",
    )).json()["id"]
    text = _pdf_text(client.get(f"/api/records/{rid}/pdf").content)
    assert "WARD" in text and "T/1" in text
    assert "IPD NUMBER" in text
    # All six signs print as pertinent negatives; ticked ones as Yes
    for label in ("PALLOR", "ICTERUS", "RASH", "CYANOSIS", "MENINGEAL", "DEHYDRATION"):
        assert label in text, label
    assert "Yes" in text and "No" in text
    assert "Others" in text
    assert "Systemic examination" in text
    assert "Throat findings:" in text
    assert "General examination:" in text
    client.delete(f"/api/records/{rid}")


def test_pdf_section_order(client, patient):
    """Diagnosis, then history, then examination findings - in that order,
    with the signs grouped under "Others" and the free-text exam fields
    grouped under "Systemic examination"."""
    rid = client.post("/api/records", json=make_record_payload(patient["id"])).json()["id"]
    text = _pdf_text(client.get(f"/api/records/{rid}/pdf").content)
    assert "Presenting complaints" not in text
    diag_pos = text.index("Diagnosis")
    history_pos = text.index("History")
    exam_pos = text.index("Examination findings")
    others_pos = text.index("Others")
    systemic_pos = text.index("Systemic examination")
    assert diag_pos < history_pos < exam_pos < others_pos < systemic_pos
    client.delete(f"/api/records/{rid}")


def test_pdf_warning_signs_always_printed(client, patient):
    rid = client.post("/api/records", json=make_record_payload(
        patient["id"], status="draft",
    )).json()["id"]
    text = _pdf_text(client.get(f"/api/records/{rid}/pdf").content)
    assert "Warning signs" in text
    assert "seek medical care immediately" in text
    assert "sooner if any of these appear" in text
    client.delete(f"/api/records/{rid}")


def test_pdf_letterhead_phone_allergies_gone(client, patient):
    rid = client.post("/api/records", json=make_record_payload(patient["id"])).json()["id"]
    text = _pdf_text(client.get(f"/api/records/{rid}/pdf").content)
    assert "Mahavir Nursing Home" not in text  # letterhead replaced by blank space
    assert "PHONE" not in text
    assert "ALLERGIES" not in text
    assert "WARD / BED" not in text
    client.delete(f"/api/records/{rid}")


def test_draft_watermark(client, patient):
    payload = make_record_payload(patient["id"], status="draft")
    rid = client.post("/api/records", json=payload).json()["id"]
    resp = client.get(f"/api/records/{rid}/pdf")
    assert "DRAFT" in _pdf_text(resp.content)
    client.delete(f"/api/records/{rid}")


def test_pdf_missing_record_404(client):
    assert client.get("/api/records/999999/pdf").status_code == 404


def test_pdf_headings_stay_with_their_section(client, patient):
    """No heading is left alone at the foot of a page, wherever the break falls."""
    headings = {"Investigations", "Course in hospital", "Medicines on discharge",
                "Treatment given in hospital", "Others", "Systemic examination", "Advice", "Follow-up"}
    medicines = [{"category": "discharge", "drug": f"Medicine {i}", "dose": "5 ml"} for i in range(40)]
    rid = client.post("/api/records", json=make_record_payload(patient["id"])).json()["id"]
    for lines in range(4, 44, 3):
        client.put(f"/api/records/{rid}", json=make_record_payload(
            patient["id"], history="\n".join(f"Line {i}" for i in range(lines)),
            treatment_items=medicines))
        reader = PdfReader(io.BytesIO(client.get(f"/api/records/{rid}/pdf").content))
        for page in reader.pages[:-1]:
            last = page.extract_text().strip().splitlines()[-1].strip()
            assert last not in headings, (lines, last)
    client.delete(f"/api/records/{rid}")


def test_pdf_rupee_sign_and_height_cell(client, patient):
    rid = client.post("/api/records", json=make_record_payload(
        patient["id"], advice="Consultation ₹500")).json()["id"]
    text = _pdf_text(client.get(f"/api/records/{rid}/pdf").content)
    assert "Rs. 500" in text and "HEIGHT" in text
    client.delete(f"/api/records/{rid}")


INDIC_ADVICE = (
    "मुलाला उकळलेले पाणी द्या. डॉक्टरांच्या सल्ल्याशिवाय औषध बंद करू नका.\n"
    "बच्चे को उबला हुआ पानी पिलाएँ। शक्ति, क्षमा, श्री\n"
    "બાળકને ઉકાળેલું પાણી આપો. સ્વાસ્થ્ય, કૃપા। 5mlदिन"
)


def _fonts(pdf: bytes) -> set[str]:
    return {
        str(font.get_object()["/BaseFont"])
        for page in PdfReader(io.BytesIO(pdf)).pages
        for font in page["/Resources"]["/Font"].values()
    }


def _shape(text: str) -> list:
    """The glyph names, per font, that the card draws for a single word."""
    from reportlab.platypus.paragraph import _getFragWords

    paragraph = pdf_text.ShapedParagraph(pdf_text.mark_indic(text))
    (word,) = _getFragWords(paragraph.frags)
    shaped = pdf_text._shape_word(word)
    assert shaped[0] > 0
    return [(style.fontName, str(piece)) for style, piece in shaped[1:]]


def test_pdf_indian_languages_use_their_own_fonts(client):
    patient = client.post("/api/patients", json={"name": "श्रीकृष्ण कुलकर्णी"}).json()
    rid = client.post("/api/records", json=make_record_payload(
        patient["id"], advice=INDIC_ADVICE)).json()["id"]
    fonts = " ".join(_fonts(client.get(f"/api/records/{rid}/pdf").content))
    assert "NotoSansDevanagari" in fonts and "NotoSansGujarati" in fonts
    client.delete(f"/api/records/{rid}")
    client.delete(f"/api/patients/{patient['id']}")


def test_pdf_english_card_embeds_no_indian_fonts(client, patient):
    rid = client.post("/api/records", json=make_record_payload(patient["id"])).json()["id"]
    assert "Noto" not in " ".join(_fonts(client.get(f"/api/records/{rid}/pdf").content))
    client.delete(f"/api/records/{rid}")


def test_indic_letters_are_joined_and_reordered():
    # The short i is typed after its consonant and drawn before it.
    ((_, text),) = _shape("दि")
    assert text[-1] == "द" and text[0] != "ि"
    # Three code points, one joined letter.
    assert len(_shape("क्ष")[0][1]) == 1
    assert len(_shape("ક્ષ")[0][1]) == 1


def test_mixed_word_is_shaped_in_each_font():
    pieces = _shape("5ml(दि)દિ")
    assert [font for font, _ in pieces] == [
        "Helvetica", "NotoSansDevanagari", "Helvetica", "NotoSansGujarati"]
    assert pieces[0][1] == "5ml(" and pieces[2][1] == ")"
    assert pieces[1][1] == _shape("दि")[0][1]
    assert pieces[3][1] == _shape("દિ")[0][1]


def test_marking_keeps_escaped_text_and_plain_text():
    assert pdf_text.mark_indic("a &lt; b") == "a &lt; b"
    assert pdf_text.mark_indic("આપો। द") == (
        '<font name="NotoSansGujarati">આપો।</font> <font name="NotoSansDevanagari">द</font>')


def test_pdf_long_indian_text_and_words_fit(client, patient):
    """Text over several pages, and a word wider than its column, still print."""
    rid = client.post("/api/records", json=make_record_payload(
        patient["id"], advice="\n".join([INDIC_ADVICE] * 40), history="क्षत्रिय" * 60,
        treatment_items=[{"category": "discharge", "drug": "ઉકાળેલું" * 12}])).json()["id"]
    resp = client.get(f"/api/records/{rid}/pdf")
    assert resp.status_code == 200
    assert len(PdfReader(io.BytesIO(resp.content)).pages) >= 3
    client.delete(f"/api/records/{rid}")


def test_pdf_long_section_starts_on_the_same_page(client, patient):
    """A long section fills the page it starts on instead of leaving a gap."""
    rid = client.post("/api/records", json=make_record_payload(
        patient["id"], treatment_items=[], advice="\n".join(f"Advice line {i}" for i in range(45)))).json()["id"]
    pages = PdfReader(io.BytesIO(client.get(f"/api/records/{rid}/pdf").content)).pages
    assert "Advice line 0" in pages[0].extract_text()
    assert "Advice line 44" in pages[1].extract_text()
    client.delete(f"/api/records/{rid}")
