
import { useState, type FormEvent } from "react";

interface URLScannerProps {
  onScan: (url: string) => Promise<void>;
  loading: boolean;
}

export default function URLScanner({
  onScan,
  loading,
}: URLScannerProps) {
  const [url, setUrl] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedURL = url.trim();

    if (!trimmedURL) {
      return;
    }

    await onScan(trimmedURL);
  };

  return (
    <form className="url-scanner" onSubmit={handleSubmit}>
      <input
        type="url"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        placeholder="Enter a URL to scan..."
        required
        disabled={loading}
      />

      <button type="submit" disabled={loading || !url.trim()}>
        {loading ? "Scanning..." : "Scan URL"}
      </button>
    </form>
  );
}
