"""SQLAlchemy database layer supporting PostgreSQL (Supabase/Neon/Render) and SQLite."""

from __future__ import annotations

from datetime import datetime, timezone
from sqlalchemy import DateTime, ForeignKey, JSON, String, Text, Boolean, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship, sessionmaker


class Base(DeclarativeBase):
    pass


class UserModel(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    fashion_category: Mapped[str] = mapped_column(String(40), default="All", nullable=False)
    session_token: Mapped[str | None] = mapped_column(String(128), index=True, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )

    wardrobe_items: Mapped[list["WardrobeItemModel"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    state: Mapped["UserStateModel | None"] = relationship(
        back_populates="user", uselist=False, cascade="all, delete-orphan"
    )


class WardrobeItemModel(Base):
    __tablename__ = "wardrobe_items"

    id: Mapped[str] = mapped_column(String(100), primary_key=True)
    user_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    category: Mapped[str] = mapped_column(String(80), default="Tops & Kurtas", nullable=False)
    type: Mapped[str] = mapped_column(String(80), nullable=False)
    colour: Mapped[str] = mapped_column(String(80), nullable=False)
    pattern: Mapped[str] = mapped_column(String(80), default="Solid", nullable=False)
    style: Mapped[str] = mapped_column(String(80), default="Everyday", nullable=False)
    occasions: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    image: Mapped[str] = mapped_column(Text, default="", nullable=False)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[str] = mapped_column(String(64), default="", nullable=False)

    user: Mapped[UserModel] = relationship(back_populates="wardrobe_items")


class UserStateModel(Base):
    """Stores saved looks, AI learning feedback/rotation, calendar, and travel plan per user."""

    __tablename__ = "user_states"

    user_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    saved_looks: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    feedback: Mapped[dict] = mapped_column(
        JSON, default=lambda: {"liked": [], "disliked": [], "wornHistory": []}, nullable=False
    )
    calendar: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    travel_plan: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    user: Mapped[UserModel] = relationship(back_populates="state")


def normalize_database_url(raw_url: str) -> str:
    url = raw_url.strip()
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url[len("postgres://") :]
    if url.startswith("postgresql://") and "+psycopg" not in url:
        return "postgresql+psycopg://" + url[len("postgresql://") :]
    return url


def detect_database_backend(raw_url: str) -> str:
    return "postgresql" if raw_url.strip().startswith(("postgres://", "postgresql")) else "sqlite"


def build_session_factory(raw_url: str):
    url = normalize_database_url(raw_url)
    connect_args = {"check_same_thread": False} if url.startswith("sqlite") else {}
    engine = create_engine(url, connect_args=connect_args, pool_pre_ping=True)
    Base.metadata.create_all(bind=engine)
    return engine, sessionmaker(autocommit=False, autoflush=False, bind=engine)
