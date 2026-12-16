"""Single swappable AI provider wrapper for garment tagging and outfit generation.

All model/SDK calls live exclusively in this module so the underlying AI provider
(currently Google Gemini Flash via `google-genai`) can be swapped without touching
routes, schemas, or frontend code.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
import json
import re
from typing import Any

from google import genai
from google.genai import types
from pydantic import ValidationError

from app.config import Settings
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


class AIProviderError(Exception):
    """Base error for AI provider failures."""


class AIProviderNotConfiguredError(AIProviderError):
    """Raised when required provider credentials (e.g. GEMINI_API_KEY) are missing."""


class AIValidationError(AIProviderError):
    """Raised when the AI response fails strict JSON/schema validation."""


class AIUpstreamError(AIProviderError):
    """Raised when the upstream AI API fails or times out."""


def _strip_code_fences(raw_text: str) -> str:
    text = raw_text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.IGNORECASE)
        text = re.sub(r"\s*```$", "", text)
    return text.strip()


def validate_outfits_against_wardrobe(
    payload: AIOutfitsPayload,
    request: OutfitRequest,
) -> list[OutfitSuggestion]:
    """Ensure every item_id exists in the submitted wardrobe and culture notes are present when required."""
    valid_ids = {item.id for item in request.items}
    require_culture_note = bool(request.culture_mode or request.festival)

    validated: list[OutfitSuggestion] = []
    for outfit in payload.outfits:
        seen: set[str] = set()
        clean_ids: list[str] = []
        for item_id in outfit.item_ids:
            if item_id in valid_ids and item_id not in seen:
                seen.add(item_id)
                clean_ids.append(item_id)

        if not clean_ids:
            raise AIValidationError(
                f"Outfit '{outfit.title}' did not reference any valid wardrobe item IDs."
            )

        culture_note = outfit.culture_note
        if require_culture_note and not culture_note:
            raise AIValidationError(
                f"Outfit '{outfit.title}' is missing a required culture_note for Culture Mode."
            )

        validated.append(
            OutfitSuggestion(
                title=outfit.title,
                item_ids=clean_ids,
                why=outfit.why,
                culture_note=culture_note,
            )
        )

    if len(validated) != 3:
        raise AIValidationError(f"Expected 3 outfits, received {len(validated)}.")

    return validated


class AIProvider(ABC):
    """Abstract interface for any wardrobe styling AI provider."""

    provider_name: str = "abstract"

    @abstractmethod
    def tag_item(self, image_bytes: bytes, mime_type: str) -> ItemTagResult:
        """Analyze a clothing photo and return validated structured tags."""

    @abstractmethod
    def generate_outfits(
        self,
        request: OutfitRequest,
        festival_info: FestivalInfo | None = None,
    ) -> list[OutfitSuggestion]:
        """Generate 3 validated outfits from the user's wardrobe items."""

    @abstractmethod
    def generate_travel_plan(
        self,
        request: TravelPlanRequest,
    ) -> AITravelPlanPayload:
        """Generate a validated capsule packing list and day-by-day outfit plan."""


class GeminiAIProvider(AIProvider):
    """Google Gemini Flash implementation using structured JSON output."""

    provider_name = "gemini"

    def __init__(self, api_key: str, model: str = "gemini-3.5-flash-lite") -> None:
        if not api_key:
            raise AIProviderNotConfiguredError(
                "Gemini API key is not configured. Set GEMINI_API_KEY in backend/.env and restart the server."
            )
        self._model = model
        self._client = genai.Client(api_key=api_key)

    def tag_item(self, image_bytes: bytes, mime_type: str) -> ItemTagResult:
        prompt = (
            "You are a fashion archivist and personal stylist. Inspect this photo—it may be a "
            "flat-lay/hanger photo of a garment OR a photo of a person wearing clothing. "
            "If a person is wearing clothes in the photo, focus on the primary focal clothing "
            "piece (such as their top, kurta, dress, saree, jacket, or statement piece), ignore "
            "the person/background, and return ONLY valid JSON matching the requested schema:\n"
            "- category: MUST be one of these exact categories: "
            "'Tops & Kurtas', 'Bottoms', 'Dresses & Sets', 'Outerwear & Layers', "
            "'Dupattas & Drapes', 'Footwear', or 'Accessories'.\n"
            "- type: concise garment type (e.g., 'Silk Kurta', 'Linen Shirt', 'Wide-Leg Jeans', "
            "'Chanderi Dupatta', 'Leather Loafers', 'Block-Print Skirt', 'Anarkali Dress').\n"
            "- colour: clear primary colour or colour pairing (e.g., 'Marigold Yellow', 'Ivory & Gold', 'Indigo Blue').\n"
            "- pattern: concise fabric pattern (e.g., 'Solid', 'Block Print', 'Embroidered', 'Striped', 'Zari Woven', 'Floral', 'Checkered', 'Textured').\n"
            "- style: 1-3 word style aesthetic (e.g., 'Ethnic Festive', 'Minimalist', 'Smart Casual', 'Indo-Western').\n"
            "- occasions: list of 2 to 4 suitable occasions (e.g., ['Diwali', 'Family Dinner', 'Festive', 'Casual']).\n"
            "Be accurate, concise, and practical for wardrobe styling."
        )

        try:
            response = self._client.models.generate_content(
                model=self._model,
                contents=[
                    types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                    prompt,
                ],
                config=types.GenerateContentConfig(
                    temperature=0.2,
                    response_mime_type="application/json",
                    response_schema=ItemTagResult,
                ),
            )
        except Exception as exc:
            raise AIUpstreamError(f"Gemini vision request failed: {exc}") from exc

        raw = _strip_code_fences(response.text or "")
        if not raw:
            raise AIValidationError("AI returned an empty response while tagging the item.")

        try:
            return ItemTagResult.model_validate_json(raw)
        except ValidationError as exc:
            raise AIValidationError(f"AI tag response failed schema validation: {exc}") from exc

    def generate_outfits(
        self,
        request: OutfitRequest,
        festival_info: FestivalInfo | None = None,
    ) -> list[OutfitSuggestion]:
        wardrobe_json = json.dumps(
            [item.model_dump() for item in request.items],
            ensure_ascii=False,
        )

        culture_block = ""
        if request.culture_mode or request.festival:
            fest_name = festival_info.name if festival_info else (request.festival or request.occasion)
            fest_details = ""
            if festival_info:
                fest_details = (
                    f"Festival context: {festival_info.name} ({festival_info.season}). "
                    f"Traditional palette: {', '.join(festival_info.palette)}. "
                    f"Vibe: {festival_info.vibe}. Typical attire: {festival_info.typical_attire}. "
                    f"Cultural summary: {festival_info.cultural_summary}"
                )
            culture_block = (
                f"\nCULTURE MODE ACTIVE for Indian festival: {fest_name}.\n"
                f"{fest_details}\n"
                "For EACH of the 3 outfits, you MUST include a concise, respectful, insightful "
                "`culture_note` (1–2 sentences) explaining how the colours, silhouette, or pairing "
                "connects to the festival's traditions, rituals, or practical celebration comfort.\n"
            )
        else:
            culture_block = (
                "\nStandard styling mode: set `culture_note` to null unless a garment has a "
                "clear cultural styling tip relevant to the occasion.\n"
            )

        pref_block = ""
        if request.preferences:
            parts: list[str] = []
            if request.preferences.fashion_category and request.preferences.fashion_category.lower() != "all":
                parts.append(
                    f"User's preferred fashion category: {request.preferences.fashion_category} "
                    "(tailor silhouette, draping, footwear, and styling advice accordingly)"
                )
            if request.preferences.liked_colours:
                parts.append(f"Preferred colours (from liked/saved looks): {', '.join(request.preferences.liked_colours)}")
            if request.preferences.liked_styles:
                parts.append(f"Preferred styles: {', '.join(request.preferences.liked_styles)}")
            if request.preferences.disliked_colours:
                parts.append(f"Avoid colours when possible: {', '.join(request.preferences.disliked_colours)}")
            if request.preferences.recently_worn_item_ids:
                parts.append(
                    f"OUTFIT ROTATION: These item IDs were worn recently—deprioritize them so the user gets fresh combinations: "
                    f"{', '.join(request.preferences.recently_worn_item_ids)}"
                )
            if request.preferences.disliked_combinations:
                combos = [", ".join(c) for c in request.preferences.disliked_combinations[:6]]
                parts.append(f"Do NOT repeat these disliked item combinations: {' | '.join(combos)}")
            if parts:
                pref_block = "\nPersonalization & Rotation Signals:\n- " + "\n- ".join(parts) + "\n"

        context_line = f"- Styling Context: {request.context}\n" if request.context else ""

        prompt = (
            "You are an expert personal wardrobe stylist with deep knowledge of contemporary "
            "global fashion and Indian festive/cultural styling.\n\n"
            f"Available wardrobe items (JSON):\n{wardrobe_json}\n\n"
            f"Styling brief:\n"
            f"- Occasion: {request.occasion}\n"
            f"{context_line}"
            f"- Weather: {request.weather}\n"
            f"- Mood: {request.mood}\n"
            f"{pref_block}"
            f"{culture_block}\n"
            "Rules:\n"
            "1. Suggest EXACTLY 3 distinct, wearable outfits.\n"
            "2. Use ONLY item IDs that exist verbatim in the wardrobe JSON above. Never invent IDs.\n"
            "3. Each outfit should combine logical pieces (e.g., top + bottom + optional layer/dupatta/footwear) "
            "from the available wardrobe. If the wardrobe is small, create the best distinct combinations possible.\n"
            "4. Give each outfit an evocative, editorial `title` (3–6 words).\n"
            "5. Write a crisp `why` (2 sentences max) explaining colour harmony, weather suitability, and mood fit.\n"
            "6. Return ONLY valid JSON matching the schema with an `outfits` array of length 3."
        )

        try:
            response = self._client.models.generate_content(
                model=self._model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.6,
                    response_mime_type="application/json",
                    response_schema=AIOutfitsPayload,
                ),
            )
        except Exception as exc:
            raise AIUpstreamError(f"Gemini outfit generation failed: {exc}") from exc

        raw = _strip_code_fences(response.text or "")
        if not raw:
            raise AIValidationError("AI returned an empty response while generating outfits.")

        try:
            parsed = AIOutfitsPayload.model_validate_json(raw)
        except ValidationError as exc:
            raise AIValidationError(f"AI outfit response failed schema validation: {exc}") from exc

        return validate_outfits_against_wardrobe(parsed, request)

    def generate_travel_plan(
        self,
        request: TravelPlanRequest,
    ) -> AITravelPlanPayload:
        wardrobe_json = json.dumps(
            [item.model_dump() for item in request.items],
            ensure_ascii=False,
        )
        pref_hint = ""
        if request.preferences and (
            request.preferences.fashion_category
            or request.preferences.liked_styles
            or request.preferences.liked_colours
        ):
            pref_hint = (
                f"User's style profile: fashion_category={request.preferences.fashion_category or 'All'}, "
                f"styles={request.preferences.liked_styles}, "
                f"colours={request.preferences.liked_colours}.\n"
            )

        prompt = (
            "You are a minimalist capsule-wardrobe travel stylist.\n\n"
            f"Available wardrobe items (JSON):\n{wardrobe_json}\n\n"
            f"Trip brief:\n"
            f"- Destination: {request.destination}\n"
            f"- Duration: {request.duration_days} days\n"
            f"- Expected weather: {request.weather}\n"
            f"- Trip vibe / activities: {request.trip_vibe}\n"
            f"{pref_hint}\n"
            "Rules:\n"
            "1. Create a smart capsule packing list (`packing_item_ids`) using ONLY valid item IDs from the wardrobe JSON. "
            "Prioritize versatile pieces that mix-and-match across days to pack light.\n"
            f"2. Provide a day-by-day `daily_plan` for all {request.duration_days} days (day 1 to {request.duration_days}), "
            "each referencing ONLY IDs included in `packing_item_ids`.\n"
            "3. Include 5–8 practical non-wardrobe travel essentials in `essentials_checklist` tailored to the weather & destination.\n"
            "4. Write a concise 1–2 sentence `summary` of the capsule strategy.\n"
            "5. Return ONLY valid JSON matching the requested schema."
        )

        try:
            response = self._client.models.generate_content(
                model=self._model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.5,
                    response_mime_type="application/json",
                    response_schema=AITravelPlanPayload,
                ),
            )
        except Exception as exc:
            raise AIUpstreamError(f"Gemini travel planning failed: {exc}") from exc

        raw = _strip_code_fences(response.text or "")
        if not raw:
            raise AIValidationError("AI returned an empty response while generating travel plan.")

        try:
            parsed = AITravelPlanPayload.model_validate_json(raw)
        except ValidationError as exc:
            raise AIValidationError(f"AI travel plan failed schema validation: {exc}") from exc

        valid_ids = {item.id for item in request.items}
        clean_packing = list(dict.fromkeys(i for i in parsed.packing_item_ids if i in valid_ids))
        if len(clean_packing) < 2:
            raise AIValidationError("Travel plan did not reference enough valid wardrobe items.")

        clean_days: list[TravelDayPlan] = []
        for day_item in parsed.daily_plan[: request.duration_days]:
            day_ids = list(dict.fromkeys(i for i in day_item.item_ids if i in valid_ids))
            if not day_ids:
                day_ids = clean_packing[:2]
            clean_days.append(
                TravelDayPlan(
                    day=day_item.day,
                    label=day_item.label,
                    title=day_item.title,
                    item_ids=day_ids,
                    tip=day_item.tip,
                )
            )
            for i in day_ids:
                if i not in clean_packing:
                    clean_packing.append(i)

        return AITravelPlanPayload(
            summary=parsed.summary,
            packing_item_ids=clean_packing,
            essentials_checklist=parsed.essentials_checklist,
            daily_plan=clean_days,
        )


def get_ai_provider(settings: Settings) -> AIProvider:
    """Factory to instantiate the configured AI provider.

    To swap providers (e.g. OpenAI or Anthropic), implement `AIProvider` above
    and return it here based on `settings.ai_provider`.
    """
    provider = settings.ai_provider.lower()
    if provider == "gemini":
        return GeminiAIProvider(
            api_key=settings.gemini_api_key,
            model=settings.gemini_model,
        )
    raise AIProviderNotConfiguredError(
        f"Unsupported AI_PROVIDER '{settings.ai_provider}'. Supported: 'gemini'."
    )
