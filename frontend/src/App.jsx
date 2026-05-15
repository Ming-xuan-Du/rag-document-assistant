import { useState } from "react";
import "./App.css";

const API_BASE_URL = "http://127.0.0.1:8000";

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [selectedDocumentId, setSelectedDocumentId] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);

  async function loadDocuments() {
    try {
      const response = await fetch(`${API_BASE_URL}/documents`);
      const data = await response.json();
      setDocuments(data.documents || []);
    } catch (error) {
      alert("Failed to load documents.");
      console.error(error);
    }
  }

  async function handleUpload() {
    if (!selectedFile) {
      alert("Please select a file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/documents/upload`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        alert(errorData.detail || "Upload failed.");
        return;
      }

      const data = await response.json();
      alert("Document uploaded successfully.");

      setSelectedDocumentId(data.document.id);
      await loadDocuments();
    } catch (error) {
      alert("Upload failed. Make sure the backend is running.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function handleAsk() {
    if (!question.trim()) {
      alert("Please enter a question.");
      return;
    }

    setLoading(true);
    setAnswer("");
    setSources([]);

    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: question,
          document_id: selectedDocumentId || null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        alert(errorData.detail || "Failed to get answer.");
        return;
      }

      const data = await response.json();

      setAnswer(data.answer || "No answer returned.");
      setSources(data.sources || []);
    } catch (error) {
      alert("Failed to ask question. Make sure the backend is running.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <h1>AI Document Q&A</h1>
      <p className="subtitle">
        Upload a PDF or TXT file, ask a question, and get an AI answer with sources.
      </p>

      <section className="card">
        <h2>Upload Document</h2>

        <input
          type="file"
          accept=".pdf,.txt"
          onChange={(event) => setSelectedFile(event.target.files[0])}
        />

        <button onClick={handleUpload} disabled={loading}>
          {loading ? "Processing..." : "Upload"}
        </button>
      </section>

      <section className="card">
        <h2>Uploaded Documents</h2>

        <button onClick={loadDocuments}>Refresh Documents</button>

        {documents.length === 0 ? (
          <p>No documents uploaded yet.</p>
        ) : (
          <ul className="document-list">
            {documents.map((doc) => (
              <li key={doc.id}>
                <label>
                  <input
                    type="radio"
                    name="document"
                    value={doc.id}
                    checked={selectedDocumentId === doc.id}
                    onChange={() => setSelectedDocumentId(doc.id)}
                  />
                  {doc.original_filename} ({doc.chunk_count} chunks)
                </label>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2>Ask a Question</h2>

        <input
          type="text"
          placeholder="What is this document about?"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
        />

        <button onClick={handleAsk} disabled={loading}>
          {loading ? "Thinking..." : "Ask"}
        </button>
      </section>

      <section className="card">
        <h2>Answer</h2>
        <p className="answer-text">
          {answer || "Your answer will appear here."}
        </p>
      </section>

      <section className="card">
        <h2>Sources</h2>

        {sources.length === 0 ? (
          <p>No sources yet.</p>
        ) : (
          sources.map((source, index) => (
            <div key={index} className="source">
              <strong>Chunk {index + 1}</strong>
              <p>{typeof source === "string" ? source : JSON.stringify(source)}</p>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default App;