"""Recommender tests run against the REAL local embedding model."""
from fastapi.testclient import TestClient

from app.main import app
from tests.conftest import login, make_record_payload


def _seed(client, patient, diagnosis, complaints, drug):
    payload = make_record_payload(
        patient["id"], diagnosis=diagnosis, history=complaints,
    )
    payload["treatment_items"] = [
        {"category": "discharge", "drug": drug, "dose": "1", "route": "PO",
         "frequency": "OD", "duration": "5 days"},
    ]
    return client.post("/api/records", json=payload).json()["id"]


def test_semantic_match_beats_wording(client, patient):
    gastro = _seed(client, patient, "Acute gastroenteritis",
                   "Loose stools and vomiting since yesterday", "ORS sachet")
    chest = _seed(client, patient, "Lower respiratory tract infection",
                  "Cough with sputum and fever", "Tab Amoxicillin")
    uti = _seed(client, patient, "Urinary tract infection",
                "Burning micturition and fever", "Tab Nitrofurantoin")

    # Held-out phrasing, no shared keywords with the gastro record text
    resp = client.post("/api/match", json={
        "text": "frequent watery motions, dehydrated, vomited twice", "limit": 20,
    })
    assert resp.status_code == 200
    results = resp.json()
    assert results, "no matches returned"
    # The suite shares one database, so other gastroenteritis records may sit
    # alongside; what matters is that meaning puts gastro above the others.
    ranked = [r["record"]["id"] for r in results]
    assert gastro in ranked
    assert all(rid not in ranked or ranked.index(gastro) < ranked.index(rid) for rid in (chest, uti))
    assert "gastro" in results[0]["record"]["diagnosis"].lower()
    assert results[0]["score"] > results[-1]["score"]

    for rid in (gastro, chest, uti):
        client.delete(f"/api/records/{rid}")


def test_exclude_record_id(client, patient):
    rid = _seed(client, patient, "Dengue fever", "High fever and body ache", "Paracetamol")
    resp = client.post("/api/match", json={
        "text": "dengue fever high fever body ache",
        "limit": 5,
        "exclude_record_id": rid,
    })
    assert all(r["record"]["id"] != rid for r in resp.json())
    client.delete(f"/api/records/{rid}")


def test_empty_text_rejected(client):
    assert client.post("/api/match", json={"text": ""}).status_code == 422


def test_limit_bounds(client):
    assert client.post("/api/match", json={"text": "fever", "limit": 0}).status_code == 422
    assert client.post("/api/match", json={"text": "fever", "limit": 21}).status_code == 422


def _second_user_client(client, username):
    created = client.post("/api/users", json={
        "username": username, "display_name": username.title(), "role": "staff",
        "password": "match-viewer-password-1",
    })
    assert created.status_code == 201, created.text
    viewer = TestClient(app, base_url="https://testserver")
    login(viewer, {"username": username, "password": "match-viewer-password-1"})
    return viewer, created.json()["id"]


def _match_view_rows(client, user_id):
    rows = client.get("/api/audit", params={
        "action": "record.view", "user_id": user_id, "limit": 500,
    }).json()["items"]
    return [r for r in rows if r["detail"] == {"via": "similar_cases"}]


def test_match_returns_only_panel_fields(client, patient):
    rid = _seed(client, patient, "Febrile seizure", "Fever with a brief generalised fit", "Syp Paracetamol")
    sent = make_record_payload(patient["id"])
    results = client.post("/api/match", json={"text": "fever with a fit", "limit": 5}).json()
    record = next(r["record"] for r in results if r["record"]["id"] == rid)
    assert set(record) == {
        "id", "patient_id", "patient_name", "admission_date", "discharge_date",
        "diagnosis", "advice", "weight", "age_at_admission", "treatment_items",
    }
    assert (record["weight"], record["age_at_admission"]) == (sent["weight"], sent["age_at_admission"])
    assert record["patient_name"] == patient["name"]
    assert record["treatment_items"] and all(
        t["category"] == "discharge" for t in record["treatment_items"]
    )
    client.delete(f"/api/records/{rid}")


def test_every_record_shown_by_match_is_audited_once_per_window(client, patient):
    rid = _seed(client, patient, "Bronchiolitis", "Wheeze and cough in an infant", "Nebulised salbutamol")
    viewer, viewer_id = _second_user_client(client, "match-viewer")

    first = viewer.post("/api/match", json={"text": "infant with wheeze and cough", "limit": 3})
    assert first.status_code == 200
    shown = [r["record"]["id"] for r in first.json()]
    assert rid in shown
    rows = _match_view_rows(client, viewer_id)
    assert sorted(r["entity_id"] for r in rows) == sorted(shown)
    assert all(r["entity_type"] == "record" and r["username"] == "match-viewer" for r in rows)

    again = viewer.post("/api/match", json={"text": "infant with wheeze and cough", "limit": 3})
    assert [r["record"]["id"] for r in again.json()] == shown
    assert len(_match_view_rows(client, viewer_id)) == len(shown)

    client.delete(f"/api/records/{rid}")


def _visit(client, patient_id, admitted, status="final", history="Hoarse cry and barking cough at night"):
    resp = client.post("/api/records", json=make_record_payload(
        patient_id, diagnosis="Croup with stridor", history=history,
        admission_date=admitted, discharge_date=None, status=status,
        course_in_hospital="Settled with nebulised adrenaline",
    ))
    assert resp.status_code == 201, resp.text
    return resp.json()


def _matched(client, **query):
    text = "Croup with stridor\nHoarse cry and barking cough at night"
    resp = client.post("/api/match", json={"text": text, "limit": 20, **query})
    assert resp.status_code == 200, resp.text
    return {r["record"]["id"] for r in resp.json()}


def test_other_copies_of_the_same_visit_are_not_matches(client, patient):
    other_child = client.post("/api/patients", json={"name": "Croup Neighbour"}).json()
    current = _visit(client, patient["id"], "2026-08-10T09:00:00", status="draft")
    same_day = _visit(client, patient["id"], "2026-08-10T21:30:00")
    earlier = _visit(client, patient["id"], "2026-05-02T09:00:00")
    neighbour = _visit(client, other_child["id"], "2026-08-10T09:00:00")
    ids = {current["id"], same_day["id"], earlier["id"], neighbour["id"]}
    visit = {"patient_id": patient["id"], "admission_date": "2026-08-10T09:00"}

    found = _matched(client, exclude_record_id=current["id"], **visit)
    assert found & ids == {earlier["id"], neighbour["id"]}
    # The first save can land before the page knows the new record's id.
    assert _matched(client, **visit) & ids == {earlier["id"], neighbour["id"]}

    for rid in ids:
        client.delete(f"/api/records/{rid}")


def test_undated_copy_is_left_out_only_when_near_identical(client, patient):
    copy = _visit(client, patient["id"], None, status="draft")
    different = _visit(client, patient["id"], None, history="Fever, rash and joint pain for a week")
    # The wording the copy is stored by, so the match is exact.
    from app.services import embeddings
    text = embeddings.section_texts(copy)["summary"]
    results = client.post("/api/match", json={
        "text": text, "limit": 20, "patient_id": patient["id"], "admission_date": "2026-08-10T09:00",
    }).json()
    found = {r["record"]["id"] for r in results}
    assert copy["id"] not in found
    assert different["id"] in found
    for rid in (copy["id"], different["id"]):
        client.delete(f"/api/records/{rid}")


def test_drafting_does_not_learn_from_a_copy_of_the_same_visit(client, patient):
    from app import schemas
    from app.database import SessionLocal
    from app.services import drafting

    same_day = _visit(client, patient["id"], "2026-08-10T21:30:00")
    earlier = _visit(client, patient["id"], "2026-05-02T09:00:00")
    fields = schemas.DraftRequest(
        patient_id=patient["id"], admission_date="2026-08-10T09:00:00",
        diagnosis="Croup with stridor", history="Hoarse cry and barking cough at night",
    )
    db = SessionLocal()
    try:
        exemplars, _ = drafting.select_exemplars(db, fields, exclude_record_id=None, limit=20)
    finally:
        db.close()
    used = {record_id for record_id, _ in exemplars}
    assert earlier["id"] in used and same_day["id"] not in used
    for rid in (same_day["id"], earlier["id"]):
        client.delete(f"/api/records/{rid}")
