import { useState } from "react";
import CodeInput from "./components/CodeInput";
import ReviewResult from "./components/ReviewResult";
import Loader from "./components/Loader";
import { reviewCode } from "./api/reviewApi";
import "./App.css";

function App() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleReview = async () => {
    if (!code.trim()) {
      setError("Please paste some code before reviewing.");
      return;
    }
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const data = await reviewCode(code, language);
      setResult(data);
    } catch (err) {
      setError(err.message || "Something went wrong. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setCode("");
    setResult(null);
    setError("");
  };

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <div className="header-inner">
          <div className="logo-mark">
            <span className="logo-icon">&#9670;</span>
            <span className="logo-text">CodeSense</span>
          </div>
          <p className="header-subtitle">AI-Powered Code Review — BTech SE Lab Practical</p>
        </div>
      </header>

      <main className="app-main">
        <section className="input-section">
          <CodeInput
            code={code}
            setCode={setCode}
            language={language}
            setLanguage={setLanguage}
          />
          <div className="action-row">
            <button className="btn-review" onClick={handleReview} disabled={loading}>
              {loading ? "Analyzing…" : "Review Code"}
            </button>
            <button className="btn-clear" onClick={handleClear} disabled={loading}>
              Clear
            </button>
          </div>
          {error && <div className="error-banner">{error}</div>}
        </section>

        <section className="output-section">
          {loading && <Loader />}
          {result && !loading && <ReviewResult result={result} />}
          {!result && !loading && (
            <div className="empty-state">
              <div className="empty-icon">&#128269;</div>
              <p>Paste your code on the left and click <strong>Review Code</strong> to get AI feedback.</p>
            </div>
          )}
        </section>
      </main>

      <footer className="app-footer">
        <span>Uses OpenRouter LLM API &nbsp;|&nbsp; Node.js + Express + React (Vite)</span>
      </footer>
    </div>
  );
}

export default App;
