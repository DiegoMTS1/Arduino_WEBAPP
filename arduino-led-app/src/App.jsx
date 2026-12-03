import { useState } from "react";
import "./App.css";

// Cambia esta IP por la dirección IP real de tu Arduino en la red local
const ARDUINO_IP = "192.168.1.6";
const BASE_URL = `http://${ARDUINO_IP}`;

export default function App() {
  const [ledEncendido, setLedEncendido] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [estadoTexto, setEstadoTexto] = useState("Listo");
  const [error, setError] = useState("");

  async function enviarComando(ruta, estadoEsperado) {
    setCargando(true);
    setError("");

    try {
      const res = await fetch(`${BASE_URL}${ruta}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const texto = (await res.text()).trim();
      setLedEncendido(estadoEsperado);
      setEstadoTexto(texto || (estadoEsperado ? "LED encendido" : "LED apagado"));
    } catch {
      setError(`Sin conexión con ${BASE_URL}${ruta}. Revisa WiFi, IP o CORS.`);
    } finally {
      setCargando(false);
    }
  }

  async function consultarEstado() {
    setCargando(true);
    setError("");

    try {
      const res = await fetch(`${BASE_URL}/status`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const texto = (await res.text()).trim();
      const encendido = ["on", "1", "encendido", "true"].includes(texto.toLowerCase());
      setLedEncendido(encendido);
      setEstadoTexto(texto || (encendido ? "ON" : "OFF"));
    } catch {
      setError(`No se pudo leer /status desde ${BASE_URL}/status.`);
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="card">
        <header className="card-header">
          <span className="badge">LAN · HTTP</span>
          <h1>Control de LED</h1>
          <p className="subtitle">
            Arduino en <code>{BASE_URL}</code>
          </p>
        </header>

        <div className={`status-box ${ledEncendido ? "is-on" : "is-off"}`}>
          <span className="dot" aria-hidden="true" />
          <div>
            <div className="status-label">Estado actual</div>
            <div className="status-value">{ledEncendido ? "ENCENDIDO" : "APAGADO"}</div>
          </div>
        </div>

        <div className="actions">
          <button
            type="button"
            className="btn btn-on"
            onClick={() => enviarComando("/on", true)}
            disabled={cargando}
          >
            Encender
          </button>

          <button
            type="button"
            className="btn btn-off"
            onClick={() => enviarComando("/off", false)}
            disabled={cargando}
          >
            Apagar
          </button>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={consultarEstado}
            disabled={cargando}
          >
            {cargando ? "Consultando..." : "Estado"}
          </button>
        </div>

        <p className="footer-note">{estadoTexto}</p>

        {error && (
          <div className="error-box" role="alert">
            {error}
          </div>
        )}
      </section>
    </main>
  );
}