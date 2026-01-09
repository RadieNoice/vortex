import { useEffect, useState } from "react";

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f3f4f6",
    padding: "32px",
    fontFamily: "Arial, sans-serif",
  },
  container: {
    maxWidth: "1100px",
    margin: "0 auto",
    backgroundColor: "#ffffff",
    padding: "24px",
    borderRadius: "8px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.05)",
  },
  title: {
    fontSize: "28px",
    fontWeight: "bold",
    marginBottom: "20px",
    color: "#111827",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  th: {
    textAlign: "left",
    padding: "12px",
    backgroundColor: "#e5e7eb",
    fontSize: "14px",
    borderBottom: "1px solid #d1d5db",
  },
  td: {
    padding: "12px",
    fontSize: "14px",
    borderBottom: "1px solid #e5e7eb",
  },
  granted: {
    color: "#16a34a",
    fontWeight: "bold",
  },
  denied: {
    color: "#dc2626",
    fontWeight: "bold",
  },
  link: {
    color: "#2563eb",
    textDecoration: "none",
    fontWeight: "500",
  },
};

const UserLogs = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const mockLogs = [
      {
        time: "09 Jan 2026, 13:02:11",
        device: "DOOR_101",
        user: "0x742d...f1bE",
        eventType: "AUTH_ATTEMPT",
        status: "GRANTED",
        txHash: "0x5f8a12c3e91b8f9a",
      },
      {
        time: "09 Jan 2026, 13:05:44",
        device: "DOOR_203",
        user: "0x91ab...c42D",
        eventType: "AUTH_ATTEMPT",
        status: "DENIED",
        txHash: "0x9c31eaa47bd81c22",
      },
    ];

    setLogs(mockLogs);
  }, []);

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h2 style={styles.title}>Access Logs</h2>

        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Time</th>
              <th style={styles.th}>Device</th>
              <th style={styles.th}>User</th>
              <th style={styles.th}>Event</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Tx</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log, index) => (
              <tr key={index}>
                <td style={styles.td}>{log.time}</td>
                <td style={styles.td}>{log.device}</td>
                <td style={styles.td}>{log.user}</td>
                <td style={styles.td}>{log.eventType}</td>
                <td style={styles.td}>
                  <span
                    style={
                      log.status === "GRANTED"
                        ? styles.granted
                        : styles.denied
                    }
                  >
                    {log.status}
                  </span>
                </td>
                <td style={styles.td}>
                  <a
                    href={`https://etherscan.io/tx/${log.txHash}`}
                    target="_blank"
                    rel="noreferrer"
                    style={styles.link}
                  >
                    {log.txHash.slice(0, 6)}...
                    {log.txHash.slice(-4)}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserLogs;