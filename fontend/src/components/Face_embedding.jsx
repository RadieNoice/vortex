import { useEffect, useRef, useState } from "react";
import * as faceapi from "@vladmandic/face-api";
import { insertFaceEmbedding } from "../helperfns/supabase";

export default function Face_embedding() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [embedding, setEmbedding] = useState(null);
  const [status, setStatus] = useState("");
  const [insertStatus, setInsertStatus] = useState("");
  const [insertedUserId, setInsertedUserId] = useState(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);

  // Load models only (do not start camera)
  useEffect(() => {
    async function loadModels() {
      try {
        const MODEL_URL = "/models";

        setStatus("Loading AI models...");

        // Load models only if not already loaded
        if (!faceapi.nets.ssdMobilenetv1.isLoaded) {
          await faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL);
        }
        if (!faceapi.nets.faceLandmark68Net.isLoaded) {
          await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
        }
        if (!faceapi.nets.faceRecognitionNet.isLoaded) {
          await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
        }

        setModelsLoaded(true);
        setStatus("Models loaded. Click 'Open Camera' to begin.");
      } catch (error) {
        console.error("Failed to load models:", error);
        setStatus(
          "❌ Error loading models: " +
            error.message +
            ". Make sure models are in public/models/ folder."
        );
      }
    }

    loadModels();
  }, []);

  // Open camera
  async function openCamera() {
    try {
      setStatus("Opening camera...");

      // Check if video ref is available
      if (!videoRef.current) {
        setStatus("❌ Video element not ready. Please try again.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });
      videoRef.current.srcObject = stream;
      setCameraOpen(true);
      setStatus("✅ Camera ready. You can now capture faces.");
    } catch (error) {
      console.error("Failed to open camera:", error);
      setStatus("❌ Camera access denied: " + error.message);
    }
  }

  // Capture frame + extract embedding
  async function captureFace() {
    if (!cameraOpen) {
      setStatus("❌ Please open the camera first.");
      return;
    }

    setStatus("Capturing face...");
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const result = await faceapi
      .detectSingleFace(canvas)
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!result) {
      setStatus("No face detected ❌");
      setEmbedding(null);
      return;
    }

    const embeddingArray = Array.from(result.descriptor);
    setEmbedding(embeddingArray);
    setStatus("✅ Face captured successfully!");

    // Log to console for manual use
    console.log("Face embedding (128D):", embeddingArray);
    console.log("Embedding length:", embeddingArray.length);
  }

  // Insert embedding to database
  async function addToDatabase() {
    if (!embedding) {
      setInsertStatus("❌ No embedding to insert. Capture a face first.");
      return;
    }

    setInsertStatus("Inserting to database...");

    try {
      // Generate a new UUID for user_id
      const newUserId = crypto.randomUUID();

      await insertFaceEmbedding(newUserId, embedding);

      setInsertedUserId(newUserId);
      setInsertStatus(`✅ Successfully added to database!`);
      console.log("Inserted with user_id:", newUserId);
    } catch (error) {
      setInsertStatus("❌ Failed to insert: " + error.message);
      console.error(error);
    }
  }

  return (
    <div style={{ padding: "30px" }}>
      {/* Section Header */}
      <div
        style={{
          marginBottom: "25px",
          borderBottom: "3px solid #667eea",
          paddingBottom: "15px",
        }}
      >
        <h2 style={{ margin: 0, fontSize: "1.8em", color: "#2d3748" }}>
          📸 Face Enrollment
        </h2>
        <p
          style={{ margin: "8px 0 0 0", color: "#718096", fontSize: "0.95em" }}
        >
          Capture and register new faces into the system
        </p>
      </div>

      {/* Video Feed Section */}
      <div style={{ marginBottom: "20px" }}>
        <label
          style={{
            display: "block",
            marginBottom: "10px",
            fontWeight: "600",
            color: "#4a5568",
          }}
        >
          {cameraOpen ? "Live Camera Feed" : "Camera (Not Started)"}
        </label>

        <div style={{ position: "relative", width: 320, height: 240 }}>
          {/* Always render video element to ensure ref is available */}
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            width="320"
            height="240"
            style={{
              border: "3px solid #48bb78",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(72, 187, 120, 0.3)",
              display: cameraOpen ? "block" : "none",
            }}
          />

          {/* Show placeholder when camera is closed */}
          {!cameraOpen && (
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: 320,
                height: 240,
                background: "#2d3748",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "3px solid #e2e8f0",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
              }}
            >
              <div style={{ textAlign: "center", color: "#a0aec0" }}>
                <div style={{ fontSize: "3em", marginBottom: "10px" }}>📷</div>
                <div style={{ fontSize: "0.9em" }}>Camera Closed</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ marginBottom: "20px" }}>
        {!cameraOpen ? (
          <div>
            <button
              onClick={openCamera}
              disabled={!modelsLoaded}
              style={{
                padding: "12px 24px",
                cursor: modelsLoaded ? "pointer" : "not-allowed",
                fontSize: "16px",
                background: modelsLoaded ? "#48bb78" : "#cbd5e0",
                color: "white",
                border: "none",
                borderRadius: "6px",
                fontWeight: "600",
                boxShadow: modelsLoaded
                  ? "0 2px 4px rgba(72, 187, 120, 0.3)"
                  : "none",
                transition: "all 0.2s",
              }}
              onMouseOver={(e) =>
                modelsLoaded && (e.target.style.background = "#38a169")
              }
              onMouseOut={(e) =>
                modelsLoaded && (e.target.style.background = "#48bb78")
              }
            >
              📹 Open Camera
            </button>
            <p
              style={{
                margin: "8px 0 0 0",
                fontSize: "0.85em",
                color: "#718096",
              }}
            >
              {modelsLoaded
                ? "ℹ️ Click to request camera access and start video feed"
                : "⏳ Loading AI models..."}
            </p>
          </div>
        ) : (
          <div>
            <button
              onClick={captureFace}
              style={{
                padding: "12px 24px",
                cursor: "pointer",
                fontSize: "16px",
                background: "#667eea",
                color: "white",
                border: "none",
                borderRadius: "6px",
                fontWeight: "600",
                boxShadow: "0 2px 4px rgba(102, 126, 234, 0.3)",
                transition: "all 0.2s",
              }}
              onMouseOver={(e) => (e.target.style.background = "#5568d3")}
              onMouseOut={(e) => (e.target.style.background = "#667eea")}
            >
              📸 Capture Face
            </button>
            <p
              style={{
                margin: "8px 0 0 0",
                fontSize: "0.85em",
                color: "#718096",
              }}
            >
              ℹ️ Position your face in the camera and click to capture
            </p>
          </div>
        )}
      </div>

      {embedding && (
        <div style={{ marginTop: "15px" }}>
          <button
            onClick={addToDatabase}
            style={{
              padding: "12px 24px",
              cursor: "pointer",
              fontSize: "16px",
              background: "#48bb78",
              color: "white",
              border: "none",
              borderRadius: "6px",
              fontWeight: "600",
              boxShadow: "0 2px 4px rgba(72, 187, 120, 0.3)",
              transition: "all 0.2s",
            }}
            onMouseOver={(e) => (e.target.style.background = "#38a169")}
            onMouseOut={(e) => (e.target.style.background = "#48bb78")}
          >
            💾 Add to Database
          </button>
          <p
            style={{
              margin: "8px 0 0 0",
              fontSize: "0.85em",
              color: "#718096",
            }}
          >
            ℹ️ Save this face embedding to the database with a unique ID
          </p>
        </div>
      )}

      {/* Status Messages */}
      {status && (
        <div
          style={{
            marginTop: 15,
            padding: "12px 16px",
            borderRadius: "6px",
            background: status.includes("✅") ? "#f0fdf4" : "#fef3c7",
            border: `2px solid ${
              status.includes("✅") ? "#86efac" : "#fcd34d"
            }`,
            fontWeight: "600",
            color: status.includes("✅") ? "#166534" : "#92400e",
          }}
        >
          {status}
        </div>
      )}

      {insertStatus && (
        <div
          style={{
            marginTop: 15,
            padding: "12px 16px",
            borderRadius: "6px",
            background: insertStatus.includes("✅")
              ? "#f0fdf4"
              : insertStatus.includes("❌")
              ? "#fef2f2"
              : "#fef3c7",
            border: `2px solid ${
              insertStatus.includes("✅")
                ? "#86efac"
                : insertStatus.includes("❌")
                ? "#fca5a5"
                : "#fcd34d"
            }`,
            fontWeight: "600",
            color: insertStatus.includes("✅")
              ? "#166534"
              : insertStatus.includes("❌")
              ? "#991b1b"
              : "#92400e",
          }}
        >
          {insertStatus}
          {insertedUserId && (
            <div
              style={{
                marginTop: 8,
                padding: "8px",
                background: "rgba(255,255,255,0.5)",
                borderRadius: "4px",
                fontFamily: "monospace",
                fontSize: 13,
                wordBreak: "break-all",
              }}
            >
              <strong>User ID:</strong> {insertedUserId}
            </div>
          )}
        </div>
      )}

      {/* Embedding Display */}
      {embedding && (
        <div
          style={{
            marginTop: 25,
            padding: "20px",
            background: "#f8fafc",
            borderRadius: "8px",
            border: "2px solid #e2e8f0",
          }}
        >
          <h3
            style={{
              margin: "0 0 12px 0",
              fontSize: "1.1em",
              color: "#2d3748",
            }}
          >
            🧠 Generated Face Embedding
          </h3>
          <p
            style={{
              margin: "0 0 12px 0",
              fontSize: "0.9em",
              color: "#718096",
            }}
          >
            128-dimensional vector representing unique facial features
          </p>
          <div
            style={{
              maxHeight: 180,
              overflow: "auto",
              background: "#1a202c",
              padding: "15px",
              fontFamily: "'Courier New', monospace",
              fontSize: 11,
              border: "1px solid #4a5568",
              borderRadius: "6px",
              color: "#a0aec0",
              lineHeight: "1.5",
            }}
          >
            <pre style={{ margin: 0, color: "#68d391" }}>
              {JSON.stringify(embedding, null, 2)}
            </pre>
          </div>
        </div>
      )}

      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
}
