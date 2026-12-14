import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://127.0.0.1:8000";

function App() {
  const [task, setTask] = useState("");
  const [url, setUrl] = useState("");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // Load saved task history
  const loadHistory = async () => {
    setHistoryLoading(true);

    try {
      const response = await axios.get(`${API}/api/tasks`);
      setHistory(response.data);
    } catch (error) {
      console.error("Unable to load task history:", error);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  // Execute browser task
  const handleStart = async () => {
    if (!task.trim() || !url.trim()) {
      setMessage("Please enter both a task and website URL.");
      return;
    }

    let targetUrl = url.trim();

    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = "https://" + targetUrl;
    }

    setLoading(true);
    setResult(null);
    setSelectedTask(null);
    setMessage("BrowserBuddy is inspecting your website...");

    try {
      const response = await axios.post(`${API}/api/run`, {
        task: task.trim(),
        url: targetUrl
      });

      setResult(response.data);
      setMessage("Website inspection completed successfully!");

      await loadHistory();

    } catch (error) {
      const errorMessage =
        error.response?.data?.detail ||
        "Unable to execute task. Please check your backend.";

      setMessage(errorMessage);

      await loadHistory();

    } finally {
      setLoading(false);
    }
  };

  // View saved task details
  const handleViewTask = async (taskId) => {
    try {
      const response = await axios.get(
        `${API}/api/tasks/${taskId}`
      );

      setSelectedTask(response.data);

    } catch (error) {
      setMessage("Unable to load task details.");
    }
  };

  const features = [
    {
      icon: "🧠",
      title: "Website Understanding",
      description:
        "Inspect website structures, identify page elements and understand available controls."
    },
    {
      icon: "🔍",
      title: "Page Inspection",
      description:
        "Discover website titles, links, buttons and input fields using Playwright."
    },
    {
      icon: "✅",
      title: "Task Verification",
      description:
        "Check whether the requested website opened successfully and display the result."
    },
    {
      icon: "📚",
      title: "Task History",
      description:
        "Save task information in a database and review previous execution results."
    }
  ];

  const steps = [
    [
      "01",
      "Describe your task",
      "Tell BrowserBuddy what you want in simple English."
    ],
    [
      "02",
      "Enter a website",
      "Provide the website URL you want BrowserBuddy to inspect."
    ],
    [
      "03",
      "Inspect the website",
      "The Playwright browser opens the website and identifies its elements."
    ],
    [
      "04",
      "Review the result",
      "See the inspection result and find your saved task in history."
    ]
  ];

  const getStatusClass = (status) => {
    if (status === "completed") return "status-completed";
    if (status === "failed") return "status-failed";
    if (status === "running") return "status-running";
    return "";
  };

  return (
    <div className="app">

      {/* NAVBAR */}

      <nav className="navbar">

        <a href="#home" className="logo">
          <span className="logo-icon">B</span>
          BrowserBuddy<span className="dot">.</span>
        </a>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#demo">Try Demo</a>
          <a href="#history">History</a>
        </div>

        <a href="#demo" className="nav-button">
          Get Started ↗
        </a>

      </nav>

      {/* HERO */}

      <section className="hero" id="home">

        <div className="hero-content">

          <div className="badge">
            ✨ Intelligent Browser Automation
          </div>

          <h1>
            Your Browser.
            <br />
            <span>Your AI Assistant.</span>
          </h1>

          <p className="hero-description">
            Stop repeating the same browser tasks.
            Describe what you need, enter a website,
            and let BrowserBuddy inspect the page
            and show you useful information.
          </p>

          <div className="hero-buttons">

            <a href="#demo" className="primary-button">
              Start Exploring →
            </a>

            <a href="#how-it-works" className="secondary-button">
              Explore How It Works
            </a>

          </div>

          <div className="hero-note">
            <span>●</span> Playwright Powered
            &nbsp; • &nbsp; Website Inspection
            &nbsp; • &nbsp; Task History
          </div>

        </div>

        {/* BROWSER MOCKUP */}

        <div className="hero-visual">

          <div className="browser-window">

            <div className="browser-top">

              <div className="browser-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>

              <div className="browser-address">
                browserbuddy.ai
              </div>

            </div>

            <div className="browser-body">

              <div className="ai-label">
                ✦ BROWSERBUDDY
              </div>

              <h3>What should I inspect?</h3>

              <div className="mock-input">
                Open a website and inspect its elements
              </div>

              <div className="mock-button">
                ✦ Inspect Website
              </div>

              <div className="task-status">

                <div className="status-heading">
                  <span>Inspection overview</span>
                  <span className="running">● Ready</span>
                </div>

                <div className="status-row">
                  <span>Open website</span>
                  <span>✓</span>
                </div>

                <div className="status-row">
                  <span>Identify page elements</span>
                  <span>✓</span>
                </div>

                <div className="status-row">
                  <span>Save task history</span>
                  <span>✓</span>
                </div>

                <div className="status-row">
                  <span>Display results</span>
                  <span>✓</span>
                </div>

              </div>

            </div>
          </div>
        </div>

      </section>

      {/* FEATURES */}

      <section className="section" id="features">

        <div className="section-heading">

          <div className="section-tag">
            WHY BROWSERBUDDY?
          </div>

          <h2>
            More than simple
            <span> website inspection.</span>
          </h2>

          <p>
            Explore website structures, inspect browser elements
            and maintain a history of your tasks.
          </p>

        </div>

        <div className="feature-grid">

          {features.map((feature, index) => (

            <div className="feature-card" key={index}>

              <div className="feature-icon">
                {feature.icon}
              </div>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>

              <a href="#demo">
                Try BrowserBuddy →
              </a>

            </div>

          ))}

        </div>

      </section>

      {/* WORKFLOW */}

      <section
        className="section workflow-section"
        id="how-it-works"
      >

        <div className="section-heading">

          <div className="section-tag">
            SIMPLE PROCESS
          </div>

          <h2>
            From instruction
            <span> to inspection.</span>
          </h2>

          <p>
            Four stages to inspect a website and review the result.
          </p>

        </div>

        <div className="steps-grid">

          {steps.map((step, index) => (

            <div className="step-card" key={index}>

              <div className="step-number">
                {step[0]}
              </div>

              <h3>{step[1]}</h3>

              <p>{step[2]}</p>

            </div>

          ))}

        </div>

      </section>

      {/* DEMO */}

      <section className="demo-section" id="demo">

        <div className="demo-container">

          <div className="section-tag">
            TRY BROWSERBUDDY
          </div>

          <h2>
            Tell us what you want
            <br />
            <span>to inspect.</span>
          </h2>

          <p>
            Enter a task and website URL.
            BrowserBuddy will open the website,
            inspect its structure and save the result.
          </p>

          <div className="task-box">

            <textarea
              value={task}
              onChange={(e) => {
                setTask(e.target.value);
                setMessage("");
                setResult(null);
              }}
              placeholder="Example: Open the website and inspect its buttons and input fields..."
            />

            <input
              type="text"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setMessage("");
                setResult(null);
              }}
              placeholder="Enter website URL (https://example.com)"
              className="website-input"
            />

            <button
              onClick={handleStart}
              disabled={loading}
            >
              {loading
                ? "⏳ Inspecting Website..."
                : "▶ Run BrowserBuddy →"}
            </button>

          </div>

          {message && (
            <div className="demo-message">
              {message}
            </div>
          )}

          {/* EXECUTION RESULT */}

          {result && (

            <div className="result-panel">

              <h3>✦ Inspection Result</h3>

              <div className="result-item">
                <strong>Task ID:</strong>
                <span>{result.task_id ?? "Not returned"}</span>
              </div>

              <div className="result-item">
                <strong>Status:</strong>
                <span className={getStatusClass(result.status)}>
                  {result.status}
                </span>
              </div>

              <div className="result-item">
                <strong>Website:</strong>
                <span>{result.website}</span>
              </div>

              <div className="result-item">
                <strong>Page Title:</strong>
                <span>{result.page_title}</span>
              </div>

              <div className="result-item">
                <strong>Login Required:</strong>
                <span>
                  {result.login_required ? "Yes" : "No"}
                </span>
              </div>

              <div className="result-item">
                <strong>Verification:</strong>
                <span>{result.verification}</span>
              </div>

              {result.website_structure && (

                <div className="inspection-details">

                  <h4>Website Structure</h4>

                  <p>
                    <strong>Links:</strong>{" "}
                    {result.website_structure.links?.length ?? 0}
                  </p>

                  <p>
                    <strong>Buttons:</strong>{" "}
                    {result.website_structure.buttons?.length ?? 0}
                  </p>

                  <p>
                    <strong>Input Fields:</strong>{" "}
                    {result.website_structure.inputs?.length ?? 0}
                  </p>

                  <details>
                    <summary>View inspected elements</summary>

                    <pre>
                      {JSON.stringify(
                        result.website_structure,
                        null,
                        2
                      )}
                    </pre>

                  </details>

                </div>

              )}

            </div>

          )}

        </div>

      </section>

      {/* TASK HISTORY */}

      <section className="section history-section" id="history">

        <div className="section-heading">

          <div className="section-tag">
            YOUR ACTIVITY
          </div>

          <h2>
            Your browser
            <span> task history.</span>
          </h2>

          <p>
            Review previously executed tasks saved in your database.
          </p>

        </div>

        <div className="history-container">

          <div className="history-header">

            <h3>Recent Tasks</h3>

            <button
              className="refresh-button"
              onClick={loadHistory}
              disabled={historyLoading}
            >
              {historyLoading ? "Refreshing..." : "↻ Refresh"}
            </button>

          </div>

          {historyLoading && history.length === 0 && (
            <p className="empty-history">
              Loading task history...
            </p>
          )}

          {!historyLoading && history.length === 0 && (
            <p className="empty-history">
              No tasks found. Run your first BrowserBuddy task!
            </p>
          )}

          {history.length > 0 && (

            <div className="history-list">

              {history.map((item) => (

                <div className="history-card" key={item.id}>

                  <div className="history-card-info">

                    <h4>
                      Task #{item.id}
                    </h4>

                    <p>{item.task}</p>

                    <a
                      href={item.website_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {item.website_url}
                    </a>

                    {item.page_title && (
                      <p>
                        Page: {item.page_title}
                      </p>
                    )}

                  </div>

                  <div className="history-card-actions">

                    <span className={getStatusClass(item.status)}>
                      {item.status}
                    </span>

                    <button
                      onClick={() => handleViewTask(item.id)}
                    >
                      View Details
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

          {/* SELECTED TASK DETAILS */}

          {selectedTask && (

            <div className="result-panel history-details">

              <h3>Task #{selectedTask.id} Details</h3>

              <div className="result-item">
                <strong>Task:</strong>
                <span>{selectedTask.task}</span>
              </div>

              <div className="result-item">
                <strong>Website:</strong>
                <span>{selectedTask.website_url}</span>
              </div>

              <div className="result-item">
                <strong>Status:</strong>
                <span className={getStatusClass(selectedTask.status)}>
                  {selectedTask.status}
                </span>
              </div>

              <div className="result-item">
                <strong>Page Title:</strong>
                <span>{selectedTask.page_title || "Not available"}</span>
              </div>

              {selectedTask.error && (
                <div className="error-details">
                  <strong>Error:</strong>
                  <p>{selectedTask.error}</p>
                </div>
              )}

              {selectedTask.result && (

                <details>
                  <summary>View complete execution result</summary>

                  <pre>
                    {selectedTask.result}
                  </pre>

                </details>

              )}

              <button
                className="close-details"
                onClick={() => setSelectedTask(null)}
              >
                Close Details
              </button>

            </div>

          )}

        </div>

      </section>

      {/* FOOTER */}

      <footer className="footer">

        <a href="#home" className="logo">
          <span className="logo-icon">B</span>
          BrowserBuddy<span className="dot">.</span>
        </a>

        <p>
          Making repetitive browser work simpler.
        </p>

        <div className="footer-bottom">
          © 2026 BrowserBuddy. All rights reserved.
        </div>

      </footer>

    </div>
  );
}

export default App;