
import type { HistoryItem } from "../types";

interface ScanHistoryProps {
  history: HistoryItem[];
  loading: boolean;
  error: string | null;
  onSelect: (item: HistoryItem) => void;
  onRefresh: () => void;
}

export default function ScanHistory({
  history,
  loading,
  error,
  onSelect,
  onRefresh,
}: ScanHistoryProps) {
  return (
    <section className="scan-history">
      <div className="scan-history-header">
        <h2>Scan History</h2>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {error && <p className="history-error">{error}</p>}

      {!loading && !error && history.length === 0 && (
        <p>No previous scans found.</p>
      )}

      {history.length > 0 && (
        <div className="history-list">
          {history.map((item) => (
            <button
              type="button"
              key={item.id}
              className="history-item"
              onClick={() => onSelect(item)}
            >
              <div>
                <strong>{item.url}</strong>
                <p>
                  {new Date(item.created_at).toLocaleString()}
                </p>
              </div>

              <div className="history-verdict">
                <span>{item.prediction}</span>
                <span>{Number(item.risk_score).toFixed(1)}/100</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
