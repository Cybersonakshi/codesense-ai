const LANGUAGES = [
  "javascript", "python", "java", "c", "c++",
  "typescript", "go", "rust", "php", "ruby",
];

function CodeInput({ code, setCode, language, setLanguage }) {
  return (
    <div>
      <div className="lang-row">
        <span className="lang-label">Language</span>
        <select
          className="lang-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          {LANGUAGES.map((lang) => (
            <option key={lang} value={lang}>
              {lang.charAt(0).toUpperCase() + lang.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="code-editor-wrap">
        <div className="editor-topbar">
          <div className="dot dot-r" />
          <div className="dot dot-y" />
          <div className="dot dot-g" />
        </div>
        <textarea
          className="code-textarea"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={`// Paste your ${language} code here...\n// Example:\nfunction add(a, b) {\n  return a + b\n}`}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
        />
      </div>
    </div>
  );
}

export default CodeInput;
