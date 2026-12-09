
import type { ScanResult as ScanResultType } from "../types";

interface ScanResultProps {
  result: ScanResultType | null;
}

export default function ScanResult({ result }: ScanResultProps) {
  if (!result) {
    return null;
  }

  const verdictStyles = {
    legitimate: "verdict-legitimate",
    suspicious: "verdict-suspicious",
    phishing: "verdict-phishing",
    unknown: "verdict-unknown",
  };

  const verdictLabels = {
    legitimate: "Legitimate",
    suspicious: "Suspicious",
    phishing: "Phishing",
    unknown: "Unknown",
  };

  const verdictClass =
    verdictStyles[result.prediction] ?? verdictStyles.unknown;

  return (
    <section className="scan-result">
      <div className="scan-result-header">
        <h2>Scan Result</h2>
        <span className={verdictClass}>
          {verdictLabels[result.prediction] ?? "Unknown"}
        </span>
      </div>

      <div className="scan-result-url">
        <strong>URL:</strong>
        <p>{result.url}</p>
      </div>

      <div className="scan-result-score">
        <strong>Risk Score</strong>
        <p>{result.risk_score}/100</p>
      </div>

      {result.message && (
        <div>
          <strong>Message</strong>
          <p>{result.message}</p>
        </div>
      )}

      {result.confidence && (
        <div>
          <strong>Confidence</strong>
          <p>{result.confidence}</p>
        </div>
      )}

      {result.evidence && result.evidence.length > 0 && (
        <div className="scan-evidence">
          <strong>Evidence</strong>
          <ul>
            {result.evidence.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {result.ai_explanation?.explanation && (
        <div className="ai-explanation">
          <strong>AI Explanation</strong>
          <p>{result.ai_explanation.explanation}</p>
        </div>
      )}

      {result.disclaimer && (
        <p className="scan-disclaimer">{result.disclaimer}</p>
      )}

      <div className="scan-engine-info">
        <span>Engine: {result.scan_metadata?.engine ?? "Gemini"}</span>
        <span>
          Model: {result.scan_metadata?.model ?? "Not available"}
        </span>
        <span>Local ML: Not used</span>
      </div>
    </section>
  );
}
