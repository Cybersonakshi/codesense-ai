const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const reviewRoutes = require("./routes/review");

dotenv.config();
console.log("KEY LOADED:", process.env.OPENROUTER_API_KEY ? "YES ✓" : "MISSING ✗");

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
