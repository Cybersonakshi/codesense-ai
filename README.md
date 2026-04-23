# CodeSense — AI Code Reviewer
### BTech Software Engineering Lab Practical | LLM-Based Application

---

## 1. Project Title

**CodeSense — AI-Powered Code Reviewer**

---

## 2. Problem Statement

Developers (especially students) often write code with subtle bugs, poor naming conventions, or inefficient logic. Manual code review is time-consuming and requires expertise. This tool automates the code review process using a Large Language Model (LLM) — the user pastes any code snippet, and the AI returns:

- Detected bugs with line references
- Improvement suggestions
- A fully optimized rewrite of the code

**Real-world use case:** Used in development teams for pre-PR review, in classrooms for automated feedback, or by individual developers to self-check code quality.

---

## 3. Features

- Paste code in any popular language (JavaScript, Python, Java, C, C++, Go, Rust, etc.)
- Select the programming language for better analysis
- LLM returns structured JSON with:
  - Bugs (with line references)
  - Improvement tips
  - Optimized code version
  - Summary of the review
- Copy the optimized code with one click
- Clean, minimal dark-themed UI
- Environment-variable-based API key management

---

## 4. System Architecture

```
User Browser (React + Vite)
      |
      | HTTP POST /api/review  (JSON: { code, language })
      v
Express.js Backend (Node.js)
      |
      | POST https://openrouter.ai/api/v1/chat/completions
      | Authorization: Bearer <OPENROUTER_API_KEY>
      v
OpenRouter API  -->  LLM (e.g., GPT-3.5-Turbo / GPT-4 / Claude)
      |
      | JSON response: { bugs, improvements, optimizedCode, summary }
      v
Express.js Backend (parses, validates, returns to frontend)
      |
      v
React Frontend (renders result cards)
```

**Flow summary:**
1. User pastes code and clicks "Review Code"
2. Frontend sends POST request to `/api/review` on local Express server
3. Express server builds a structured prompt and calls OpenRouter's LLM API
4. LLM responds with a JSON object containing bugs, improvements, and optimized code
5. Backend validates and forwards the JSON to the frontend
6. Frontend renders the structured results in separate cards

---

## 5. Tech Stack

| Layer      | Technology             | Purpose                            |
|------------|------------------------|------------------------------------|
| Frontend   | React 18 + Vite        | UI rendering, state management     |
| Styling    | Pure CSS (CSS vars)    | Theming, dark mode                 |
| API Calls  | `fetch` (native)       | Frontend → Backend communication   |
| Backend    | Node.js + Express      | REST API server                    |
| HTTP Client| Axios                  | Backend → LLM API communication    |
| LLM API    | OpenRouter (GPT-3.5)   | Code analysis and generation       |
| Config     | dotenv                 | Secure API key management          |

---

## 6. Folder Structure

```
ai-code-reviewer/
│
├── backend/
│   ├── server.js                  # Express app entry point
│   ├── package.json
│   ├── .env.example               # Environment variable template
│   ├── routes/
│   │   └── review.js              # /api/review route
│   └── controllers/
│       └── reviewController.js    # LLM API integration + logic
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── .env.example
    └── src/
        ├── main.jsx               # React entry point
        ├── App.jsx                # Root component + layout
        ├── App.css                # All styles
        ├── api/
        │   └── reviewApi.js       # fetch() call to backend
        └── components/
            ├── CodeInput.jsx      # Code editor + language picker
            ├── ReviewResult.jsx   # Result cards renderer
            └── Loader.jsx         # Loading spinner
```

---

## 7. Backend Code

### `backend/server.js`
```js
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const reviewRoutes = require("./routes/review");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/api", reviewRoutes);

app.get("/", (req, res) => {
  res.json({ message: "AI Code Reviewer API is running." });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

### `backend/routes/review.js`
```js
const express = require("express");
const router = express.Router();
const { reviewCode } = require("../controllers/reviewController");

router.post("/review", reviewCode);

module.exports = router;
```

### `backend/controllers/reviewController.js`
```js
const axios = require("axios");

const reviewCode = async (req, res) => {
  const { code, language } = req.body;

  if (!code || code.trim() === "") {
    return res.status(400).json({ error: "No code provided." });
  }

  const prompt = `You are an expert code reviewer. Analyze the following ${language || "code"} and respond ONLY with valid JSON in this exact format:

{
  "bugs": [
    { "line": "line or range (e.g. line 5)", "issue": "description of the bug" }
  ],
  "improvements": [
    { "suggestion": "description of the improvement" }
  ],
  "optimizedCode": "the full optimized version of the code as a string",
  "summary": "a 1-2 sentence overall review"
}

Do not include any text outside the JSON. Do not use markdown code fences.

Code to review:
\`\`\`${language || ""}
${code}
\`\`\``;

  try {
    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: process.env.LLM_MODEL || "openai/gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:5173",
          "X-Title": "AI Code Reviewer",
        },
      }
    );

    const rawContent = response.data.choices[0].message.content.trim();

    let parsed;
    try {
      parsed = JSON.parse(rawContent);
    } catch {
      const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        return res.status(500).json({ error: "LLM returned invalid JSON.", raw: rawContent });
      }
    }

    return res.json(parsed);
  } catch (err) {
    const message = err.response?.data?.error?.message || err.message;
    return res.status(500).json({ error: `LLM API error: ${message}` });
  }
};

module.exports = { reviewCode };
```

---

## 8. Frontend Code

All frontend files are in `frontend/src/`. See the respective `.jsx` and `.js` files. Key files:

- `App.jsx` — root layout, state management, handles review + clear actions
- `components/CodeInput.jsx` — textarea + language dropdown
- `components/ReviewResult.jsx` — renders bugs, improvements, optimized code
- `components/Loader.jsx` — spinner shown during API call
- `api/reviewApi.js` — `fetch()` call to backend `/api/review`

---

## 9. .env Example

### `backend/.env` (create this file, do NOT commit it)
```
PORT=5000
OPENROUTER_API_KEY=your_openrouter_api_key_here
LLM_MODEL=openai/gpt-3.5-turbo
```

### `frontend/.env` (optional, defaults to localhost:5000)
```
VITE_BACKEND_URL=http://localhost:5000
```

---

## 10. Step-by-Step Setup Instructions

### Prerequisites
- Node.js v18+ installed (`node --version`)
- An OpenRouter account: https://openrouter.ai (free tier available)
- Get your API key from: https://openrouter.ai/keys

### Step 1 — Clone / create the project folder
```bash
# If downloaded as ZIP, extract it
cd ai-code-reviewer
```

### Step 2 — Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# Now open .env and paste your OPENROUTER_API_KEY
npm run dev
```
Backend runs at: `http://localhost:5000`

### Step 3 — Setup Frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at: `http://localhost:5173`

### Step 4 — Use the App
1. Open `http://localhost:5173` in your browser
2. Select a language from the dropdown
3. Paste your code in the editor
4. Click **Review Code**
5. View bugs, improvements, and the optimized version

---

## 11. Sample Input & Output

### Input Code (JavaScript — intentionally buggy)
```javascript
function calculateAverage(nums) {
  var total = 0
  for (var i = 0; i <= nums.length; i++) {
    total = total + nums[i]
  }
  return total / nums.length
}

var result = calculateAverage([10, 20, 30])
console.log("Average is: " + result)
```

### Expected JSON Output from LLM
```json
{
  "summary": "The function has an off-by-one error in the loop and uses outdated var declarations. Overall structure is simple but needs fixes.",
  "bugs": [
    {
      "line": "line 3",
      "issue": "Loop condition uses <= instead of <, causing nums[nums.length] to be undefined, which corrupts the total with NaN."
    }
  ],
  "improvements": [
    { "suggestion": "Replace var with const/let for block-scoped, modern JavaScript." },
    { "suggestion": "Use Array.reduce() instead of a manual loop for cleaner, idiomatic code." },
    { "suggestion": "Add input validation to handle empty arrays (division by zero)." }
  ],
  "optimizedCode": "function calculateAverage(nums) {\n  if (!nums || nums.length === 0) return 0;\n  const total = nums.reduce((sum, n) => sum + n, 0);\n  return total / nums.length;\n}\n\nconst result = calculateAverage([10, 20, 30]);\nconsole.log(`Average is: ${result}`);"
}
```

---

## 12. Viva Explanation Section

### Q1: How is the LLM used in this project?

**Answer:** The LLM (Large Language Model) is used as the core analysis engine. When a user submits code:
1. The backend constructs a **prompt** that instructs the model to act as an expert code reviewer
2. The prompt includes the user's code and a strict **output format specification** (JSON)
3. The LLM reads the code, understands its structure and intent, identifies bugs, generates improvement suggestions, and rewrites it in an optimized form
4. The response is parsed from JSON and returned to the frontend

### Q2: Why is this an "LLM-based system" and not just a static analyzer?

**Answer:** Static analyzers (like ESLint, Pylint) use rule-based pattern matching — they only catch what they've been explicitly programmed to detect. An LLM:
- Understands **code intent and context** (not just syntax)
- Can detect **logical bugs** (like off-by-one errors that are syntactically valid)
- Can suggest **idiomatic rewrites** in the style of the language
- Works across **multiple languages** without separate rule engines
- Can **explain** issues in plain English

This system is LLM-based because reasoning, language understanding, and code generation are performed by the model — not by hand-written rules.

### Q3: What is Prompt Engineering and how is it used here?

**Answer:** Prompt engineering is the practice of designing inputs (prompts) to get reliable, well-structured outputs from an LLM. In this project:
- We tell the model its **role**: "You are an expert code reviewer"
- We specify the **exact JSON structure** it must return
- We instruct it **not to add extra text** ("Do not include text outside the JSON")
- We use a **low temperature (0.3)** to make outputs more deterministic and structured
- We add a **fallback JSON extractor** in case the model wraps output in markdown

### Q4: What is OpenRouter and why use it?

**Answer:** OpenRouter is an API gateway that provides access to multiple LLM providers (OpenAI, Anthropic, Mistral, etc.) through a single unified API key and endpoint. We use it because:
- Free tier available for testing
- Drop-in compatible with OpenAI's API format
- Can switch models (`gpt-3.5-turbo`, `gpt-4`, `claude-3`) by changing one env variable
- No need to manage multiple provider accounts for a lab project

### Q5: How does the frontend communicate with the backend?

**Answer:** The React frontend uses the native `fetch()` API to send a `POST` request to `http://localhost:5000/api/review` with a JSON body `{ code, language }`. The Express backend processes the request, calls the OpenRouter API using Axios, and returns the parsed result as JSON. The frontend then renders the result in structured cards.

### Q6: How is the API key kept secure?

**Answer:** The API key is stored in a `.env` file on the backend using `dotenv`. This file is never committed to version control (it's in `.gitignore`). The key is only used server-side — it's never exposed to the browser/frontend. The `VITE_BACKEND_URL` in the frontend's `.env` only stores the local server URL, not any secret.

---

*Project by: [Your Name] | Roll No: [Your Roll No] | BTech SE Lab*
