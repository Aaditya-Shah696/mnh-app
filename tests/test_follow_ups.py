"""The follow-up list: who is due back, who is overdue, and marking them seen."""
import pytest

from tests.conftest import make_record_payload

TODAY = "2026-07-10"


@pytest.fixture()
def add(client, patient):
    created = []

    def _add(day, **overrides):
        payload = make_record_payload(patient["id"], follow_up_date=day, **overrides)
        created.append(client.post("/api/records", json=payload).json()["id"])
        return created[-1]

    yield _add
    for rid in created:
        client.delete(f"/api/records/{rid}")


def ids(client, show, today=TODAY):
    resp = client.get("/api/records/follow-ups", params={"show": show, "today": today})
    assert resp.status_code == 200, resp.text
    return [f["record_id"] for f in resp.json()]


def only(found, *mine):
    """The ids under test, in list order; other tests share the database."""
    return [i for i in found if i in mine]


def test_groups_and_order(client, add):
    old, yesterday, today, later = (
        add("2026-07-01"), add("2026-07-09"), add(TODAY, status="draft"), add("2026-08-01"))
    none = add(None)
    mine = (old, yesterday, today, later, none)
    assert only(ids(client, "overdue"), *mine) == [yesterday, old]
    assert only(ids(client, "upcoming"), *mine) == [today, later]
    assert only(ids(client, "seen"), *mine) == []
    # The caller's date decides, not the server's clock.
    assert today in ids(client, "overdue", "2026-07-11")


def test_seen_and_undo(staff_client, client, add):
    rid = add("2026-07-01")
    before = client.get("/api/records", params={"limit": 200}).json()
    for _ in range(2):  # pressing it twice is harmless
        assert staff_client.put(f"/api/records/{rid}/follow-up", json={"seen": True}).status_code == 204
    assert rid not in ids(client, "overdue") and ids(client, "seen")[0] == rid
    # The record keeps its place on the home list.
    assert client.get("/api/records", params={"limit": 200}).json() == before

    assert client.put(f"/api/records/{rid}/follow-up", json={"seen": False}).status_code == 204
    assert rid in ids(client, "overdue") and rid not in ids(client, "seen")

    rows = client.get("/api/audit", params={"action": "record.follow_up", "entity_id": rid}).json()["items"]
    assert [(r["username"], r["detail"]) for r in rows] == [
        ("admin", {"seen": False}), ("staff", {"seen": True})]


def test_only_a_new_date_reopens_it(client, patient, add):
    rid = add("2026-07-01")
    client.put(f"/api/records/{rid}/follow-up", json={"seen": True})
    client.put(f"/api/records/{rid}", json=make_record_payload(
        patient["id"], follow_up_date="2026-07-01", ward="T/2"))
    assert rid in ids(client, "seen")
    client.put(f"/api/records/{rid}", json=make_record_payload(
        patient["id"], follow_up_date="2026-07-20"))
    assert rid in ids(client, "upcoming") and rid not in ids(client, "seen")


def test_deleted_or_undated_records(client, add):
    undated, deleted = add(None), add("2026-07-01")
    assert client.put(f"/api/records/{undated}/follow-up", json={"seen": True}).status_code == 409
    client.delete(f"/api/records/{deleted}")
    assert deleted not in ids(client, "overdue")
    assert client.put(f"/api/records/{deleted}/follow-up", json={"seen": True}).status_code == 404


def test_today_is_required(client):
    assert client.get("/api/records/follow-ups", params={"show": "overdue"}).status_code == 422
