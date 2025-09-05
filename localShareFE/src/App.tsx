import { useEffect, useRef, useState } from "react";
import "./App.css";

const resolveWebSocketAddress = () => {
  const explicit = (import.meta.env.VITE_WS_URL as string | undefined) || undefined;
  if (explicit) return explicit;
  const host = (import.meta.env.VITE_WS_HOST as string | undefined) || window.location.hostname;
  const port = (import.meta.env.VITE_WS_PORT as string | undefined) || (import.meta.env.PROD ? "5679" : "5555");
  const proto = window.location.protocol === "https:" ? "wss" : "ws";
  return `${proto}://${host}:${port}`;
};
const webSocketAddress = resolveWebSocketAddress();
function App() {
  const [text, setText] = useState("");
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | null>(null);
  const [lastReceivedText, setLastReceivedText] = useState<string | null>(null);

  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const ws = new WebSocket(webSocketAddress);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onerror = () => setConnected(false);

    ws.onmessage = (event: MessageEvent) => {
      try {
        const data =
          typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        const next =
          data && typeof data === "object" ? (data as any).text : undefined;
        if (next !== undefined && next !== null) {
          setText(String(next));
          setLastUpdatedAt(Date.now());
          setLastReceivedText(String(next));
        }
      } catch {
      }
    };

    return () => {
      try {
        ws.close();
      } catch {
      }
      wsRef.current = null;
    };
  }, []);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.getElementById(
        "copy-textarea"
      ) as HTMLTextAreaElement | null;
      if (el) {
        el.select();
        document.execCommand("copy");
        el.blur();
      }
    }
  };

  const sendCurrent = () => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify({ text }));
      } catch {
      }
    }
  };

  useEffect(() => {
    if (text === lastReceivedText) {
      return;
    }
    if (!connected) return;
    const tm = setTimeout(() => {
      sendCurrent();
    }, 40);
    return () => clearTimeout(tm);
  }, [text, connected]);

  return (
    <>
      <h1>Local Share</h1>

      <div
        className="card"
        style={{ gap: 12, display: "flex", flexDirection: "column" }}
      >
        <div>
          <label
            htmlFor="inputText"
            style={{ display: "block", marginBottom: 6 }}
          >
            Text Input (multiline)
          </label>
          <textarea
            id="inputText"
            placeholder="Type here or wait for WebSocket..."
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setLastUpdatedAt(Date.now());
            }}
            style={{ width: "100%", minHeight: 120, padding: 8 }}
          />
          <div style={{ fontSize: 12, color: "#888", marginTop: 6 }}>
            WebSocket: {connected ? "connected" : "disconnected"} (
            {webSocketAddress})
          </div>
        </div>

        <div>
          <label
            htmlFor="copy-textarea"
            style={{ display: "block", marginBottom: 6 }}
          >
            Copyable Text
          </label>
          <textarea
            id="copy-textarea"
            readOnly
            value={text}
            style={{ width: "100%", minHeight: 100, padding: 8 }}
          />
          <div style={{ marginTop: 8 }}>
            <button onClick={copyToClipboard}>Copy</button>
          </div>
          <div style={{ marginTop: 6, fontSize: 12, color: "#666" }}>
            {lastUpdatedAt ? (
              <>
                Latest @ {new Date(lastUpdatedAt).toLocaleString()}: {text}
              </>
            ) : (
              "Latest: —"
            )}
          </div>
        </div>
      </div>

      <p className="read-the-docs">
        Incoming messages like {`{ text: "newText" }`} replace the input value.
      </p>
    </>
  );
}

export default App;
