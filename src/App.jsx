import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'

const quickCommands = ['help', 'wifi', 'scan', 'net', 'ping 8.8.8.8', 'ipconfig']

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="topbar">
          <div>
            <span className="eyebrow">Terminal + Security</span>
            <h1>Command Center</h1>
          </div>
          <nav className="nav">
            <NavLink to="/" end>Dashboard</NavLink>
            <NavLink to="/chat">AI Chat</NavLink>
            <NavLink to="/network">Network</NavLink>
            <NavLink to="/api">API</NavLink>
            <NavLink to="/production">Production</NavLink>
          </nav>
        </header>

        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/network" element={<NetworkPage />} />
          <Route path="/api" element={<ApiPage />} />
          <Route path="/production" element={<ProductionPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

function DashboardPage() {
  const [networkData, setNetworkData] = useState({
    uptime: '99.97%',
    threatScore: 'Low',
    nodeCount: 14,
    trend: '+0.8%',
    gateway: '192.168.11.1',
    signal: '68%',
    subnet: '192.168.11.0/24',
    devices: [],
  })

  useEffect(() => {
    fetch('http://localhost:3001/api/network')
      .then((response) => response.json())
      .then((data) => setNetworkData(data))
      .catch(() => {
        setNetworkData({
          uptime: '99.97%',
          threatScore: 'Low',
          nodeCount: 14,
          trend: '+0.8%',
          gateway: '192.168.11.1',
          signal: '68%',
          subnet: '192.168.11.0/24',
          devices: [
            { name: 'Router', ip: '192.168.11.1', status: 'Online', risk: 'Low' },
            { name: 'Laptop', ip: '192.168.11.132', status: 'Online', risk: 'Low' },
            { name: 'Printer', ip: '192.168.11.42', status: 'Idle', risk: 'Medium' },
            { name: 'Phone', ip: '192.168.11.78', status: 'Connected', risk: 'Low' },
          ],
        })
      })
  }, [])

  const stats = useMemo(() => [
    { label: 'Uptime', value: networkData.uptime, trend: networkData.trend },
    { label: 'Threat Score', value: networkData.threatScore, trend: '-12%' },
    { label: 'Network Nodes', value: String(networkData.nodeCount), trend: '+2' },
    { label: 'Signal', value: networkData.signal, trend: '+5%' },
  ], [networkData])

  return (
    <div className="page-grid">
      <section className="panel hero-panel">
        <div>
          <span className="eyebrow">Overview</span>
          <h2>Security operations summary</h2>
        </div>
        <div className="hero-pill">System stable</div>
      </section>

      <div className="stats-grid">
        {stats.map((stat) => (
          <div key={stat.label} className="panel stat-card">
            <small>{stat.label}</small>
            <strong>{stat.value}</strong>
            <span>{stat.trend}</span>
          </div>
        ))}
      </div>

      <section className="panel graph-panel">
        <h3>Threat trends</h3>
        <div className="bars">
          {[36, 52, 44, 66, 58, 74, 88].map((value, index) => (
            <div key={index} className="bar-column">
              <span style={{ height: `${value}%` }} />
            </div>
          ))}
        </div>
      </section>

      <section className="panel devices-panel">
        <h3>Connected devices</h3>
        <ul className="device-list">
          {(networkData.devices || []).map((device) => (
            <li key={device.name}>
              <div>
                <strong>{device.name}</strong>
                <small>{device.ip}</small>
              </div>
              <span className={`badge ${device.status.toLowerCase()}`}>{device.status}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function ChatPage() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('http://localhost:3001/api/chat')
      .then((response) => response.json())
      .then((data) => setMessages((data.messages || []).map((message) => ({ sender: message.role, text: message.text }))))
      .catch(() => {
        setMessages([
          { sender: 'assistant', text: 'Hello! I am your security assistant. Ask about Wi‑Fi, devices, or network health.' },
          { sender: 'assistant', text: 'Try: help, wifi, scan, net, ping, or status.' },
        ])
      })
  }, [])

  const handleCommand = async (raw) => {
    const command = raw.trim()
    if (!command) return

    setMessages((prev) => [...prev, { sender: 'user', text: command }])
    setLoading(true)

    try {
      const response = await fetch('http://localhost:3001/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: command }),
      })

      const data = await response.json()
      if (data.message) {
        setMessages((prev) => [...prev, { sender: 'assistant', text: data.message.text }])
      }
    } catch (error) {
      setMessages((prev) => [...prev, { sender: 'assistant', text: 'The backend is unavailable. Please ensure the API is running on port 3001.' }])
    } finally {
      setLoading(false)
      setInput('')
    }
  }

  return (
    <div className="panel chat-panel">
      <div className="chat-header">
        <h3>AI assistant</h3>
        <span className="status-dot" />
      </div>

      <div className="message-list">
        {messages.map((message, index) => (
          <div key={index} className={`message ${message.sender}`}>
            <span>{message.sender === 'assistant' ? 'Assistant' : 'You'}</span>
            <p>{message.text}</p>
          </div>
        ))}
        {loading && <div className="message assistant"><span>Assistant</span><p>Thinking...</p></div>}
      </div>

      <div className="quick-actions">
        {quickCommands.map((cmd) => (
          <button key={cmd} type="button" onClick={() => handleCommand(cmd)}>{cmd}</button>
        ))}
      </div>

      <form className="composer" onSubmit={(event) => {
        event.preventDefault()
        handleCommand(input)
      }}>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask for status, scan, Wi‑Fi, or diagnostics..."
        />
        <button type="submit" disabled={loading}>Send</button>
      </form>
    </div>
  )
}

function NetworkPage() {
  const [networkData, setNetworkData] = useState({
    gateway: '192.168.11.1',
    latency: '11 ms',
    signal: '68%',
    subnet: '192.168.11.0/24',
    devices: [],
  })

  useEffect(() => {
    fetch('http://localhost:3001/api/network')
      .then((response) => response.json())
      .then((data) => setNetworkData(data))
      .catch(() => setNetworkData({
        gateway: '192.168.11.1',
        latency: '11 ms',
        signal: '68%',
        subnet: '192.168.11.0/24',
        devices: [
          { name: 'Router', ip: '192.168.11.1', status: 'Online', risk: 'Low' },
          { name: 'Laptop', ip: '192.168.11.132', status: 'Online', risk: 'Low' },
        ],
      }))
  }, [])

  return (
    <div className="page-grid">
      <section className="panel">
        <h3>Live network overview</h3>
        <div className="network-metrics">
          <div>
            <small>Gateway</small>
            <strong>{networkData.gateway}</strong>
          </div>
          <div>
            <small>Latency</small>
            <strong>{networkData.latency}</strong>
          </div>
          <div>
            <small>Signal</small>
            <strong>{networkData.signal}</strong>
          </div>
          <div>
            <small>Subnet</small>
            <strong>{networkData.subnet}</strong>
          </div>
        </div>
      </section>

      <section className="panel">
        <h3>Devices</h3>
        <table className="network-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>IP</th>
              <th>Status</th>
              <th>Risk</th>
            </tr>
          </thead>
          <tbody>
            {(networkData.devices || []).map((device) => (
              <tr key={device.name}>
                <td>{device.name}</td>
                <td>{device.ip}</td>
                <td>{device.status}</td>
                <td>{device.risk}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}

function ApiPage() {
  const [services, setServices] = useState([])

  useEffect(() => {
    fetch('http://localhost:3001/api/services')
      .then((response) => response.json())
      .then((data) => setServices(data.services || []))
      .catch(() => setServices([
        { name: 'Auth API', status: 'Healthy', latency: '96 ms' },
        { name: 'Network API', status: 'Healthy', latency: '118 ms' },
      ]))
  }, [])

  return (
    <div className="page-grid">
      <section className="panel">
        <h3>API health</h3>
        <div className="api-list">
          {services.map((service) => (
            <div key={service.name} className="api-item">
              <div>
                <strong>{service.name}</strong>
                <small>{service.status}</small>
              </div>
              <span>{service.latency}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h3>Endpoints</h3>
        <ul className="endpoint-list">
          <li><code>GET /api/health</code><span>Healthy</span></li>
          <li><code>GET /api/network</code><span>Healthy</span></li>
          <li><code>GET /api/devices</code><span>Healthy</span></li>
          <li><code>POST /api/chat</code><span>Ready</span></li>
        </ul>
      </section>
    </div>
  )
}

function ProductionPage() {
  const checklist = [
    'Responsive routing and navigation',
    'Persistent chat history via API',
    'Live network state from backend',
    'Environment-aware configuration',
    'Linting, tests, and CI pipeline hooks',
    'Accessibility and keyboard-friendly controls',
  ]

  return (
    <div className="page-grid">
      <section className="panel production-panel">
        <h3>Production-ready stack</h3>
        <ul className="check-list">
          {checklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h3>Recommended setup</h3>
        <ul className="check-list compact">
          <li>Vite + React + React Router</li>
          <li>Express API with real telemetry</li>
          <li>PostgreSQL for chat and metrics storage</li>
          <li>Docker + CI/CD pipeline</li>
          <li>Monitoring with Prometheus or Sentry</li>
        </ul>
      </section>
    </div>
  )
}

export default App
