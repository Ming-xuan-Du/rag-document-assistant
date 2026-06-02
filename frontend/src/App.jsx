import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [selectedFile, setSelectedFile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [selectedDocumentId, setSelectedDocumentId] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const [message, setMessage] = useState("");

  const isLoggedIn = Boolean(token);

  function getErrorMessage(data, fallbackMessage) {
    if(typeof data.detail === "string") {
      return data.detail;
    }

    if (Array.isArray(data.detail)) {
      return data.detail[0]?.msg || fallbackMessage;
    }

    return fallbackMessage;
  }

  async function registerUser() {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(getErrorMessage(data, "Register failed."));
        return;
      }

      setMessage("Register successful. You can now log in.");
    } catch (error) {
      setMessage("Register error.");
    }
  }

  async function loginUser() {
    try {
      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);

      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData,
      });

      const data = await response.json();

      if(!response.ok) {
        console.log("Login failed", data);
        setMessage(
          typeof data.detail === "string"
          ? data.detail
          : "Login failed. Check your email and password."
        );
        return;
      }

      localStorage.setItem("token", data.access_token);
      setToken(data.access_token);
      setMessage("Login successful.");
    } catch (error){
      console.log("Login error.", error);
      setMessage("Login error.");
    }
  }

  function logoutUser() {
    localStorage.removeItem("token");
    setToken("");
    setDocuments([]);
    setAnswer("");
    setMessage("Logged out.");
  }

  async function uploadDocument() {
    if (!selectedFile) {
      setMessage("Please choose a file first.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(`${API_URL}/documents/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(getErrorMessage(data, "Upload failed."));
        return;
      }

      setMessage("Document uploaded successfully.");
      setSelectedFile(null);
      fetchDocuments();
    } catch (error) {
      setMessage("Upload error.");
    }
  }

  async function fetchDocuments(showMessage = false) {
    try{
      const response = await fetch(`${API_URL}/documents`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        }
      });

      const data = await response.json();

      if(!response.ok) {
        console.log("Fetch documents failed:", data);
        setMessage(getErrorMessgae(data, "Could not load documents."));
        setDocuments([]);
        return;
      }

      console.log("ocuments response:", data);

      if(Array.isArray(data)) {
        setDocuments(data);
      } else if(Array.isArray(data.documents)) {
        setDocuments(data.documents);
      } else if (Array.isArray(data.data)) {
        setDocuments(data.data);
      } else {
        setDocuments([]);
      }

      if (showMessage) {
        setMessage("Documents refreshed.");
      }

    } catch(error) {
      console.log("Document loading error:", error);
      setMessage("Document loading error.");
      setDocuments([]);
    }
  }

  async function deleteDocument(documentId) {
    try {
      const savedToken = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/documents/${documentId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${savedToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        console.log("Delete failed:", data);
        setMessage(getErrorMessage(data, "Delete failed."));
        return;
      }

      if (selectedDocumentId === documentId) {
        setSelectedDocumentId("");
        setAnswer("");
      }

      setMessage("Document deleted successfully.");
      fetchDocuments();
    } catch (error) {
      console.log("Delete error:", error);
      setMessage("Delete error.");
    }
  }

  async function askQuestion() {
    if (!question.trim()) {
      setMessage("Please type a question first.");
      return;
    }

    if (!selectedDocumentId) {
      setMessage("Please select a document first.");
      return;
    }

    try {
      const savedToken = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${savedToken}`,
        },
        body: JSON.stringify({
          question: question,
          document_id: selectedDocumentId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.log("Chat failed:", data);
        setMessage(getErrorMessage(data, "Chat request failed."));
        return;
      }

      setAnswer(data.answer || JSON.stringify(data));
      setMessage("Question answered.");
    } catch (error) {
      console.log("Chat error:", error);
      setMessage("Chat error.");
    }
  }

  useEffect(() => {
    if (token) {
      fetchDocuments();
    }
  }, [token]);

  return (
    <div className="app">
      <aside className="sidebar">
        <div>
          <h1>RAG Document Assistant</h1>
          <p>
            Upload documents, ask questions, and receive AI answers based on your
            own files.
          </p>
        </div>

        <div className="statusBox">
          <span className={isLoggedIn ? "statusDot online" : "statusDot"}></span>
          {isLoggedIn ? "Logged in" : "Not logged in"}
        </div>
      </aside>

      <main className="main">
        <section className="topBar">
          <div>
            <h2>Document Q&A Dashboard</h2>
            <p>Connect frontend authentication with your FastAPI backend.</p>
          </div>

          {isLoggedIn && (
            <button className="secondaryButton" onClick={logoutUser}>
              Logout
            </button>
          )}
        </section>

        {!isLoggedIn && (
          <section className="card authCard">
            <h3>Account</h3>
            <p className="cardText">
              Register or log in to access document upload and AI chat.
            </p>

            <div className="formGrid">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            <div className="buttonRow">
              <button onClick={registerUser}>Register</button>
              <button onClick={loginUser}>Login</button>
            </div>
          </section>
        )}

        {isLoggedIn && (
          <div className="grid">
            <section className="card">
              <h3>Upload Document</h3>
              <p className="cardText">
                Upload a PDF or TXT file. The backend should receive your login
                token.
              </p>

              <label className="fileBox">
                <input
                  type="file"
                  accept=".pdf,.txt"
                  onChange={(event) => setSelectedFile(event.target.files[0])}
                />
                <span>
                  {selectedFile ? selectedFile.name : "Choose a PDF or TXT file"}
                </span>
              </label>

              <button onClick={uploadDocument}>Upload</button>
            </section>

            <section className="card">
              <div className="cardHeader">
                <h3>Uploaded Documents</h3>
                <button className="smallButton" onClick={() => fetchDocuments(true)}>
                  Refresh
                </button>
              </div>

              {!Array.isArray(documents) || documents.length === 0 ? (
                <p className = "emptyText" > No documents uploaded yet.</p>
              ) : (
                <ul className = "documentList">
                  {documents.map((doc, index) => (
                    <li
                      key={doc.id || index}
                      className={selectedDocumentId === doc.id ? "selectedDocumentItem" : ""}
                    >
                      <button
                        className="documentButton"
                        onClick={() => {
                          setSelectedDocumentId(doc.id);
                          setMessage("Document selected.");
                        }}
                      >
                        {String(
                          doc.filename ||
                            doc.file_name ||
                            doc.title ||
                            doc.name ||
                            `Document ${doc.id || index + 1}`
                        )}
                      </button>

                      <small>ID: {String(doc.id || index + 1)}</small>

                      <button
                        className="deleteButton"
                        onClick={() => deleteDocument(doc.id)}
                      >
                        Delete
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="card wideCard">
              <h3>Ask AI</h3>
              <p className="cardText">
                Ask a question about your uploaded documents.
              </p>
              <p className = "cardText">
                selected document: {selectedDocumentId || "None"}
              </p>

              <textarea
                className = "questionInput"
                placeholder = "Example: What is this document about?"
                value = {question}
                onChange = {(event) => setQuestion(event.target.value)}
              />

              <button onClick={askQuestion}>Ask Question</button>
            </section>

            <section className="card wideCard">
              <h3>Answer</h3>
              <div className="answerBox">
                {answer || "Your answer will appear here."}
              </div>
            </section>
          </div>
        )}

        {message && <div className="toast">{message}</div>}
      </main>
    </div>
  );
}

export default App;