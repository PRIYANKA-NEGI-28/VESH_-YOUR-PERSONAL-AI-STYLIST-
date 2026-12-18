"""FastAPI entrypoint for AI Wardrobe Stylist (VESH)."""

from __future__ import annotations

from io import BytesIO
import uuid
from fastapi import Depends, FastAPI, File, Header, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError
from sqlalchemy.orm import Session

from app.ai_provider import (
    AIProvider,
    AIProviderNotConfiguredError,
    AIUpstreamError,
    AIValidationError,
    get_ai_provider,
)
from app.auth_utils import generate_session_token, hash_password, verify_password
from app.config import Settings, get_settings
from app.database import (
    UserModel,
    UserStateModel,
    WardrobeItemModel,
    build_session_factory,
    detect_database_backend,
)
from app.festivals import FESTIVALS, get_festival_by_name_or_id
from app.rate_limit import InMemoryRateLimiter
from app.schemas import (
    AuthLoginRequest,
    AuthRegisterRequest,
    AuthUserResponse,
    FestivalsResponse,
    HealthResponse,
    ItemTagResult,
    OutfitRequest,
    OutfitsResponse,
    ProfileUpdateRequest,
    SyncedWardrobeItem,
    TravelPlanRequest,
    TravelPlanResponse,
    UserStatePayload,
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
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["*"],
    )

    limiter = InMemoryRateLimiter(
        max_requests=cfg.rate_limit_requests,
        window_seconds=cfg.rate_limit_window_seconds,
    )
    engine, session_local = build_session_factory(cfg.database_url)
    app.state.settings = cfg
    app.state.rate_limiter = limiter
    app.state.db_engine = engine
    app.state.db_session_factory = session_local

    def get_db():
        db = app.state.db_session_factory()
        try:
            yield db
        finally:
            db.close()

    def get_current_user(
        authorization: str | None = Header(default=None),
        db: Session = Depends(get_db),
    ) -> UserModel:
        if not authorization or not authorization.lower().startswith("bearer "):
            raise HTTPException(status_code=401, detail="Authentication required.")
        token = authorization.split(" ", 1)[1].strip()
        if not token:
            raise HTTPException(status_code=401, detail="Invalid session token.")
        user = db.query(UserModel).filter(UserModel.session_token == token).first()
        if not user:
            raise HTTPException(status_code=401, detail="Session expired. Please log in again.")
        return user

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
            database=detect_database_backend(current.database_url),
        )

    @app.post("/api/auth/register", response_model=AuthUserResponse, tags=["Auth"])
    async def register_user(
        payload: AuthRegisterRequest,
        db: Session = Depends(get_db),
    ) -> AuthUserResponse:
        email = payload.email.strip().lower()
        existing = db.query(UserModel).filter(UserModel.email == email).first()
        if existing:
            raise HTTPException(
                status_code=409,
                detail="An account with this email already exists. Please log in instead.",
            )
        token = generate_session_token()
        user = UserModel(
            id=f"user-{uuid.uuid4().hex[:12]}",
            name=payload.name.strip(),
            email=email,
            password_hash=hash_password(payload.password),
            fashion_category=payload.fashion_category.strip() or "All",
            session_token=token,
        )
        db.add(user)
        db.add(UserStateModel(user_id=user.id))
        db.commit()
        db.refresh(user)
        return AuthUserResponse(
            id=user.id,
            name=user.name,
            email=user.email,
            fashion_category=user.fashion_category,
            token=token,
        )

    @app.post("/api/auth/login", response_model=AuthUserResponse, tags=["Auth"])
    async def login_user(
        payload: AuthLoginRequest,
        db: Session = Depends(get_db),
    ) -> AuthUserResponse:
        email = payload.email.strip().lower()
        user = db.query(UserModel).filter(UserModel.email == email).first()
        if not user or not verify_password(payload.password, user.password_hash):
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password. If you are new here, switch to Sign Up.",
            )
        token = generate_session_token()
        user.session_token = token
        db.commit()
        return AuthUserResponse(
            id=user.id,
            name=user.name,
            email=user.email,
            fashion_category=user.fashion_category,
            token=token,
        )

    @app.patch("/api/auth/profile", response_model=AuthUserResponse, tags=["Auth"])
    async def update_profile(
        payload: ProfileUpdateRequest,
        user: UserModel = Depends(get_current_user),
        db: Session = Depends(get_db),
    ) -> AuthUserResponse:
        user.fashion_category = payload.fashion_category.strip() or "All"
        db.commit()
        return AuthUserResponse(
            id=user.id,
            name=user.name,
            email=user.email,
            fashion_category=user.fashion_category,
            token=user.session_token or "",
        )

    @app.get("/api/state", response_model=UserStatePayload, tags=["Database Sync"])
    async def get_user_state(
        user: UserModel = Depends(get_current_user),
        db: Session = Depends(get_db),
    ) -> UserStatePayload:
        rows = (
            db.query(WardrobeItemModel)
            .filter(WardrobeItemModel.user_id == user.id)
            .order_by(WardrobeItemModel.created_at.desc())
            .all()
        )
        prefix = f"{user.id}::"
        wardrobe = [
            SyncedWardrobeItem(
                id=r.id[len(prefix) :] if r.id.startswith(prefix) else r.id,
                name=r.name,
                category=r.category,
                type=r.type,
                colour=r.colour,
                pattern=r.pattern,
                style=r.style,
                occasions=r.occasions or [],
                image=r.image,
                isDemo=r.is_demo,
                createdAt=r.created_at,
            )
            for r in rows
        ]
        state = db.query(UserStateModel).filter(UserStateModel.user_id == user.id).first()
        if not state:
            return UserStatePayload(wardrobe=wardrobe)
        return UserStatePayload(
            wardrobe=wardrobe,
            saved_looks=state.saved_looks or [],
            feedback=state.feedback or {"liked": [], "disliked": [], "wornHistory": []},
            calendar=state.calendar or [],
            travel_plan=state.travel_plan,
        )

    @app.put("/api/state", tags=["Database Sync"])
    async def save_user_state(
        payload: UserStatePayload,
        user: UserModel = Depends(get_current_user),
        db: Session = Depends(get_db),
    ) -> dict:
        db.query(WardrobeItemModel).filter(WardrobeItemModel.user_id == user.id).delete()
        seen_ids: set[str] = set()
        for item in payload.wardrobe:
            if item.id in seen_ids:
                continue
            seen_ids.add(item.id)
            db.add(
                WardrobeItemModel(
                    id=f"{user.id}::{item.id}" if not item.id.startswith(f"{user.id}::") else item.id,
                    user_id=user.id,
                    name=item.name or item.type,
                    category=item.category or "Tops & Kurtas",
                    type=item.type,
                    colour=item.colour,
                    pattern=item.pattern or "Solid",
                    style=item.style or "Everyday",
                    occasions=item.occasions or [],
                    image=item.image or "",
                    is_demo=bool(item.isDemo),
                    created_at=item.createdAt or "",
                )
            )

        state = db.query(UserStateModel).filter(UserStateModel.user_id == user.id).first()
        if not state:
            state = UserStateModel(user_id=user.id)
            db.add(state)
        state.saved_looks = payload.saved_looks
        state.feedback = payload.feedback
        state.calendar = payload.calendar
        state.travel_plan = payload.travel_plan
        db.commit()
        return {"status": "saved", "wardrobe_count": len(seen_ids)}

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
