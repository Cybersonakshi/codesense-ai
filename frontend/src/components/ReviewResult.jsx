import { useState } from "react";

function ReviewResult({ result }) {
  const [copied, setCopied] = useState(false);
  const bugs = result.bugs || [];
  const improvements = result.improvements || [];
  const optimizedCode = result.optimizedCode || "";
  const summary = result.summary || "";

  const handleCopy = () => {
    navigator.clipboard.writeText(optimizedCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="result-wrap">
      {/* Summary */}
      {summary && (
        <div className="result-card">
          <div className="card-header">
            <span className="card-icon">&#128221;</span>
            <span className="card-title">Summary</span>
          </div>
          <div className="card-body">
            <p className="summary-text">{summary}</p>
          </div>
        </div>
      )}

      {/* Bugs */}
      <div className="result-card">
        <div className="card-header">
          <span className="card-icon">&#128030;</span>
          <span className="card-title">Bugs Found</span>
          <span className={`badge ${bugs.length > 0 ? "badge-red" : "badge-green"}`}>
            {bugs.length} {bugs.length === 1 ? "issue" : "issues"}
          </span>
        </div>
        <div className="card-body">
          {bugs.length === 0 ? (
            <p className="no-issues">&#10003; No bugs detected.</p>
          ) : (
            <ul className="bug-list">
              {bugs.map((b, i) => (
                <li key={i} className="bug-item">
                  {b.line && <span className="bug-line">{b.line}</span>}
                  <span className="bug-desc">{b.issue}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Improvements */}
      <div className="result-card">
        <div className="card-header">
          <span className="card-icon">&#9889;</span>
          <span className="card-title">Improvements</span>
          <span className={`badge ${improvements.length > 0 ? "badge-yellow" : "badge-green"}`}>
            {improvements.length} {improvements.length === 1 ? "tip" : "tips"}
          </span>
        </div>
        <div className="card-body">
          {improvements.length === 0 ? (
            <p className="no-issues">&#10003; Code looks good!</p>
          ) : (
            <ul className="improvement-list">
              {improvements.map((imp, i) => (
                <li key={i} className="improvement-item">
                  <span className="improvement-dot" />
                  <span className="improvement-text">{imp.suggestion}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Optimized Code */}
      {optimizedCode && (
        <div className="result-card">
          <div className="card-header">
            <span className="card-icon">&#10024;</span>
            <span className="card-title">Optimized Code</span>
            <span className="badge badge-green">AI Rewritten</span>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <div className="code-block-wrap">
              <button className="copy-btn" onClick={handleCopy}>
                {copied ? "Copied!" : "Copy"}
              </button>
              <code className="optimized-code">{optimizedCode}</code>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReviewResult;
