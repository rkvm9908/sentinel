
import os
import logging
from pathlib import Path
from urllib.parse import urlsplit

from dotenv import load_dotenv
from supabase import create_client, Client

from fastapi import (
    FastAPI,
    HTTPException,
    Header,
    Query,
)
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.gemini_service import analyze_url


# --------------------------------------------------
# Configuration
# --------------------------------------------------

ENV_PATH = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(ENV_PATH)

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# --------------------------------------------------
# FastAPI Application
# --------------------------------------------------

app = FastAPI(
    title="Smart Phishing Guard API",
    description="Gemini-powered phishing URL detection",
    version="3.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://sentinel-sable-mu.vercel.app",
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)


# --------------------------------------------------
# Request Model
# --------------------------------------------------

class URLRequest(BaseModel):
    url: str = Field(min_length=1, max_length=4096)


# --------------------------------------------------
# URL Validation
# --------------------------------------------------

def validate_url(url: str):
    url = url.strip()

    try:
        parsed = urlsplit(url)

        if (
            parsed.scheme.lower() not in {"http", "https"}
            or not parsed.hostname
            or parsed.username is not None
            or parsed.password is not None
            or any(char.isspace() for char in url)
        ):
            raise ValueError()

        _ = parsed.port

        return url

    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Enter a valid HTTP or HTTPS URL.",
        )


# --------------------------------------------------
# Supabase Authentication
# --------------------------------------------------

def get_authenticated_user(authorization: str | None):
    """
    Returns (Supabase client, user ID).

    No Authorization header = anonymous user.
    Invalid Authorization header = reject request.
    """

    if not authorization:
        return None, None

    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Invalid authorization format.",
        )

    token = authorization[7:].strip()

    if not token:
        raise HTTPException(
            status_code=401,
            detail="Missing access token.",
        )

    if not SUPABASE_URL or not SUPABASE_KEY:
        raise HTTPException(
            status_code=503,
            detail="Authentication service is not configured.",
        )

    try:
        # Create a separate client for this request.
        # This avoids sharing user authentication state.
        supabase: Client = create_client(
            SUPABASE_URL,
            SUPABASE_KEY,
        )

        # Verify the JWT with Supabase Auth.
        auth_response = supabase.auth.get_user(token)

        user = auth_response.user

        if not user:
            raise HTTPException(
                status_code=401,
                detail="Invalid or expired access token.",
            )

        # Apply the user's JWT to PostgREST.
        # RLS policies will enforce user-specific access.
        supabase.postgrest.auth(token)

        return supabase, str(user.id)

    except HTTPException:
        raise

    except Exception as exc:
        logger.warning(
            "Authentication failed: %s",
            type(exc).__name__,
        )

        raise HTTPException(
            status_code=401,
            detail="Authentication failed. Please log in again.",
        )


# --------------------------------------------------
# Root Endpoint
# --------------------------------------------------

@app.get("/")
def root():
    return {
        "message": "Smart Phishing Guard API is running",
        "status": "success",
        "engine": "Gemini",
        "local_ml": "reference_only",
        "authentication": "Supabase",
    }


# --------------------------------------------------
# Health Endpoint
# --------------------------------------------------

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "smart-phishing-guard",
        "engine": "gemini",
        "local_ml": "preserved_not_used",
        "authentication": (
            "configured"
            if SUPABASE_URL and SUPABASE_KEY
            else "not_configured"
        ),
    }


# --------------------------------------------------
# URL Prediction Endpoint
# --------------------------------------------------

@app.post("/api/predict")
def predict(
    request: URLRequest,
    authorization: str | None = Header(default=None),
):
    url = validate_url(request.url)

    # Verify user if an access token is supplied.
    supabase, user_id = get_authenticated_user(authorization)

    try:
        # Gemini remains the only live scanning engine.
        result = analyze_url(url)

    except RuntimeError as exc:
        raise HTTPException(
            status_code=503,
            detail=str(exc),
        )

    # Anonymous users can scan without saving history.
    if not user_id:
        result["user_type"] = "anonymous"
        result["history_saved"] = False
        return result

    # Save authenticated user's scan.
    try:
        supabase.table("scan_history").insert({
            "user_id": user_id,
            "url": result["url"],
            "prediction": result["prediction"],
            "risk_score": result["risk_score"],
            "result": result,
        }).execute()

        result["user_type"] = "authenticated"
        result["history_saved"] = True

    except Exception as exc:
        logger.exception(
            "Scan history save failed: %s",
            type(exc).__name__,
        )

        # Preserve the scan result even if history saving fails.
        result["user_type"] = "authenticated"
        result["history_saved"] = False

    return result


# --------------------------------------------------
# Scan History Endpoint
# --------------------------------------------------

@app.get("/api/history")
def get_scan_history(
    authorization: str | None = Header(default=None),
    limit: int = Query(default=20, ge=1, le=100),
):
    supabase, user_id = get_authenticated_user(authorization)

    if not user_id:
        raise HTTPException(
            status_code=401,
            detail="Login required to view scan history.",
        )

    try:
        response = (
            supabase
            .table("scan_history")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .limit(limit)
            .execute()
        )

        return {
            "status": "success",
            "count": len(response.data),
            "history": response.data,
        }

    except Exception as exc:
        logger.exception(
            "History retrieval failed: %s",
            type(exc).__name__,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve scan history.",
        )
