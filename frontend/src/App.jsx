import { useState, useEffect } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import "./App.css";
import { Routes, Route } from "react-router-dom";
import Login from "./Login";
import Register from "./Register";


function Home() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState("No file selected");
  const [resumeText, setResumeText] = useState("");
  const [score, setScore] = useState(0);
  const [foundSkills, setFoundSkills] = useState([]);
  const [missingSkills, setMissingSkills] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [recommendedJob, setRecommendedJob] = useState("");
  

  const [jobDescription, setJobDescription] = useState("");
const [matchScore, setMatchScore] = useState(0);
const [matchingSkills, setMatchingSkills] = useState([]);
const [jobMissingSkills, setJobMissingSkills] = useState([]);
const [history, setHistory] = useState([]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];

    if (selectedFile) {
      setFile(selectedFile);
      setFileName(selectedFile.name);
    }
  };

  const uploadResume = async () => {
    if (!file) {
      alert("Please select a PDF file.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    try {
      const response = await axios.post(
        "http://localhost:5000/upload",
        formData
      );

      setResumeText(response.data.text);
      setScore(response.data.score);
      setFoundSkills(response.data.foundSkills);
      setMissingSkills(response.data.missingSkills);
      setSuggestions(response.data.suggestions);
      setRecommendedJob(response.data.recommendedJob);

      loadHistory();


    } catch (error) {
      console.error(error);
      alert("Failed to upload resume.");
    }
  };
  const analyzeJobMatch = async () => {
  if (!jobDescription.trim()) {
    alert("Please enter a Job Description.");
    return;
  }

  if (!resumeText.trim()) {
    alert("Please upload a resume first.");
    return;
  }

  try {
    const response = await axios.post(
      "http://localhost:5000/match-job",
      {
        jobDescription,
        resumeText,
      }
    );

    setMatchScore(response.data.matchScore);
    setMatchingSkills(response.data.matchingSkills);
    setJobMissingSkills(response.data.missingSkills);
  } catch (error) {
    console.error(error);
    alert("Failed to analyze job match.");
  }
};
const downloadPDF = () => {
  const doc = new jsPDF();

  doc.setFontSize(20);
  doc.text("AI Placement Assistant Report", 20, 20);

  doc.setFontSize(14);
  doc.text(`ATS Score: ${score}%`, 20, 40);
  doc.text(`Recommended Job: ${recommendedJob}`, 20, 50);

  doc.text("Skills Found:", 20, 70);

  let y = 80;

  foundSkills.forEach((skill) => {
    doc.text("- " + skill, 25, y);
    y += 8;
  });

  y += 5;
  doc.text("Missing Skills:", 20, y);

  y += 10;

  missingSkills.forEach((skill) => {
    doc.text("- " + skill, 25, y);
    y += 8;
  });

  y += 5;
  doc.text("Suggestions:", 20, y);

  y += 10;

  suggestions.forEach((item) => {
    doc.text("- " + item, 25, y);
    y += 8;
  });

  doc.save("ATS_Report.pdf");
};


const loadHistory = async () => {
  try {
    const response = await axios.get("http://localhost:5000/history");
    setHistory(response.data);
  } catch (error) {
    console.error(error);
  }
};

useEffect(() => {
  loadHistory();
}, []);

return (
    <div className="container">
   <div className="navbar">
  <div className="logo">
    🤖 <span>AI Placement Assistant</span>
  </div>

  <div className="nav-right">
    <span>👋 Welcome, {user?.name}</span>

    <button
      className="logout-btn"
      onClick={() => {
        localStorage.clear();
        window.location.href = "/login";
      }}
    >
      Logout
    </button>
  </div>
</div>
    

      <div className="upload-card">
  <h2>📄 Upload Your Resume</h2>

  <label className="upload-box">
    <input
      type="file"
      accept=".pdf"
      onChange={handleFileChange}
      hidden
    />

    <div className="upload-content">
      <h3>📂 Choose Resume</h3>
      <p>{fileName}</p>
    </div>
  </label>

  <button className="upload-btn" onClick={uploadResume}>
    🚀 Upload Resume
  </button>
</div>

      <div className="scoreCard">
        <h2>📊 ATS Score</h2>

        <div style={{ width: "180px", margin: "20px auto" }}>
          <CircularProgressbar
            value={score}
            text={`${score}%`}
            styles={buildStyles({
              pathColor: "#22c55e",
              trailColor: "#334155",
              textColor: "#ffffff",
            })}
          />
        </div>
      </div>

      <div className="card">
        <h2>🎯 Recommended Job</h2>
        <h3 style={{ color: "#22c55e", textAlign: "center" }}>
          {recommendedJob || "Upload a resume"}
        </h3>
      </div>
      <div className="card">
  <h2>📋 Job Description Match</h2>

  <textarea
    rows="8"
    placeholder="Paste the Job Description here..."
    value={jobDescription}
    onChange={(e) => setJobDescription(e.target.value)}
    style={{
      width: "100%",
      padding: "12px",
      borderRadius: "10px",
      marginTop: "10px",
      marginBottom: "15px",
      background: "#0f172a",
      color: "white",
      border: "1px solid #475569",
      resize: "vertical",
    }}
  />

  <button onClick={analyzeJobMatch}>
    Analyze Match
  </button>

  {matchScore > 0 && (
    <>
      <h3
        style={{
          color: "#22c55e",
          marginTop: "20px",
        }}
      >
        📊 Match Score: {matchScore}%
      </h3>

      <h3 style={{ marginTop: "20px" }}>
        ✅ Matching Skills
      </h3>

      <div className="badgeContainer">
        {matchingSkills.map((skill, index) => (
          <span key={index} className="badge success">
            {skill}
          </span>
        ))}
      </div>

      <h3 style={{ marginTop: "20px" }}>
        ❌ Missing Skills
      </h3>

      <div className="badgeContainer">
        {jobMissingSkills.map((skill, index) => (
          <span key={index} className="badge danger">
            {skill}
          </span>
        ))}
      </div>
    </>
  )}
</div>

      <br />

      <div className="grid">
        <div className="card">
          <h2>✅ Skills Found</h2>

          <div className="badgeContainer">
            {foundSkills.map((skill, index) => (
              <span key={index} className="badge success">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="card">
          <h2>❌ Missing Skills</h2>

          <div className="badgeContainer">
            {missingSkills.map((skill, index) => (
              <span key={index} className="badge danger">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h2>💡 Suggestions</h2>

        <ul>
          {suggestions.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>
      <br />

<div className="card" style={{ textAlign: "center" }}>
  <h2>📥 Download Report</h2>

  <button onClick={downloadPDF}>
    Download ATS Report
  </button>
</div>

      <br />

      <div className="card">
        <h2>📄 Resume Preview</h2>

        <div className="resumeBox">
          {resumeText || "Upload a resume to see the extracted text."}
        </div>
      </div>
      <div className="card">
  <h2>📜 Analysis History</h2>

  {history.length === 0 ? (
    <p>No previous analyses found.</p>
  ) : (
    history.map((item) => (
      <div
        key={item._id}
        style={{
          border: "1px solid #444",
          borderRadius: "10px",
          padding: "10px",
          marginBottom: "10px",
        }}
      >
        <p><strong>ATS Score:</strong> {item.score}%</p>
        <p><strong>Recommended Job:</strong> {item.recommendedJob}</p>
        <p><strong>Date:</strong> {new Date(item.createdAt).toLocaleString()}</p>
      </div>
    ))
  )}
</div>
    </div>
  );
}
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}

export default App;