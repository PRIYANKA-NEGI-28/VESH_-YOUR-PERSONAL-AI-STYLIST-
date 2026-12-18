"""Pydantic schemas for API requests, responses, and strict AI JSON validation."""

from typing import Literal
from pydantic import BaseModel, Field, field_validator

WARDROBE_CATEGORIES = (
    "Tops & Kurtas",
    "Bottoms",
    "Dresses & Sets",
    "Outerwear & Layers",
    "Dupattas & Drapes",
    "Footwear",
    "Accessories",
)

WardrobeCategory = Literal[
    "Tops & Kurtas",
    "Bottoms",
    "Dresses & Sets",
    "Outerwear & Layers",
    "Dupattas & Drapes",
    "Footwear",
    "Accessories",
]


class ItemTagResult(BaseModel):
    """Validated garment label returned by POST /api/tag-item."""

    category: WardrobeCategory = Field(
        default="Tops & Kurtas",
        description="Standard wardrobe category for automatic closet organization",
    )
    type: str = Field(..., min_length=1, max_length=80, description="Garment category, e.g. Kurta, Linen Shirt, Jeans")
    colour: str = Field(..., min_length=1, max_length=60, description="Primary colour or colour combination")
    pattern: str = Field(default="Solid", min_length=1, max_length=60, description="Fabric pattern, e.g. Solid, Block Print, Striped, Embroidered, Zari Woven")
    style: str = Field(..., min_length=1, max_length=80, description="Style descriptor, e.g. Ethnic Festive, Minimalist, Smart Casual")
    occasions: list[str] = Field(
        ...,
        min_length=1,
        max_length=6,
        description="Suitable occasions for this garment",
    )

    @field_validator("type", "colour", "pattern", "style")
    @classmethod
    def strip_non_empty(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field must not be empty.")
        return cleaned

    @field_validator("occasions")
    @classmethod
    def clean_occasions(cls, v: list[str]) -> list[str]:
        cleaned = [item.strip() for item in v if isinstance(item, str) and item.strip()]
        if not cleaned:
            raise ValueError("At least one occasion is required.")
        # Deduplicate while preserving order
        seen: set[str] = set()
        unique: list[str] = []
        for occ in cleaned:
            key = occ.lower()
            if key not in seen:
                seen.add(key)
                unique.append(occ)
        return unique[:6]


class WardrobeItem(BaseModel):
    """A single wardrobe item sent by the browser to generate outfits."""

    id: str = Field(..., min_length=1, max_length=100)
    name: str | None = Field(default=None, max_length=120)
    category: str | None = Field(default=None, max_length=80)
    type: str = Field(..., min_length=1, max_length=80)
    colour: str = Field(..., min_length=1, max_length=60)
    pattern: str | None = Field(default=None, max_length=60)
    style: str = Field(..., min_length=1, max_length=80)
    occasions: list[str] = Field(default_factory=list, max_length=10)


class UserPreferences(BaseModel):
    """Learned user preferences & rotation signals sent from browser history."""

    fashion_category: str | None = Field(
        default=None,
        max_length=40,
        description="User's preferred fashion category: Women's, Men's, Unisex, or All",
    )
    liked_colours: list[str] = Field(default_factory=list, max_length=12)
    liked_styles: list[str] = Field(default_factory=list, max_length=12)
    disliked_colours: list[str] = Field(default_factory=list, max_length=12)
    disliked_combinations: list[list[str]] = Field(default_factory=list, max_length=15)
    recently_worn_item_ids: list[str] = Field(default_factory=list, max_length=20)


class OutfitRequest(BaseModel):
    """Request payload for POST /api/outfits."""

    items: list[WardrobeItem] = Field(
        ...,
        min_length=2,
        max_length=60,
        description="Wardrobe items available to style",
    )
    occasion: str = Field(..., min_length=1, max_length=100)
    weather: str = Field(..., min_length=1, max_length=80)
    mood: str = Field(..., min_length=1, max_length=80)
    context: str | None = Field(default=None, max_length=80)
    festival: str | None = Field(default=None, max_length=100)
    culture_mode: bool = Field(default=False)
    preferences: UserPreferences | None = Field(default=None)

    @field_validator("occasion", "weather", "mood")
    @classmethod
    def strip_required_fields(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field must not be empty.")
        return cleaned


class OutfitSuggestion(BaseModel):
    """A single styled outfit returned by the AI and validated before sending to the UI."""

    title: str = Field(..., min_length=1, max_length=120)
    item_ids: list[str] = Field(..., min_length=1, max_length=8)
    why: str = Field(..., min_length=1, max_length=500)
    culture_note: str | None = Field(default=None, max_length=400)

    @field_validator("title", "why")
    @classmethod
    def strip_text(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field must not be empty.")
        return cleaned

    @field_validator("culture_note")
    @classmethod
    def strip_optional_note(cls, v: str | None) -> str | None:
        if v is None:
            return None
        cleaned = v.strip()
        return cleaned or None


class AIOutfitsPayload(BaseModel):
    """Strict wrapper schema expected from the AI model for outfit generation."""

    outfits: list[OutfitSuggestion] = Field(..., min_length=3, max_length=3)


class OutfitsResponse(BaseModel):
    """Response payload for POST /api/outfits."""

    outfits: list[OutfitSuggestion] = Field(..., min_length=3, max_length=3)
    mode: str
    provider: str


class FestivalInfo(BaseModel):
    """Curated Indian festival metadata for Culture Mode."""

    id: str
    name: str
    season: str
    palette: list[str]
    vibe: str
    typical_attire: str
    cultural_summary: str
    default_weather: str
    default_mood: str


class FestivalsResponse(BaseModel):
    festivals: list[FestivalInfo]


class TravelPlanRequest(BaseModel):
    """Request payload for POST /api/travel-plan."""

    items: list[WardrobeItem] = Field(..., min_length=2, max_length=60)
    destination: str = Field(..., min_length=1, max_length=100)
    duration_days: int = Field(..., ge=1, le=14)
    weather: str = Field(..., min_length=1, max_length=80)
    trip_vibe: str = Field(default="Casual Sightseeing", min_length=1, max_length=100)
    preferences: UserPreferences | None = Field(default=None)


class TravelDayPlan(BaseModel):
    day: int = Field(..., ge=1, le=14)
    label: str = Field(..., min_length=1, max_length=100)
    title: str = Field(..., min_length=1, max_length=120)
    item_ids: list[str] = Field(..., min_length=1, max_length=8)
    tip: str = Field(..., min_length=1, max_length=300)


class AITravelPlanPayload(BaseModel):
    """Strict wrapper schema expected from the AI model for travel packing."""

    summary: str = Field(..., min_length=1, max_length=400)
    packing_item_ids: list[str] = Field(..., min_length=2, max_length=25)
    essentials_checklist: list[str] = Field(..., min_length=3, max_length=12)
    daily_plan: list[TravelDayPlan] = Field(..., min_length=1, max_length=14)


class TravelPlanResponse(AITravelPlanPayload):
    provider: str


class AuthRegisterRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: str = Field(..., min_length=3, max_length=255)
    password: str = Field(..., min_length=4, max_length=128)
    fashion_category: str = Field(default="All", max_length=40)


class AuthLoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=255)
    password: str = Field(..., min_length=1, max_length=128)


class ProfileUpdateRequest(BaseModel):
    fashion_category: str = Field(..., min_length=1, max_length=40)


class AuthUserResponse(BaseModel):
    id: str
    name: str
    email: str
    fashion_category: str
    token: str


class SyncedWardrobeItem(BaseModel):
    id: str
    name: str | None = None
    category: str = "Tops & Kurtas"
    type: str
    colour: str
    pattern: str | None = "Solid"
    style: str = "Everyday"
    occasions: list[str] = Field(default_factory=list)
    image: str = ""
    isDemo: bool = False
    createdAt: str | None = ""


class UserStatePayload(BaseModel):
    wardrobe: list[SyncedWardrobeItem] = Field(default_factory=list)
    saved_looks: list[dict] = Field(default_factory=list)
    feedback: dict = Field(
        default_factory=lambda: {"liked": [], "disliked": [], "wornHistory": []}
    )
    calendar: list[dict] = Field(default_factory=list)
    travel_plan: dict | None = None


class HealthResponse(BaseModel):
    status: str
    ai_configured: bool
    provider: str
    model: str
    database: str
