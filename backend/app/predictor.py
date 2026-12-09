
import re
import ipaddress
from pathlib import Path
from urllib.parse import urlsplit

import joblib
import pandas as pd
from fastapi import HTTPException

ROOT = Path(__file__).resolve().parents[2]
MODEL_PATH = ROOT / "ml" / "models" / "phishing_model.joblib"

model = joblib.load(MODEL_PATH)


def extract_features(url: str):
    parsed = urlsplit(url)
    hostname = parsed.hostname or ""
    path = parsed.path or ""
    query = parsed.query or ""
    scheme = parsed.scheme.lower()

    try:
        ipaddress.ip_address(hostname)
        is_ip = 1
    except ValueError:
        is_ip = 0

    return {
        "url_length": len(url),
        "hostname_length": len(hostname),
        "path_length": len(path),
        "query_length": len(query),
        "dot_count": url.count("."),
        "hyphen_count": url.count("-"),
        "underscore_count": url.count("_"),
        "slash_count": url.count("/"),
        "question_count": url.count("?"),
        "equal_count": url.count("="),
        "at_count": url.count("@"),
        "ampersand_count": url.count("&"),
        "digit_count": sum(c.isdigit() for c in url),
        "letter_count": sum(c.isalpha() for c in url),
        "special_char_count": sum(not c.isalnum() for c in url),
        "subdomain_count": max(0, len(hostname.split(".")) - 2),
        "https": int(scheme == "https"),
        "http": int(scheme == "http"),
        "ftp": int(scheme == "ftp"),
        "has_ip": is_ip,
        "has_port": int(parsed.port is not None),
        "has_fragment": int(bool(parsed.fragment)),
        "has_query": int(bool(query)),
        "has_suspicious_word": int(
            bool(re.search(
                r"login|verify|secure|account|update|banking|signin|password",
                url,
                re.IGNORECASE
            ))
        ),
        "has_shortening_service": int(
            any(domain in hostname.lower() for domain in [
                "bit.ly", "tinyurl.com", "t.co",
                "goo.gl", "ow.ly", "is.gd"
            ])
        ),
    }


def predict_url(url: str):
    try:
        parsed = urlsplit(url)

        if parsed.scheme.lower() not in {"http", "https", "ftp"}:
            raise ValueError("Unsupported URL scheme")

        if not parsed.hostname:
            raise ValueError("URL must contain a valid hostname")

        features = extract_features(url)

    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    X = pd.DataFrame([features])
    probabilities = model.predict_proba(X)[0]

    phishing_probability = float(probabilities[1])
    risk_score = round(phishing_probability * 100, 2)

    prediction = "phishing" if phishing_probability >= 0.5 else "legitimate"

    return {
        "url": url,
        "prediction": prediction,
        "risk_score": risk_score,
        "message": (
            "Potential phishing URL detected"
            if prediction == "phishing"
            else "URL appears legitimate"
        )
    }
