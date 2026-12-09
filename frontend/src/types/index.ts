
export type Prediction =
  | "legitimate"
  | "suspicious"
  | "phishing"
  | "unknown";

export interface AIExplanation {
  available?: boolean;
  explanation?: string;
  summary?: string;
  [key: string]: unknown;
}

export interface ScanMetadata {
  engine?: string;
  model?: string;
  analysis_type?: string;
  scanned_at?: string;
  local_ml_used?: boolean;
  [key: string]: unknown;
}

export interface ScanResult {
  url: string;
  prediction: Prediction;
  risk_score: number;
  message?: string;
  source?: string;
  confidence?: string;
  evidence?: string[];
  ai_explanation?: AIExplanation;
  local_ml?: Record<string, unknown>;
  scan_metadata?: ScanMetadata;
  disclaimer?: string;
  user_type?: "anonymous" | "authenticated";
  history_saved?: boolean;
}

export interface HistoryItem {
  id: string;
  user_id: string;
  url: string;
  prediction: Prediction;
  risk_score: number;
  result: ScanResult;
  created_at: string;
}
