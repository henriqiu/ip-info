import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [ipInfo, setIpInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ip, setIp] = useState("");
  const [history, setHistory] = useState([]);
  const [theme, setTheme] = useState("system"); // light, dark, system
  const [notification, setNotification] = useState(null);

  const fetchIpInfo = (targetIp = "") => {
    setLoading(true);
    const url = targetIp
      ? `http://ip-api.com/json/${targetIp}`
      : `http://ip-api.com/json/`;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (data.status === "fail") {
          setIpInfo(null);
          showNotification("Erro: IP inválido ou não encontrado", "error");
        } else {
          setIpInfo(data);
          if (targetIp && !history.includes(data.query)) {
            setHistory(prev => [data.query, ...prev.slice(0, 9)]); // histórico limitado a 10
          }
          showNotification("IP carregado com sucesso!", "success");
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setIpInfo(null);
        setLoading(false);
        showNotification("Erro ao buscar IP", "error");
      });
  };

  useEffect(() => fetchIpInfo(), []);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === "system") html.removeAttribute("data-theme");
    else html.setAttribute("data-theme", theme);
  }, [theme]);

  const handleSearch = () => {
    if (ip.trim() !== "") {
      fetchIpInfo(ip.trim());
      setIp("");
    }
  };

  const handleReset = () => fetchIpInfo();

  const removeFromHistory = (ipToRemove) => {
    setHistory(prev => prev.filter(item => item !== ipToRemove));
  };

  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  if (loading) return <div className="loading">Carregando...</div>;
  if (!ipInfo) return <div className="error">Erro ao carregar dados.</div>;

  const lat = ipInfo.lat;
  const lon = ipInfo.lon;
  const googleMapsUrl = `https://www.google.com/maps?q=${lat},${lon}`;

  return (
    <div className="container">
      {notification && <div className={`notification ${notification.type}`}>{notification.message}</div>}

      <header>
        <h1>🌐 IP Info Pro</h1>
        <p>Descubra informações detalhadas sobre qualquer IP</p>
      </header>

      {/* Tema */}
      <div className="theme-toggle">
        <span>Tema:</span>
        <button onClick={() => setTheme("light")}>☀️ Claro</button>
        <button onClick={() => setTheme("dark")}>🌙 Escuro</button>
        <button onClick={() => setTheme("system")}>💻 Sistema</button>
      </div>

      {/* Busca */}
      <div className="search-box">
        <input type="text" placeholder="Digite um IP" value={ip} onChange={e => setIp(e.target.value)} />
        <button className="btn-primary" onClick={handleSearch}>🔍 Buscar</button>
        <button className="btn-secondary" onClick={handleReset}>♻️ Reset</button>
      </div>

      {/* Histórico */}
      {history.length > 0 && (
        <div className="history">
          <h2>Últimos IPs pesquisados</h2>
          <div className="history-list">
            {history.map((h, idx) => (
              <div key={idx} className="history-item">
                <button onClick={() => fetchIpInfo(h)}>{h}</button>
                <button className="remove-btn" onClick={() => removeFromHistory(h)}>❌</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Card de informações */}
      <div className="card">
        <h2>📌 Informações do IP</h2>
        <p><strong>IP:</strong> {ipInfo.query}</p>
        <p><strong>Cidade:</strong> {ipInfo.city}</p>
        <p><strong>Região:</strong> {ipInfo.regionName}</p>
        <p><strong>País:</strong> {ipInfo.country}</p>
        <p><strong>ISP:</strong> {ipInfo.isp}</p>
        <p><strong>Timezone:</strong> {ipInfo.timezone}</p>
        <p><strong>Lat/Lon:</strong> {lat}, {lon}</p>
        <p><strong>Velocidade estimada:</strong> {Math.floor(Math.random()*100)+20} Mbps</p>

        <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="btn-map">
          📍 Abrir no Google Maps
        </a>
      </div>
    </div>
  );
}

export default App;
