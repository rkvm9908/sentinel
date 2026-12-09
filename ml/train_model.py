
import re
import ipaddress
from pathlib import Path
from urllib.parse import urlsplit

import joblib
import numpy as np
import pandas as pd

from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer


ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "data" / "processed" / "urls_cleaned.csv"
MODEL_DIR = ROOT / "ml" / "models"

MODEL_DIR.mkdir(parents=True, exist_ok=True)


def extract_features(url):
    url = str(url).strip()

    try:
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

        features = {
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
                any(
                    domain in hostname.lower()
                    for domain in [
                        "bit.ly", "tinyurl.com", "t.co",
                        "goo.gl", "ow.ly", "is.gd"
                    ]
                )
            ),
        }

        return features

    except (ValueError, TypeError):
        return None


def main():
    print("Loading dataset...")
    df = pd.read_csv(DATA_FILE)

    df = df.dropna(subset=["url", "type"])

    print("Extracting URL features...")
    feature_rows = []

    for url in df["url"]:
        features = extract_features(url)
        feature_rows.append(features)

    valid_indices = [
        i for i, features in enumerate(feature_rows)
        if features is not None
    ]

    X = pd.DataFrame(
        [feature_rows[i] for i in valid_indices]
    )

    y = df.iloc[valid_indices]["type"].map({
        "legitimate": 0,
        "phishing": 1
    })

    valid = y.notna().to_numpy()

    X = X.loc[valid].reset_index(drop=True)
    y = y.loc[valid].reset_index(drop=True).astype(int)

    print(f"Training samples: {len(X)}")

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=42,
        stratify=y
    )

    model = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("classifier", RandomForestClassifier(
            n_estimators=200,
            max_depth=25,
            min_samples_split=5,
            class_weight="balanced",
            random_state=42,
            n_jobs=-1
        ))
    ])

    print("Training Random Forest model...")
    model.fit(X_train, y_train)

    print("\nEvaluating model...")
    predictions = model.predict(X_test)

    print(classification_report(
        y_test,
        predictions,
        target_names=["legitimate", "phishing"]
    ))

    print("Confusion Matrix:")
    print(confusion_matrix(y_test, predictions))

    model_path = MODEL_DIR / "phishing_model.joblib"
    joblib.dump(model, model_path)

    feature_path = MODEL_DIR / "feature_names.joblib"
    joblib.dump(list(X.columns), feature_path)

    print(f"\nModel saved: {model_path}")


if __name__ == "__main__":
    main()
