const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("./models/User");
const mongoose = require("mongoose");
require("dotenv").config();
console.log("MONGO_URI:", process.env.MONGO_URI);

const Analysis = require("./models/Analysis");
const app = express();
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ MongoDB Error:", err));

app.use(cors());
app.use(express.json());

// Create uploads folder automatically
const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

const skills = [
  "Java",
  "Python",
  "JavaScript",
  "React",
  "Node.js",
  "Express",
  "HTML",
  "CSS",
  "SQL",
  "MongoDB",
  "Git",
  "Docker",
  "AWS",
];

app.get("/", (req, res) => {
  res.send("Backend is running!");
});

app.post("/upload", upload.single("resume"), async (req, res) => {
  try {
    const dataBuffer = fs.readFileSync(req.file.path);
    const pdf = await pdfParse(dataBuffer);

    const text = pdf.text;

    // Find skills
    const foundSkills = skills.filter((skill) =>
      text.toLowerCase().includes(skill.toLowerCase())
    );

    const missingSkills = skills.filter(
      (skill) => !foundSkills.includes(skill)
    );

    // ATS Score
    const score = Math.min(100, 40 + foundSkills.length * 5);

    // Suggestions
    const suggestions = [];

    if (!text.toLowerCase().includes("project")) {
      suggestions.push("Add more project details.");
    }

    if (!text.toLowerCase().includes("intern")) {
      suggestions.push("Mention internships if available.");
    }

    if (!text.toLowerCase().includes("certification")) {
      suggestions.push("Add certifications.");
    }

    if (missingSkills.includes("Docker")) {
      suggestions.push("Learn Docker.");
    }

    if (missingSkills.includes("AWS")) {
      suggestions.push("Learn AWS Cloud.");
    }

    // Job Recommendation
    let recommendedJob = "General Software Developer";

    if (
      foundSkills.includes("React") &&
      foundSkills.includes("JavaScript")
    ) {
      recommendedJob = "Frontend Developer";
    }

    if (
      foundSkills.includes("React") &&
      foundSkills.includes("Node.js") &&
      foundSkills.includes("MongoDB")
    ) {
      recommendedJob = "Full Stack Developer";
    }

    if (
      foundSkills.includes("Java") &&
      foundSkills.includes("SQL")
    ) {
      recommendedJob = "Java Developer";
    }

    if (foundSkills.includes("Python")) {
      recommendedJob = "Python Developer";
    }

    if (
      foundSkills.includes("AWS") &&
      foundSkills.includes("Docker")
    ) {
      recommendedJob = "Cloud Engineer";
    }

 const analysis = new Analysis({
  score,
  recommendedJob,
  foundSkills,
  missingSkills,
  suggestions,
  resumeText: text,
});

await analysis.save();

res.json({
  success: true,
  text,
  score,
  foundSkills,
  missingSkills,
  suggestions,
  recommendedJob,
});
  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});
app.post("/match-job", (req, res) => {
  const { jobDescription, resumeText } = req.body;

  const skills = [
    "Java",
    "Python",
    "JavaScript",
    "React",
    "Node.js",
    "Express",
    "HTML",
    "CSS",
    "SQL",
    "MongoDB",
    "Git",
    "Docker",
    "AWS",
  ];

  const matchingSkills = skills.filter(
    (skill) =>
      resumeText.toLowerCase().includes(skill.toLowerCase()) &&
      jobDescription.toLowerCase().includes(skill.toLowerCase())
  );

  const missingSkills = skills.filter(
    (skill) =>
      jobDescription.toLowerCase().includes(skill.toLowerCase()) &&
      !resumeText.toLowerCase().includes(skill.toLowerCase())
  );

  const totalRequired = matchingSkills.length + missingSkills.length;

  const matchScore =
    totalRequired === 0
      ? 100
      : Math.round((matchingSkills.length / totalRequired) * 100);

  res.json({
    matchScore,
    matchingSkills,
    missingSkills,
  });
});
app.get("/history", async (req, res) => {
  try {
    const analyses = await Analysis.find().sort({ createdAt: -1 });

    res.json(analyses);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch history",
    });
  }
});
app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
    });

    await user.save();

    res.json({
      message: "Registration successful",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
});
app.post("/login", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      { id: user._id },
      "mySecretKey",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
});
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});