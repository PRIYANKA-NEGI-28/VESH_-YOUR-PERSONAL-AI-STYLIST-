"""Automated tests for AI Wardrobe Stylist backend routes, validation, and rate limits."""

from io import BytesIO
from fastapi.testclient import TestClient
from PIL import Image

from app.ai_provider import AIProvider, validate_outfits_against_wardrobe
from app.config import Settings
from app.main import create_app
from app.schemas import (
    AIOutfitsPayload,
    AITravelPlanPayload,
    FestivalInfo,
    ItemTagResult,
    OutfitRequest,
    OutfitSuggestion,
    TravelDayPlan,
    TravelPlanRequest,
)


class StubAIProvider(AIProvider):
    provider_name = "stub"

    def tag_item(self, image_bytes: bytes, mime_type: str) -> ItemTagResult:
        return ItemTagResult(
            category="Tops & Kurtas",
            type="Silk Kurta",
            colour="Marigold Yellow",
            pattern="Zari Woven",
            style="Ethnic Festive",
            occasions=["Diwali", "Family Dinner", "Festive"],
        )

    def generate_outfits(
        self,
        request: OutfitRequest,
        festival_info: FestivalInfo | None = None,
    ) -> list[OutfitSuggestion]:
        ids = [item.id for item in request.items]
        is_culture = bool(request.culture_mode or request.festival)
        note = (
            f"Honours {festival_info.name if festival_info else request.festival} with warm traditional tones."
            if is_culture
            else None
        )
        payload = AIOutfitsPayload(
            outfits=[
                OutfitSuggestion(
                    title="Golden Hour Heritage",
                    item_ids=ids[:2],
                    why="Balances luminous festive colour with breathable comfort for the weather.",
                    culture_note=note,
                ),
                OutfitSuggestion(
                    title="Modern Craft Contrast",
                    item_ids=ids[-2:],
                    why="Pairs structured texture with relaxed movement to suit your mood.",
                    culture_note=note,
                ),
                OutfitSuggestion(
                    title="Effortless Evening Layer",
                    item_ids=[ids[0], ids[-1]],
                    why="Clean proportions keep the look polished from sunset through dinner.",
                    culture_note=note,
                ),
            ]
        )
        return validate_outfits_against_wardrobe(payload, request)

    def generate_travel_plan(self, request: TravelPlanRequest) -> AITravelPlanPayload:
        ids = [item.id for item in request.items]
        return AITravelPlanPayload(
            summary=f"Compact {request.duration_days}-day capsule for {request.destination}.",
            packing_item_ids=ids[:3],
            essentials_checklist=["Sunscreen", "Power bank", "Comfortable socks"],
            daily_plan=[
                TravelDayPlan(
                    day=d,
                    label=f"Day {d}",
                    title=f"{request.destination} Look {d}",
                    item_ids=ids[:2],
                    tip="Breathable layers for easy transit.",
                )
                for d in range(1, request.duration_days + 1)
            ],
        )


def _make_png_bytes() -> bytes:
    buf = BytesIO()
    Image.new("RGB", (64, 64), color=(212, 160, 23)).save(buf, format="PNG")
    return buf.getvalue()


def _sample_items() -> list[dict]:
    return [
        {
            "id": "item-1",
            "name": "Marigold Silk Kurta",
            "type": "Kurta",
            "colour": "Marigold Yellow",
            "style": "Ethnic Festive",
            "occasions": ["Diwali", "Festive"],
        },
        {
            "id": "item-2",
            "name": "Ivory Cotton Churidar",
            "type": "Trousers",
            "colour": "Ivory",
            "style": "Classic Ethnic",
            "occasions": ["Diwali", "Casual"],
        },
        {
            "id": "item-3",
            "name": "Tan Leather Juttis",
            "type": "Footwear",
            "colour": "Tan",
            "style": "Artisanal",
            "occasions": ["Festive", "Wedding"],
        },
    ]


def test_health_and_festivals() -> None:
    app = create_app(Settings(gemini_api_key=""))
    client = TestClient(app)

    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["ai_configured"] is False

    fest_res = client.get("/api/festivals")
    assert fest_res.status_code == 200
    festivals = fest_res.json()["festivals"]
    assert len(festivals) >= 6
    assert any(f["id"] == "diwali" for f in festivals)


def test_tag_item_returns_503_without_api_key() -> None:
    app = create_app(Settings(gemini_api_key=""))
    client = TestClient(app)

    res = client.post(
        "/api/tag-item",
        files={"file": ("kurta.png", _make_png_bytes(), "image/png")},
    )
    assert res.status_code == 503
    assert "GEMINI_API_KEY" in res.json()["detail"]


def test_tag_item_validates_image_and_returns_tags() -> None:
    app = create_app(Settings(gemini_api_key="test-key"))
    stub = StubAIProvider()
    # Override the AI provider dependency cleanly
    for route in app.routes:
        if getattr(route, "path", "") == "/api/tag-item":
            dep = route.dependant.dependencies[-1].call
            app.dependency_overrides[dep] = lambda: stub

    client = TestClient(app)

    # Rejects non-image MIME type
    bad_mime = client.post(
        "/api/tag-item",
        files={"file": ("notes.txt", b"hello", "text/plain")},
    )
    assert bad_mime.status_code == 400

    # Rejects corrupt bytes claiming to be PNG
    corrupt = client.post(
        "/api/tag-item",
        files={"file": ("broken.png", b"not-a-real-png", "image/png")},
    )
    assert corrupt.status_code == 400

    # Succeeds for valid PNG
    ok = client.post(
        "/api/tag-item",
        files={"file": ("kurta.png", _make_png_bytes(), "image/png")},
    )
    assert ok.status_code == 200
    data = ok.json()
    assert data["type"] == "Silk Kurta"
    assert data["colour"] == "Marigold Yellow"
    assert data["style"] == "Ethnic Festive"
    assert isinstance(data["occasions"], list) and len(data["occasions"]) >= 1


def test_outfits_standard_and_culture_mode() -> None:
    app = create_app(Settings(gemini_api_key="test-key"))
    stub = StubAIProvider()
    for route in app.routes:
        if getattr(route, "path", "") == "/api/outfits":
            dep = route.dependant.dependencies[-1].call
            app.dependency_overrides[dep] = lambda: stub

    client = TestClient(app)

    # Standard mode
    std_res = client.post(
        "/api/outfits",
        json={
            "items": _sample_items(),
            "occasion": "Dinner with friends",
            "weather": "Mild Evening",
            "mood": "Relaxed",
            "culture_mode": False,
        },
    )
    assert std_res.status_code == 200
    std_body = std_res.json()
    assert std_body["mode"] == "standard"
    assert len(std_body["outfits"]) == 3
    assert std_body["outfits"][0]["culture_note"] is None

    # Culture mode
    cult_res = client.post(
        "/api/outfits",
        json={
            "items": _sample_items(),
            "occasion": "Diwali",
            "weather": "Mild Evening",
            "mood": "Festive & Radiant",
            "festival": "diwali",
            "culture_mode": True,
        },
    )
    assert cult_res.status_code == 200
    cult_body = cult_res.json()
    assert cult_body["mode"] == "culture"
    assert len(cult_body["outfits"]) == 3
    assert all(o["culture_note"] for o in cult_body["outfits"])


def test_rate_limit_blocks_excess_requests() -> None:
    app = create_app(
        Settings(
            gemini_api_key="test-key",
            rate_limit_requests=2,
            rate_limit_window_seconds=60,
        )
    )
    stub = StubAIProvider()
    for route in app.routes:
        if getattr(route, "path", "") == "/api/outfits":
            dep = route.dependant.dependencies[-1].call
            app.dependency_overrides[dep] = lambda: stub

    client = TestClient(app)
    payload = {
        "items": _sample_items(),
        "occasion": "Brunch",
        "weather": "Sunny",
        "mood": "Fresh",
    }

    assert client.post("/api/outfits", json=payload).status_code == 200
    assert client.post("/api/outfits", json=payload).status_code == 200
    third = client.post("/api/outfits", json=payload)
    assert third.status_code == 429
    assert "Retry-After" in third.headers


def test_travel_plan_endpoint() -> None:
    app = create_app(Settings(gemini_api_key="test-key"))
    stub = StubAIProvider()
    for route in app.routes:
        if getattr(route, "path", "") == "/api/travel-plan":
            dep = route.dependant.dependencies[-1].call
            app.dependency_overrides[dep] = lambda: stub

    client = TestClient(app)
    res = client.post(
        "/api/travel-plan",
        json={
            "items": _sample_items(),
            "destination": "Jaipur",
            "duration_days": 3,
            "weather": "Warm & Sunny",
            "trip_vibe": "Heritage & Sightseeing",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert len(data["daily_plan"]) == 3
    assert len(data["packing_item_ids"]) >= 2
    assert data["provider"] == "stub"


def test_auth_and_database_state_sync(tmp_path) -> None:
    db_file = tmp_path / "test_vesh.db"
    app = create_app(Settings(gemini_api_key="", database_url=f"sqlite:///{db_file}"))
    client = TestClient(app)

    # Health exposes database backend
    assert client.get("/health").json()["database"] == "sqlite"

    # Register user with fashion_category
    reg = client.post(
        "/api/auth/register",
        json={
            "name": "Priyanka",
            "email": "priyanka@vesh.app",
            "password": "secure-password",
            "fashion_category": "Women's",
        },
    )
    assert reg.status_code == 200
    token = reg.json()["token"]
    assert reg.json()["fashion_category"] == "Women's"
    headers = {"Authorization": f"Bearer {token}"}

    # Duplicate email rejected
    dup = client.post(
        "/api/auth/register",
        json={
            "name": "Priyanka",
            "email": "priyanka@vesh.app",
            "password": "other",
            "fashion_category": "All",
        },
    )
    assert dup.status_code == 409

    # Save wardrobe state to DB
    save = client.put(
        "/api/state",
        headers=headers,
        json={
            "wardrobe": [
                {
                    "id": "item-1",
                    "name": "Marigold Kurta",
                    "category": "Tops & Kurtas",
                    "type": "Kurta",
                    "colour": "Gold",
                    "pattern": "Zari Woven",
                    "style": "Festive",
                    "occasions": ["Diwali"],
                    "image": "",
                    "isDemo": False,
                    "createdAt": "2026-12-18T00:00:00Z",
                }
            ],
            "saved_looks": [{"title": "Diwali Edit", "item_ids": ["item-1"]}],
            "feedback": {"liked": [], "disliked": [], "wornHistory": []},
            "calendar": [],
            "travel_plan": None,
        },
    )
    assert save.status_code == 200
    assert save.json()["wardrobe_count"] == 1

    # Login and reload state from DB
    login = client.post(
        "/api/auth/login",
        json={"email": "priyanka@vesh.app", "password": "secure-password"},
    )
    assert login.status_code == 200
    new_headers = {"Authorization": f"Bearer {login.json()['token']}"}

    loaded = client.get("/api/state", headers=new_headers)
    assert loaded.status_code == 200
    body = loaded.json()
    assert len(body["wardrobe"]) == 1
    assert body["wardrobe"][0]["id"] == "item-1"
    assert len(body["saved_looks"]) == 1

    # Update fashion category
    patch = client.patch(
        "/api/auth/profile",
        headers=new_headers,
        json={"fashion_category": "Unisex"},
    )
    assert patch.status_code == 200
    assert patch.json()["fashion_category"] == "Unisex"
