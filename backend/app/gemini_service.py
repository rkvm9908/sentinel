
import os
import json
from pathlib import Path
from urllib.parse import urlsplit

from google import genai
from google.genai import types
from dotenv import load_dotenv
from datetime import datetime, timezone

# Load backend environment variables
ENV_PATH = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(ENV_PATH)

API_KEY = os.getenv("GEMINI_API_KEY")
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

client = genai.Client(api_key=API_KEY) if API_KEY else None


def analyze_url(url: str):
    """
    Gemini is the primary URL threat assessment engine.
    Local ML is intentionally not called here.
    """

    if not client:
        raise RuntimeError("Gemini API is not configured.")

    prompt = f"""
You are an expert cybersecurity URL threat analysis assistant.

Analyze the following URL based ONLY on the URL string and your
available knowledge.

URL: {url}

Classify it into exactly one of these verdicts:
- legitimate
- suspicious
- phishing
- unknown

Analysis instructions:
1. Examine URL structure, hostname, subdomains and path.
2. Look for impersonation indicators and suspicious URL patterns.
3. Consider misleading domains, IP-based hosts and URL obfuscation.
4. Do not assume a website is malicious only because its URL
   contains words such as login, account or secure.
5. Do not claim that you visited, opened or verified the website.
6. Do not invent DNS, SSL certificate, domain reputation,
   registration or threat-feed information.
7. If evidence is insufficient, use unknown.
8. A URL-only analysis cannot guarantee website safety.

Return ONLY valid JSON using this exact structure:

{{
  "prediction": "legitimate",
  "risk_score": 10,
  "confidence": "medium",
  "message": "Short verdict message",
  "evidence": [
    "URL-based observation"
  ],
  "explanation": "Beginner-friendly explanation"
}}

Additional requirements:
- risk_score must be an integer from 0 to 100.
- risk_score is a heuristic risk index, NOT a verified probability.
- confidence must be low, medium or high.
- For unknown, use risk_score 0 and clearly explain insufficient evidence.
- Evidence must describe URL-visible indicators only.
- Do not include Markdown fences or text outside JSON.
"""

    try:
        response = client.models.generate_content(
            model=MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.2,
            ),
        )

        if not response.text:
            raise RuntimeError("Gemini returned an empty response.")

        data = json.loads(response.text)

        prediction = str(data.get("prediction", "")).lower()

        allowed_predictions = {
            "legitimate",
            "suspicious",
            "phishing",
            "unknown",
        }

        if prediction not in allowed_predictions:
            raise ValueError("Invalid Gemini prediction.")

        risk_score = data.get("risk_score")

        if (
            isinstance(risk_score, bool)
            or not isinstance(risk_score, (int, float))
            or not 0 <= risk_score <= 100
        ):
            raise ValueError("Invalid Gemini risk score.")

        confidence = str(data.get("confidence", "low")).lower()

        if confidence not in {"low", "medium", "high"}:
            confidence = "low"

        evidence = data.get("evidence", [])

        if not isinstance(evidence, list):
            evidence = []

        explanation = data.get("explanation")

        if not isinstance(explanation, str) or not explanation.strip():
            explanation = "No explanation was generated."

        message = data.get("message")

        if not isinstance(message, str) or not message.strip():
            message = f"URL classified as {prediction}."

        return {
            "url": url,
            "prediction": prediction,
            "risk_score": round(float(risk_score), 2),
            "message": message,
            "source": "gemini",
            "confidence": confidence,
            "scan_metadata": {
                "engine": "Gemini",
                "model": MODEL,
                "analysis_type": "URL-based threat assessment",
                "scanned_at": datetime.now(timezone.utc).isoformat(),
                "local_ml_used": False
            },
            "evidence": evidence,
            "ai_explanation": {
                "available": True,
                "explanation": explanation,
            },
            "local_ml": {
                "status": "preserved_not_used",
                "message": "Local ML model is retained for reference and is not involved in this scan.",
            },
            "disclaimer": (
                "This assessment is based on URL analysis. "
                "It does not verify the live website or guarantee safety."
            ),
        }

    except (json.JSONDecodeError, ValueError) as exc:
        print("Gemini response validation error:", str(exc))
        raise RuntimeError(
            "Gemini returned an invalid threat assessment. Please retry."
        )

    except RuntimeError:
        raise

    except Exception as exc:
        print("Gemini API Error:", type(exc).__name__, str(exc))
        raise RuntimeError(
            "Gemini threat analysis is temporarily unavailable."
        )
