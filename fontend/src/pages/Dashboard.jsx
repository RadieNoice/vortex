import Face_embedding from "../components/Face_embedding";
import Scanner from "../components/Scanner";
import Userlogs from "../components/Userlogs";

const Dashboard = () => {
  return (
    <div
      style={{
        maxWidth: 1400,
        margin: "0 auto",
        padding: "30px 20px",
        background: "#f5f7fa",
        minHeight: "100vh",
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          padding: "30px",
          borderRadius: "12px",
          marginBottom: "30px",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
        }}
      >
        <h1
          style={{
            textAlign: "center",
            color: "white",
            margin: 0,
            fontSize: "2.5em",
            fontWeight: "600",
          }}
        >
          🔐 Vortex Face Recognition System
        </h1>
        <p
          style={{
            textAlign: "center",
            color: "rgba(255,255,255,0.9)",
            margin: "10px 0 0 0",
            fontSize: "1.1em",
          }}
        >
          Advanced facial recognition for secure attendance tracking
        </p>
      </div>

      {/* Main Content Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "30px",
          marginBottom: "30px",
        }}
      >
        {/* Left Column - Enrollment */}
        <div>
          <div
            style={{
              background: "white",
              borderRadius: "12px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              overflow: "hidden",
            }}
          >
            <Face_embedding />
          </div>
        </div>

        {/* Right Column - Scanner */}
        <div>
          <div
            style={{
              background: "white",
              borderRadius: "12px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              overflow: "hidden",
            }}
          >
            <Scanner />
          </div>
        </div>
      </div>

      {/* User Logs Section */}
      <div
        style={{
          background: "white",
          borderRadius: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          overflow: "hidden",
        }}
      >
        <Userlogs />
      </div>
    </div>
  );
};

export default Dashboard;
