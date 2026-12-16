"""FastAPI entrypoint for AI Wardrobe Stylist (VESH)."""

from __future__ import annotations

from io import BytesIO
from fastapi import Depends, FastAPI, File, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError

from app.ai_provider import (
    AIProvider,
    AIProviderNotConfiguredError,
    AIUpstreamError,
    AIValidationError,
    get_ai_provider,
)
from app.config import Settings, get_settings
from app.festivals import FESTIVALS, get_festival_by_name_or_id
from app.rate_limit import InMemoryRateLimiter
from app.schemas import (
    FestivalsResponse,
    HealthResponse,
    ItemTagResult,
    OutfitRequest,
    OutfitsResponse,
    TravelPlanRequest,
    TravelPlanResponse,
)

ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/heic",
    "image/heif",
}


def create_app(settings: Settings | None = None) -> FastAPI:
    cfg = settings or get_settings()

    app = FastAPI(
        title="AI Wardrobe Stylist API",
        version="1.0.0",
        description="Vision garment tagging and culturally-aware outfit styling powered by Gemini Flash.",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=cfg.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["*"],
    )

    limiter = InMemoryRateLimiter(
        max_requests=cfg.rate_limit_requests,
        window_seconds=cfg.rate_limit_window_seconds,
    )
    app.state.settings = cfg
    app.state.rate_limiter = limiter

    def enforce_rate_limit(request: Request) -> None:
        app.state.rate_limiter.check(request)

    def provide_ai() -> AIProvider:
        try:
            return get_ai_provider(app.state.settings)
        except AIProviderNotConfiguredError as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc

    @app.get("/health", response_model=HealthResponse, tags=["System"])
    async def health() -> HealthResponse:
        current = app.state.settings
        return HealthResponse(
            status="ok",
            ai_configured=bool(current.gemini_api_key),
            provider=current.ai_provider,
            model=current.gemini_model,
        )

    @app.get("/api/festivals", response_model=FestivalsResponse, tags=["Culture Mode"])
    async def list_festivals() -> FestivalsResponse:
        return FestivalsResponse(festivals=FESTIVALS)

    @app.post(
        "/api/tag-item",
        response_model=ItemTagResult,
        tags=["Styling"],
        dependencies=[Depends(enforce_rate_limit)],
    )
    async def tag_item(
        file: UploadFile = File(...),
        ai: AIProvider = Depends(provide_ai),
    ) -> ItemTagResult:
        content_type = (file.content_type or "").lower().strip()
        if content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=400,
                detail="Please upload a JPEG, PNG, or WebP photo of your clothing item.",
            )

        raw_bytes = await file.read()
        if not raw_bytes:
            raise HTTPException(
                status_code=400,
                detail="The uploaded image file is empty. Please choose another photo.",
            )

        if len(raw_bytes) > app.state.settings.max_image_bytes:
            raise HTTPException(
                status_code=413,
                detail="Image is too large (max 5 MB). Try a smaller photo.",
            )

        # Verify image integrity & normalize oversized images server-side as a safety net
        try:
            with Image.open(BytesIO(raw_bytes)) as img:
                img.verify()
        except (UnidentifiedImageError, OSError) as exc:
            raise HTTPException(
                status_code=400,
                detail="We couldn't read that image file. Please try a standard JPG or PNG photo.",
            ) from exc

        normalized_mime = "image/jpeg" if content_type == "image/jpg" else content_type

        try:
            return ai.tag_item(raw_bytes, normalized_mime)
        except AIProviderNotConfiguredError as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc
        except AIValidationError as exc:
            raise HTTPException(
                status_code=502,
                detail=f"The AI returned an unexpected label format. Please try again. ({exc})",
            ) from exc
        except AIUpstreamError as exc:
            raise HTTPException(
                status_code=502,
                detail="The AI styling service is temporarily busy. Please try again in a moment.",
            ) from exc

    @app.post(
        "/api/outfits",
        response_model=OutfitsResponse,
        tags=["Styling"],
        dependencies=[Depends(enforce_rate_limit)],
    )
    async def generate_outfits(
        payload: OutfitRequest,
        ai: AIProvider = Depends(provide_ai),
    ) -> OutfitsResponse:
        festival_info = get_festival_by_name_or_id(payload.festival or payload.occasion)
        effective_culture_mode = bool(payload.culture_mode or payload.festival)

        try:
            outfits = ai.generate_outfits(payload, festival_info=festival_info)
        except AIProviderNotConfiguredError as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc
        except AIValidationError as exc:
            raise HTTPException(
                status_code=502,
                detail="The stylist returned an incomplete outfit plan. Please try generating again.",
            ) from exc
        except AIUpstreamError as exc:
            raise HTTPException(
                status_code=502,
                detail="The AI styling service is temporarily busy. Please try again in a moment.",
            ) from exc

        return OutfitsResponse(
            outfits=outfits,
            mode="culture" if effective_culture_mode else "standard",
            provider=ai.provider_name,
        )

    @app.post(
        "/api/travel-plan",
        response_model=TravelPlanResponse,
        tags=["Automations"],
        dependencies=[Depends(enforce_rate_limit)],
    )
    async def create_travel_plan(
        payload: TravelPlanRequest,
        ai: AIProvider = Depends(provide_ai),
    ) -> TravelPlanResponse:
        try:
            plan = ai.generate_travel_plan(payload)
        except AIProviderNotConfiguredError as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc
        except AIValidationError as exc:
            raise HTTPException(
                status_code=502,
                detail="The stylist returned an incomplete travel plan. Please try again.",
            ) from exc
        except AIUpstreamError as exc:
            raise HTTPException(
                status_code=502,
                detail="The AI styling service is temporarily busy. Please try again in a moment.",
            ) from exc

        return TravelPlanResponse(
            summary=plan.summary,
            packing_item_ids=plan.packing_item_ids,
            essentials_checklist=plan.essentials_checklist,
            daily_plan=plan.daily_plan,
            provider=ai.provider_name,
        )

    return app


app = create_app()
