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
      // Attempt to extract JSON block if the model wrapped it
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
