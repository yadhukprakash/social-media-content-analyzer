function analyzeEngagement(text: string): string[] {
  const suggestions: string[] = [];
  const trimmed = text.trim();

  if (trimmed.length === 0) {
    return ["No text to analyze."];
  }
  if (trimmed.length < 40) {
    suggestions.push("Post is quite short — consider adding more context.");
  }
  if (trimmed.length > 280) {
    suggestions.push("Post is long — consider shortening for readability.");
  }
  if (!/[?]/.test(trimmed)) {
    suggestions.push("Consider adding a question to invite replies.");
  }
  const hashtagCount = (trimmed.match(/#\w+/g) || []).length;
  if (hashtagCount === 0) {
    suggestions.push("No hashtags found — consider adding 1–3 relevant ones.");
  } else if (hashtagCount > 5) {
    suggestions.push("A lot of hashtags — consider trimming to the most relevant few.");
  }
  if (!/\b(comment|share|follow|link in bio|check out|dm|sign up)\b/i.test(trimmed)) {
    suggestions.push("No clear call-to-action detected — tell readers what to do next.");
  }
  if (!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(trimmed)) {
    suggestions.push("No emoji detected — a well-placed one can boost engagement.");
  }

  if (suggestions.length === 0) {
    suggestions.push("Looks solid — no major issues detected.");
  }

  return suggestions;
}
import { useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.mjs?url";
import Tesseract from "tesseract.js";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

async function extractPdfText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  let fullText = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((item: any) => item.str).join(" ");
    fullText += pageText + "\n\n";
  }
  return fullText;
}

async function extractImageText(
  file: File,
  onProgress: (percent: number) => void
): Promise<string> {
  const result = await Tesseract.recognize(file, "eng", {
    logger: (m) => {
      if (m.status === "recognizing text") {
        onProgress(Math.round(m.progress * 100));
      }
    },
  });
  return result.data.text;
}

function App() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  
  const processFile = async (file: File) => {
    setFileName(file.name);
    setExtractedText("");
    setSuggestions([]);
    setError(null);
    setProgress(null);

    try {
      if (file.type === "application/pdf") {
        setLoading(true);
        const text = await extractPdfText(file);
        setExtractedText(text);
        setSuggestions(analyzeEngagement(text));
      } else if (file.type.startsWith("image/")) {
        setLoading(true);
        const text = await extractImageText(file, setProgress);
        setExtractedText(text);
        setSuggestions(analyzeEngagement(text));
      } else {
        setError("Unsupported file type. Please upload a PDF or image.");
      }
    } catch (err) {
      setError("Couldn't extract text from that file.");
    } finally {
      setLoading(false);
      setProgress(null);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div style={{ maxWidth: 700, margin: "40px auto", fontFamily: "sans-serif" }}>
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        style={{ border: "2px dashed gray", padding: 40, textAlign: "center" }}
      >
        <p>{fileName ? `Selected: ${fileName}` : "Drag a file here, or click to browse"}</p>
        <input type="file" accept=".pdf,image/*" onChange={handleChange} />
      </div>

      {loading && (
        <p>
          {progress !== null ? `Recognizing text... ${progress}%` : "Extracting text..."}
        </p>
      )}
      {error && <p style={{ color: "red" }}>{error}</p>}
      {extractedText && (
        <div style={{ marginTop: 20, whiteSpace: "pre-wrap", border: "1px solid #ccc", padding: 16 }}>
          {extractedText}
        </div>
      )}
      {suggestions.length > 0 && (
        <div style={{ marginTop: 20, padding: 16, background: "#f5f5f5", borderRadius: 8 }}>
          <strong>Engagement suggestions:</strong>
          <ul>
            {suggestions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;