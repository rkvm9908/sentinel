# 🛡️ Smart Phishing Guard

**AI-Powered Phishing URL Detection System**

Smart Phishing Guard is an intelligent web application designed to identify potentially malicious URLs and protect users from phishing attacks. It combines AI-powered URL analysis with a modern web interface to help users evaluate suspicious links and understand potential security risks.

The application uses **Google Gemini AI** for URL analysis, while the local Machine Learning model is retained as a reference component for future improvements.

---

## ✨ Features

- **AI-Powered URL Analysis** – Uses Google Gemini AI to analyze submitted URLs and identify potential phishing threats.
- **Risk Score Assessment** – Provides a risk score from 0% to 100% to indicate the potential threat level.
- **URL Validation** – Rejects invalid, unsupported, and potentially unsafe URL formats.
- **AI Explanations** – Provides understandable explanations for scan results when available.
- **Scan History** – Stores and displays previous scan results for authenticated users.
- **User Authentication** – Secure user authentication powered by Supabase.
- **Modern Dashboard** – Clean, responsive interface for scanning URLs and viewing security information.
- **Local ML Reference** – Retains the local ML model as a reference for future development; it is not used as the live prediction engine.

---

## 🧠 How It Works

1. The user enters a URL into the Smart Phishing Guard dashboard.
2. The frontend validates the URL before submitting it.
3. The backend processes the request and performs the configured AI-based analysis.
4. Google Gemini AI evaluates the URL for potential phishing indicators.
5. The application receives the prediction, risk score, and explanation.
6. The result is displayed on the dashboard.
7. Authenticated users can access their previous scan history.

### Detection Workflow

```text
          User
           |
           v
    Enter Website URL
           |
           v
     Frontend Validation
           |
           v
       Backend API
           |
           v
      Gemini AI Analysis
           |
           v
     Risk Assessment
           |
           v
    Prediction + Explanation
           |
           v
       Result Dashboard
           |
           v
     Supabase Scan History
```

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | CSS |
| Icons | Lucide React |
| Backend | Python |
| AI Integration | Google Gemini API |
| Authentication | Supabase Auth |
| Database | Supabase |
| Version Control | Git & GitHub |

---

## 📁 Project Structure

```text
smart-phishing-guard/
│
├── backend/
│   ├── app/
│   ├── models/
│   ├── services/
│   ├── utils/
│   ├── requirements.txt
│   └── ...
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── ...
│
├── ml/
│   └── ...
│
├── .gitignore
└── README.md
```

*Note: The structure above represents the intended high-level organization. Adjust individual folder names to match the actual repository.*

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/smart-phishing-guard.git
```

```bash
cd smart-phishing-guard
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate the environment.

**Windows:**

```powershell
.\venv\Scripts\Activate.ps1
```

**Linux / macOS:**

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the required environment variables using your backend configuration.

Start the backend using the entry point configured in your project.

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the frontend directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

---

## 🔐 Environment Variables

The application requires configuration for its external services.

### Frontend

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase publishable/anon key |

### Backend

Configure the Gemini API key and any other backend-specific settings required by your implementation.

For example:

```env
GEMINI_API_KEY=your_gemini_api_key
```

**Important:** Never expose your Gemini API key or Supabase service-role key in frontend code or commit secret environment files to GitHub.

---

## 📊 Scan Result

Each URL scan is designed to return information such as:

| Field | Description |
|---|---|
| URL | The submitted website URL |
| Prediction | Classification such as Legitimate, Suspicious, or Phishing |
| Risk Score | Estimated risk percentage |
| Message | Summary of the scan result |
| AI Explanation | Explanation of the detected indicators, when available |

### Example API Response

```json
{
  "url": "https://example.com",
  "prediction": "legitimate",
  "risk_score": 12.5,
  "message": "URL appears legitimate",
  "ai_explanation": {
    "available": true,
    "explanation": "No significant phishing indicators were identified."
  }
}
```

*This is an illustrative response. Actual results depend on the configured backend and AI analysis.*

---

## 🗄️ Database & Authentication

Smart Phishing Guard uses Supabase for:

- User authentication.
- User session management.
- Storing scan history.
- Retrieving previous scan results.

Database access should be protected using appropriate Supabase Row Level Security (RLS) policies to ensure users can only access their own records.

---

## 🧪 Testing

You can test the application with different types of URLs.

| Test Case | Example | Expected Behavior |
|---|---|---|
| Valid HTTPS URL | `https://github.com` | Accepted for analysis |
| Invalid URL | `not-a-url` | Rejected |
| Unsupported protocol | `ftp://example.com` | Rejected |
| JavaScript URL | `javascript:alert(1)` | Rejected |
| URL with credentials | `https://user:pass@example.com` | Rejected |
| Invalid port | `https://example.com:99999` | Rejected |
| Reserved test domain | `https://login.example.com` | Accepted or analyzed according to validation rules |

*Acceptance by URL validation does not mean a website is safe. Final classification depends on the analysis result.*

---

## 🔒 Security Considerations

- API keys must be stored securely in environment variables.
- Never expose private credentials in frontend code.
- Validate and sanitize URLs before processing.
- Use HTTPS for production deployments.
- Configure Supabase RLS policies correctly.
- Treat AI predictions as security indicators, not absolute guarantees.
- Avoid opening suspicious URLs directly during testing.

---

## 🚀 Future Enhancements

- Real-time threat intelligence integration.
- Improved phishing detection accuracy.
- Domain reputation and WHOIS analysis.
- SSL certificate and DNS-based analysis.
- Browser extension integration.
- Detailed scan analytics and reporting.
- Enhanced explainable AI results.
- Continuous evaluation using updated phishing datasets.

---

## ⚠️ Disclaimer

Smart Phishing Guard is an educational and security-awareness project designed to assist with identifying potentially malicious URLs.

AI-based predictions may produce false positives or false negatives. A URL classified as legitimate is not guaranteed to be safe.

Always verify suspicious links independently and follow recommended cybersecurity practices.

---

## 👨‍💻 Author

**Mathuprasanth R K**

GitHub: [RKVM](https://github.com/rkvm9908)

---

## ⭐ Support

If you find this project useful, consider giving it a ⭐ on GitHub.

Contributions, suggestions, and feedback are welcome!

**Stay Alert. Stay Secure. Stay Protected. 🛡️**
