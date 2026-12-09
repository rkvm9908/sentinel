
import { useCallback, useEffect, useState } from "react";

import {
  ShieldCheck,
  Menu,
  Activity,
  ScanLine,
  History,
  Settings,
  Sparkles,
  LockKeyhole,
  ArrowUpRight,
  Shield,
  Zap,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "./hooks/useAuth";

import AuthButton from "./components/AuthButton";
import Sidebar from "./components/Sidebar";
import URLScanner from "./components/URLScanner";
import ScanResult from "./components/ScanResult";
import ScanHistory from "./components/ScanHistory";

import { scanURL } from "./services/scanService";
import { getScanHistory } from "./services/historyService";
import BackendStatus from "./components/BackendStatus";

import type {
  ScanResult as ScanResultType,
  HistoryItem,
} from "./types";

function App() {
  const { user, loading: authLoading } = useAuth();

  const [activePage, setActivePage] = useState("dashboard");

  const [result, setResult] = useState<ScanResultType | null>(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Load authenticated user's scan history
  const loadHistory = useCallback(async () => {
    if (!user) {
      setHistory([]);
      return;
    }

    setHistoryLoading(true);
    setHistoryError(null);

    try {
      const data = await getScanHistory();
      setHistory(data);
    } catch (error) {
      setHistoryError(
        error instanceof Error
          ? error.message
          : "Unable to load scan history."
      );
    } finally {
      setHistoryLoading(false);
    }
  }, [user]);

  // Load history when authentication changes

useEffect(() => {
  if (authLoading || !user) return;

  let cancelled = false;

  const fetchHistory = async () => {
    setHistoryLoading(true);

    try {
      const data = await getScanHistory();

      if (!cancelled) {
        setHistory(data);
        setHistoryError(null);
      }
    } catch (error) {
      if (!cancelled) {
        setHistoryError(
          error instanceof Error
            ? error.message
            : "Unable to load scan history."
        );
      }
    } finally {
      if (!cancelled) {
        setHistoryLoading(false);
      }
    }
  };

  void fetchHistory();

  return () => {
    cancelled = true;
  };
}, [user, authLoading]);

  // Scan URL
  const handleScan = async (url: string) => {
    setScanLoading(true);
    setScanError(null);
    setResult(null);

    try {
      const data = await scanURL(url);
      setResult(data);

      if (data.history_saved) {
        await loadHistory();
      }
    } catch (error) {
      setScanError(
        error instanceof Error
          ? error.message
          : "Something went wrong while scanning."
      );
    } finally {
      setScanLoading(false);
    }
  };

  // Open previous scan
  const handleHistorySelect = (item: HistoryItem) => {
    setResult(item.result);
    setScanError(null);
    setActivePage("dashboard");
    setSidebarOpen(false);
  };

  // Navigation
  const handleNavigation = (page: string) => {
    setActivePage(page);
    setSidebarOpen(false);

    if (page === "history" && user) {
      void loadHistory();
    }
  };

  const pageDetails = {
    dashboard: {
      label: "SECURITY OVERVIEW",
      title: "Dashboard",
    },
    history: {
      label: "ACTIVITY MONITOR",
      title: "Scan History",
    },
    settings: {
      label: "SYSTEM CONFIGURATION",
      title: "Settings",
    },
  };

  const currentPage =
    pageDetails[activePage as keyof typeof pageDetails] ??
    pageDetails.dashboard;

  if (authLoading) {
    return (
      <div className="app-loading">
        <div className="loading-logo">
          <ShieldCheck size={34} />
        </div>

        <h2>Smart Phishing Guard</h2>

        <p>Initializing security workspace...</p>

        <div className="loading-line" />
      </div>
    );
  }

  return (
    <div className="app-container">

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}

      {/* Sidebar */}
      <div
        className={
          sidebarOpen
            ? "sidebar-wrapper open"
            : "sidebar-wrapper"
        }
      >
        <Sidebar
          activePage={activePage}
          onNavigate={handleNavigation}
        />
      </div>

      {/* Main Application */}
      <main className="main-content">

        {/* Top Navigation */}
        <header className="topbar">

          <div className="topbar-left">

            <button
              type="button"
              className="mobile-menu-button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle navigation"
              aria-expanded={sidebarOpen}
            >
              <Menu size={21} />
            </button>

            <div className="topbar-breadcrumb">
              <span>Workspace</span>
              <ChevronRight size={14} />
              <strong>{currentPage.title}</strong>
            </div>

          </div>

          <div className="topbar-actions">

            <div className="system-status">
              <span className="status-indicator" />
              <span>AI ENGINE</span>
            </div>
            <BackendStatus />
            {user ? (
              <span className="user-email">
                {user.email}
              </span>
            ) : (
              <span className="anonymous-label">
                Anonymous User
              </span>
            )}

            <AuthButton />

          </div>

        </header>

        {/* =================================
            DASHBOARD
        ================================= */}

        {activePage === "dashboard" && (
          <section className="page-content">

            {/* Dashboard Heading */}
            <div className="dashboard-hero">

              <div className="dashboard-hero-content">

                <div className="hero-eyebrow">
                  <span className="hero-eyebrow-dot" />
                  {currentPage.label}
                </div>

                <h1>
                  Stay ahead of
                  <span> phishing threats.</span>
                </h1>

                <p>
                  Inspect suspicious URLs with AI-assisted
                  security analysis. Identify potential
                  threats before interacting with unknown
                  websites.
                </p>

                <div className="hero-features">

                  <div>
                    <ShieldCheck size={15} />
                    <span>URL Security Analysis</span>
                  </div>

                  <div>
                    <Sparkles size={15} />
                    <span>Gemini AI</span>
                  </div>

                </div>

              </div>

              <div className="hero-visual">

                <div className="hero-orbit orbit-one" />
                <div className="hero-orbit orbit-two" />

                <div className="hero-shield">
                  <ShieldCheck size={67} strokeWidth={1.35} />
                </div>

                <div className="hero-floating-icon floating-one">
                  <LockKeyhole size={17} />
                </div>

                <div className="hero-floating-icon floating-two">
                  <Activity size={17} />
                </div>

              </div>

              <div className="hero-bottom-line">
                <span>SMART PHISHING GUARD</span>
                <span>INTELLIGENT URL INSPECTION</span>
              </div>

            </div>

            {/* Scanner Workspace */}
            <div className="section-heading">

              <div>
                <div className="section-kicker">
                  <ScanLine size={15} />
                  SECURITY SCANNER
                </div>

                <h2>Analyze a website</h2>

                <p>
                  Enter a URL to inspect its security risk.
                </p>
              </div>

              <div className="scanner-engine-badge">
                <span />
                Gemini AI
              </div>

            </div>

            <div className="scanner-section">

              <div className="scanner-intro">

                <div className="scanner-icon">
                  <Shield size={23} />
                </div>

                <div>
                  <h3>URL Threat Detection</h3>
                  <p>
                    Submit a website address for security analysis.
                  </p>
                </div>

              </div>

              <URLScanner
                onScan={handleScan}
                loading={scanLoading}
              />

              {scanError && (
                <div className="error-message" role="alert">
                  <Shield size={17} />
                  <span>{scanError}</span>
                </div>
              )}

              {scanLoading && (
                <div className="scan-loading">

                  <div className="scan-loading-icon">
                    <Activity size={20} />
                  </div>

                  <div className="scan-loading-content">
                    <strong>Analyzing website security</strong>

                    <p>
                      Gemini AI is inspecting the submitted URL...
                    </p>
                  </div>

                  <div className="scan-loading-spinner" />

                </div>
              )}

              <div className="scanner-note">
                <LockKeyhole size={14} />
                <span>
                  Analysis results are provided as security
                  assessments, not guarantees of website safety.
                </span>
              </div>

              <ScanResult result={result} />

            </div>

            {/* Security Information */}
            <div className="section-heading information-heading">

              <div>
                <div className="section-kicker">
                  <Zap size={15} />
                  PLATFORM OVERVIEW
                </div>

                <h2>How the scanner works</h2>
              </div>

            </div>

            <div className="information-grid">

              <div className="information-card">

                <div className="information-icon">
                  <ScanLine size={20} />
                </div>

                <h3>01. URL Inspection</h3>

                <p>
                  Submit a website URL for analysis of
                  suspicious characteristics.
                </p>

                <ArrowUpRight className="information-arrow" size={17} />

              </div>

              <div className="information-card">

                <div className="information-icon">
                  <Sparkles size={20} />
                </div>

                <h3>02. AI Assessment</h3>

                <p>
                  Gemini AI evaluates the submitted URL
                  and provides a security assessment.
                </p>

                <ArrowUpRight className="information-arrow" size={17} />

              </div>

              <div className="information-card">

                <div className="information-icon">
                  <History size={20} />
                </div>

                <h3>03. Scan History</h3>

                <p>
                  Access previously saved scan results
                  through your authenticated account.
                </p>

                <ArrowUpRight className="information-arrow" size={17} />

              </div>

            </div>

            {/* Engine Information */}
            <div className="engine-information">

              <div className="engine-info-icon">
                <Activity size={20} />
              </div>

              <div className="engine-info-content">
                <strong>Detection Engine</strong>

                <p>
                  Gemini AI · gemini-3.5-flash-lite
                </p>

                <span>
                  Local ML model is retained for reference
                  and is not used during live scanning.
                </span>
              </div>

              <div className="engine-info-status">
                <span />
                AI-ASSISTED
              </div>

            </div>

          </section>
        )}

        {/* =================================
            SCAN HISTORY
        ================================= */}

        {activePage === "history" && (
          <section className="page-content">

            <div className="inner-page-header">

              <div className="section-kicker">
                <History size={15} />
                {currentPage.label}
              </div>

              <h1>Scan History</h1>

              <p>
                Review and revisit your previous website
                security assessments.
              </p>

            </div>

            <div className="history-overview">

              <div className="history-overview-icon">
                <History size={22} />
              </div>

              <div>
                <strong>Your security activity</strong>

                <p>
                  {user
                    ? "Your saved URL scan records."
                    : "Sign in to access your personal scan history."}
                </p>
              </div>

              <div className="history-count">
                {history.length}
                <span>RECORDS</span>
              </div>

            </div>

            {user ? (
              <ScanHistory
                history={history}
                loading={historyLoading}
                error={historyError}
                onSelect={handleHistorySelect}
                onRefresh={loadHistory}
              />
            ) : (
              <div className="login-required">

                <div className="login-required-icon">
                  <LockKeyhole size={27} />
                </div>

                <h3>Authentication Required</h3>

                <p>
                  Sign in with Google to securely access
                  your personal scan history.
                </p>

                <AuthButton />

              </div>
            )}

          </section>
        )}

        {/* =================================
            SETTINGS
        ================================= */}

        {activePage === "settings" && (
          <section className="page-content">

            <div className="inner-page-header">

              <div className="section-kicker">
                <Settings size={15} />
                {currentPage.label}
              </div>

              <h1>Settings</h1>

              <p>
                Manage your account and review application
                detection engine information.
              </p>

            </div>

            <div className="settings-layout">

              <div className="settings-section">

                <div className="settings-card-heading">
                  <div className="settings-icon">
                    <ShieldCheck size={20} />
                  </div>

                  <div>
                    <h3>Account Information</h3>

                    <p>
                      Your authentication details.
                    </p>
                  </div>
                </div>

                <div className="settings-detail">
                  <span>Account status</span>

                  <strong>
                    {user ? "Authenticated" : "Anonymous"}
                  </strong>
                </div>

                <div className="settings-detail">
                  <span>Email address</span>

                  <strong className="settings-email">
                    {user?.email ?? "Not signed in"}
                  </strong>
                </div>

                <div className="settings-auth-action">
                  <AuthButton />
                </div>

              </div>

              <div className="settings-section">

                <div className="settings-card-heading">
                  <div className="settings-icon">
                    <Sparkles size={20} />
                  </div>

                  <div>
                    <h3>AI Engine</h3>

                    <p>
                      Current application analysis configuration.
                    </p>
                  </div>
                </div>
                <div className="settings-detail">
                  <span>AI Provider</span>
                  <strong>Gemini AI</strong>
                </div>
                <div className="settings-detail">
                  <span>Model</span>
                  <strong>gemini-3.5-flash-lite</strong>
                </div>
                <div className="settings-detail">
                  <span>Local ML</span>
                  <strong>rkvm-1.3.4</strong>
                </div>

              </div>

              <div className="settings-section settings-security-note">

                <div className="settings-card-heading">
                  <div className="settings-icon">
                    <LockKeyhole size={20} />
                  </div>

                  <div>
                    <h3>Security Information</h3>

                    <p>
                      Important application information.
                    </p>
                  </div>
                </div>

                <p>
                  AI-generated security assessments can
                  contain inaccuracies. Always verify
                  suspicious websites independently.
                </p>

              </div>

            </div>

          </section>
        )}

        {/* =================================
            FOOTER
        ================================= */}

        <footer className="app-footer">

          <div className="footer-brand">
            <ShieldCheck size={16} />
            <span>SMART PHISHING GUARD</span>
          </div>

          <p>
            AI-assisted website security analysis
          </p>

          <span className="footer-version">
            SENTINEL
          </span>

        </footer>

      </main>
    </div>
  );
}

export default App;
