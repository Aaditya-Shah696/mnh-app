from tests.conftest import make_record_payload


def test_full_round_trip(client, patient):
    payload = make_record_payload(patient["id"])
    created = client.post("/api/records", json=payload)
    assert created.status_code == 201
    rid = created.json()["id"]

    fetched = client.get(f"/api/records/{rid}").json()
    for key, sent in payload.items():
        if key in ("patient_id", "treatment_items"):
            continue
        assert str(fetched[key]) == str(sent), key
    assert [t["drug"] for t in fetched["treatment_items"]] == ["IV RL", "ORS sachet"]
    assert fetched["patient"]["id"] == patient["id"]

    client.delete(f"/api/records/{rid}")


def test_update_replaces_treatment_items(client, patient):
    created = client.post("/api/records", json=make_record_payload(patient["id"]))
    rid = created.json()["id"]
    update = make_record_payload(patient["id"])
    del update["patient_id"]
    update["treatment_items"] = [
        {"category": "discharge", "drug": "Tab Paracetamol", "dose": "650 mg",
         "route": "PO", "frequency": "TDS", "duration": "3 days"},
    ]
    resp = client.put(f"/api/records/{rid}", json=update)
    assert resp.status_code == 200
    items = resp.json()["treatment_items"]
    assert len(items) == 1 and items[0]["drug"] == "Tab Paracetamol"
    client.delete(f"/api/records/{rid}")


def test_record_requires_existing_patient(client):
    assert client.post(
        "/api/records", json=make_record_payload(999999)
    ).status_code == 404


def test_invalid_status_rejected(client, patient):
    payload = make_record_payload(patient["id"], status="bogus")
    assert client.post("/api/records", json=payload).status_code == 422


def test_exam_fields_round_trip(client, patient):
    payload = make_record_payload(
        patient["id"], pallor="yes", meningeal_signs=None,
        throat_findings="Tonsillar exudate", cns_system="Neck stiffness absent",
    )
    rid = client.post("/api/records", json=payload).json()["id"]
    got = client.get(f"/api/records/{rid}").json()
    assert got["pallor"] == "yes"
    assert got["meningeal_signs"] is None
    assert got["dehydration_signs"] == "yes"
    assert got["throat_findings"] == "Tonsillar exudate"
    assert got["respiratory_system"] == "Clear, equal air entry"
    assert got["cvs_system"] == "S1 S2 normal"
    assert got["abdominal_exam"] == "Soft, mild diffuse tenderness"
    assert got["cns_system"] == "Neck stiffness absent"
    client.delete(f"/api/records/{rid}")


def test_invalid_sign_value_rejected(client, patient):
    for bad in ("maybe", "Y", "true"):
        payload = make_record_payload(patient["id"], pallor=bad)
        assert client.post("/api/records", json=payload).status_code == 422, bad


def test_ward_renamed_no_ward_bed(client, patient):
    rid = client.post("/api/records", json=make_record_payload(patient["id"])).json()["id"]
    got = client.get(f"/api/records/{rid}").json()
    assert got["ward"] == "T/1"
    assert "ward_bed" not in got
    assert "allergies" not in got
    client.delete(f"/api/records/{rid}")


def test_delete_cascades_treatment_items(client, patient):
    created = client.post("/api/records", json=make_record_payload(patient["id"]))
    rid = created.json()["id"]
    assert client.delete(f"/api/records/{rid}").status_code == 204
    assert client.get(f"/api/records/{rid}").status_code == 404


def test_list_filter_by_patient_name(client, patient):
    created = client.post("/api/records", json=make_record_payload(patient["id"]))
    rid = created.json()["id"]
    hits = client.get("/api/records", params={"q": "Test Patient"}).json()
    assert any(r["id"] == rid for r in hits)
    misses = client.get("/api/records", params={"q": "zzz-nobody"}).json()
    assert all(r["id"] != rid for r in misses)
    client.delete(f"/api/records/{rid}")


def test_embedding_stored_on_save(client, patient):
    from app import models
    from app.database import SessionLocal

    created = client.post("/api/records", json=make_record_payload(patient["id"]))
    rid = created.json()["id"]
    db = SessionLocal()
    try:
        row = db.get(models.DischargeRecord, rid)
        vectors = {v.section: v for v in row.vectors}
        assert set(vectors) == {"summary", "examination", "investigations", "course"}
        for v in vectors.values():
            assert len(v.vector) % 4 == 0 and len(v.vector) >= 4 * 128
            assert v.model and len(v.text_hash) == 64
    finally:
        db.close()
    client.delete(f"/api/records/{rid}")


def test_list_filter_by_status(client, patient):
    ids = {
        status: client.post("/api/records", json=make_record_payload(patient["id"], status=status)).json()["id"]
        for status in ("draft", "final")
    }
    listed = client.get("/api/records", params={"status": "draft", "limit": 200}).json()
    assert ids["draft"] in [r["id"] for r in listed]
    assert {r["status"] for r in listed} == {"draft"}
    assert client.get("/api/records", params={"status": "other"}).status_code == 422
    for record_id in ids.values():
        client.delete(f"/api/records/{record_id}")
