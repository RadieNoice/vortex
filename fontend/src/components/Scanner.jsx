import { useEffect, useState, useRef } from "react";
import * as faceapi from "@vladmandic/face-api";
import { getFaceEmbeddings } from "../helperfns/supabase";

export default function Scanner() {
  const [status, setStatus] = useState("Loading models...");
  const [matchedUser, setMatchedUser] = useState(null);
  const [matchDistance, setMatchDistance] = useState(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [fetchedUsers, setFetchedUsers] = useState([]);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // 1️⃣ Load models only (do not start camera)
  useEffect(() => {
    async function loadModels() {
      try {
        const MODEL_URL = "/models";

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

      if (!videoRef.current) {
        setStatus("❌ Video element not ready. Please try again.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });
      videoRef.current.srcObject = stream;
      setCameraOpen(true);
      setStatus("✅ Camera ready. Click 'Capture & Scan' to identify faces.");
    } catch (error) {
      console.error("Failed to open camera:", error);
      setStatus("❌ Camera access denied: " + error.message);
    }
  }

  // 2️⃣ Euclidean distance function
  function euclideanDistance(a, b) {
    return Math.sqrt(a.reduce((sum, val, i) => sum + (val - b[i]) ** 2, 0));
  }

  // 3️⃣ Capture frame and perform face recognition
  async function captureFace() {
    if (!modelsLoaded) {
      setStatus("❌ Models are still loading, please wait...");
      return;
    }

    if (!cameraOpen) {
      setStatus("❌ Please open the camera first.");
      return;
    }

    setStatus("Capturing face...");
    setMatchedUser(null);
    setMatchDistance(null);
    setFetchedUsers([]);
    setCapturedImage(null);

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Store captured image for preview
    const capturedDataUrl = canvas.toDataURL("image/png");
    setCapturedImage(capturedDataUrl);

    const detection = await faceapi
      .detectSingleFace(canvas)
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detection) {
      setStatus("No face detected ❌");
      return;
    }

    const queryEmbedding = Array.from(detection.descriptor);
    console.log(
      "Query embedding extracted:",
      queryEmbedding.length,
      "dimensions"
    );

    // Fetch all embeddings from Supabase
    setStatus("Fetching stored embeddings from database...");
    let users;
    try {
      users = await getFaceEmbeddings();
      setFetchedUsers(users);
      console.log(`Loaded ${users.length} face embeddings from database`);
    } catch (error) {
      setStatus("❌ Failed to fetch embeddings: " + error.message);
      return;
    }

    if (users.length === 0) {
      setStatus("No registered users found in database ❌");
      return;
    }

    // Compare with all stored embeddings
    let bestMatch = null;
    let minDist = Infinity;

    for (const user of users) {
      const dist = euclideanDistance(queryEmbedding, user.embedding);
      console.log(`Distance to ${user.user_id}: ${dist.toFixed(3)}`);

      if (dist < minDist) {
        minDist = dist;
        bestMatch = user.user_id;
      }
    }

    // 4️⃣ Threshold decision (0.45)
    const THRESHOLD = 0.45;
    if (minDist < THRESHOLD) {
      setMatchedUser(bestMatch);
      setMatchDistance(minDist);
      setStatus(`✅ Match found!`);
      console.log(
        `Match found: ${bestMatch} (distance: ${minDist.toFixed(3)})`
      );
    } else {
      setMatchedUser(null);
      setMatchDistance(minDist);
      setStatus("❌ No matching user found");
      console.log(
        `No match found (closest distance: ${minDist.toFixed(
          3
        )}, threshold: ${THRESHOLD})`
      );
    }
  }

  return (
    <div style={{ padding: "30px" }}>
      {/* Section Header */}
      <div
        style={{
          marginBottom: "25px",
          borderBottom: "3px solid #764ba2",
          paddingBottom: "15px",
        }}
      >
        <h2 style={{ margin: 0, fontSize: "1.8em", color: "#2d3748" }}>
          🔍 Face Recognition Scanner
        </h2>
        <p
          style={{ margin: "8px 0 0 0", color: "#718096", fontSize: "0.95em" }}
        >
          Scan and identify faces against registered database
        </p>
      </div>

      {/* Camera Feeds Section */}
      <div style={{ marginBottom: "20px" }}>
        <label
          style={{
            display: "block",
            marginBottom: "10px",
            fontWeight: "600",
            color: "#4a5568",
          }}
        >
          {cameraOpen
            ? capturedImage
              ? "Live Feed & Captured Frame"
              : "Live Camera Feed"
            : "Camera (Not Started)"}
        </label>
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
          <div>
            <p
              style={{
                margin: "0 0 8px 0",
                fontSize: "0.85em",
                color: "#718096",
              }}
            >
              Live
            </p>
            <div style={{ position: "relative", width: 320, height: 240 }}>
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
                    <div style={{ fontSize: "3em", marginBottom: "10px" }}>
                      📷
                    </div>
                    <div style={{ fontSize: "0.9em" }}>Camera Closed</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {capturedImage && (
            <div>
              <p
                style={{
                  margin: "0 0 8px 0",
                  fontSize: "0.85em",
                  color: "#718096",
                }}
              >
                Captured
              </p>
              <img
                src={capturedImage}
                alt="Captured face"
                width="320"
                height="240"
                style={{
                  border: "3px solid #764ba2",
                  borderRadius: "8px",
                  boxShadow: "0 2px 4px rgba(118, 75, 162, 0.3)",
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Scan Button */}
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
                background: "#764ba2",
                color: "white",
                border: "none",
                borderRadius: "6px",
                fontWeight: "600",
                boxShadow: "0 2px 4px rgba(118, 75, 162, 0.3)",
                transition: "all 0.2s",
              }}
              onMouseOver={(e) => (e.target.style.background = "#6b3f99")}
              onMouseOut={(e) => (e.target.style.background = "#764ba2")}
            >
              📷 Capture & Scan Face
            </button>
            <p
              style={{
                margin: "8px 0 0 0",
                fontSize: "0.85em",
                color: "#718096",
              }}
            >
              ℹ️ Click to capture current frame and match against database
            </p>
          </div>
        )}
      </div>

      {/* Status Message */}
      <div
        style={{
          marginBottom: 15,
          padding: "12px 16px",
          borderRadius: "6px",
          background: status.includes("✅")
            ? "#f0fdf4"
            : status.includes("❌")
            ? "#fef2f2"
            : "#fef3c7",
          border: `2px solid ${
            status.includes("✅")
              ? "#86efac"
              : status.includes("❌")
              ? "#fca5a5"
              : "#fcd34d"
          }`,
          fontWeight: "600",
          color: status.includes("✅")
            ? "#166534"
            : status.includes("❌")
            ? "#991b1b"
            : "#92400e",
        }}
      >
        {status}
      </div>

      {/* Match Result - Success */}
      {matchedUser && (
        <div
          style={{
            marginBottom: 20,
            padding: "20px",
            background: "linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%)",
            borderRadius: "8px",
            border: "3px solid #48bb78",
            boxShadow: "0 4px 6px rgba(72, 187, 120, 0.2)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: "12px",
            }}
          >
            <span style={{ fontSize: "2em", marginRight: "12px" }}>✅</span>
            <h3 style={{ margin: 0, fontSize: "1.4em", color: "#22543d" }}>
              Match Found!
            </h3>
          </div>
          <div
            style={{
              background: "rgba(255,255,255,0.8)",
              padding: "15px",
              borderRadius: "6px",
              marginBottom: "10px",
            }}
          >
            <p style={{ margin: 0, fontSize: "0.9em", color: "#2d5e4f" }}>
              <strong>User ID:</strong>
            </p>
            <p
              style={{
                margin: "5px 0 0 0",
                fontFamily: "monospace",
                fontSize: "1.3em",
                color: "#22543d",
                fontWeight: "700",
                wordBreak: "break-all",
              }}
            >
              {matchedUser}
            </p>
          </div>
          {matchDistance !== null && (
            <div
              style={{
                background: "rgba(255,255,255,0.8)",
                padding: "12px",
                borderRadius: "6px",
              }}
            >
              <p style={{ margin: 0, fontSize: "0.95em", color: "#2d5e4f" }}>
                <strong>📊 Similarity Distance:</strong>{" "}
                {matchDistance.toFixed(4)}
              </p>
              <p
                style={{
                  margin: "5px 0 0 0",
                  fontSize: "0.85em",
                  color: "#38a169",
                }}
              >
                (Below threshold of 0.45 - Strong match)
              </p>
            </div>
          )}
        </div>
      )}

      {/* Match Result - No Match */}
      {!matchedUser && matchDistance !== null && (
        <div
          style={{
            marginBottom: 20,
            padding: "20px",
            background: "linear-gradient(135deg, #fed7d7 0%, #feb2b2 100%)",
            borderRadius: "8px",
            border: "3px solid #fc8181",
            boxShadow: "0 4px 6px rgba(252, 129, 129, 0.2)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: "12px",
            }}
          >
            <span style={{ fontSize: "2em", marginRight: "12px" }}>❌</span>
            <h3 style={{ margin: 0, fontSize: "1.4em", color: "#742a2a" }}>
              No Match Found
            </h3>
          </div>
          <div
            style={{
              background: "rgba(255,255,255,0.8)",
              padding: "15px",
              borderRadius: "6px",
            }}
          >
            <p style={{ margin: 0, fontSize: "0.95em", color: "#742a2a" }}>
              <strong>📊 Closest Distance:</strong> {matchDistance.toFixed(4)}
            </p>
            <p
              style={{
                margin: "5px 0 0 0",
                fontSize: "0.85em",
                color: "#c53030",
              }}
            >
              (Exceeds threshold of 0.45 - No confident match)
            </p>
          </div>
        </div>
      )}

      {/* Database Embeddings List */}
      {fetchedUsers.length > 0 && (
        <div
          style={{
            marginTop: 25,
            padding: "20px",
            background: "#f8fafc",
            borderRadius: "8px",
            border: "2px solid #e2e8f0",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: "15px",
            }}
          >
            <span style={{ fontSize: "1.5em", marginRight: "10px" }}>📊</span>
            <h3 style={{ margin: 0, fontSize: "1.1em", color: "#2d3748" }}>
              Database Comparison ({fetchedUsers.length} embeddings)
            </h3>
          </div>
          <p
            style={{
              margin: "0 0 12px 0",
              fontSize: "0.9em",
              color: "#718096",
            }}
          >
            All registered face embeddings being compared:
          </p>
          <div style={{ maxHeight: 220, overflow: "auto" }}>
            {fetchedUsers.map((user, idx) => (
              <div
                key={idx}
                style={{
                  padding: "12px",
                  marginBottom: 10,
                  background: "white",
                  border: "2px solid #e2e8f0",
                  borderRadius: "6px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                }}
              >
                <div style={{ marginBottom: "6px" }}>
                  <span
                    style={{
                      fontSize: "0.8em",
                      color: "#718096",
                      textTransform: "uppercase",
                      fontWeight: "600",
                    }}
                  >
                    User ID:
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: 12,
                    color: "#2d3748",
                    padding: "6px 8px",
                    background: "#edf2f7",
                    borderRadius: "4px",
                    marginBottom: "8px",
                    wordBreak: "break-all",
                  }}
                >
                  {user.user_id}
                </div>
                <div>
                  <span style={{ fontSize: "0.8em", color: "#718096" }}>
                    Embedding:
                  </span>
                  <span
                    style={{
                      fontFamily: "monospace",
                      fontSize: 11,
                      color: "#4a5568",
                    }}
                  >
                    [
                    {user.embedding
                      .slice(0, 5)
                      .map((v) => v.toFixed(3))
                      .join(", ")}
                    ...]
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
}
