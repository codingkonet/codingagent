const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const initialMessages = [
  { id: 1, role: 'assistant', text: 'Hello! I am your security assistant. Ask about Wi‑Fi, devices, or network health.' },
  { id: 2, role: 'assistant', text: 'Try: help, wifi, scan, net, ping, or status.' },
];

const messages = [...initialMessages];

const networkState = {
  gateway: '192.168.11.1',
  signal: '68%',
  latency: '11 ms',
  subnet: '192.168.11.0/24',
  uptime: '99.97%',
  threatScore: 'Low',
  nodeCount: 14,
  trend: '+0.8%',
  alertLevel: 'Stable',
  devices: [
    { name: 'Router', ip: '192.168.11.1', status: 'Online', risk: 'Low' },
    { name: 'Laptop', ip: '192.168.11.132', status: 'Online', risk: 'Low' },
    { name: 'Printer', ip: '192.168.11.42', status: 'Idle', risk: 'Medium' },
    { name: 'Phone', ip: '192.168.11.78', status: 'Connected', risk: 'Low' },
  ],
};

const apiServices = [
  { name: 'Auth API', status: 'Healthy', latency: '96 ms' },
  { name: 'Network API', status: 'Healthy', latency: '118 ms' },
  { name: 'Alert Queue', status: 'Warning', latency: '260 ms' },
  { name: 'Telemetry', status: 'Healthy', latency: '81 ms' },
];

const responseMap = {
  help: 'Commands: help, wifi, scan, net, ping, ipconfig, ls, pwd, whoami, status.',
  wifi: 'Wi‑Fi status: connected to QUAI D\'ORIENT. Signal strength is 68% and security is WPA2 Personal.',
  scan: 'LAN scan summary: gateway 192.168.11.1 is online. No other active hosts were seen in the current subnet sweep.',
  net: 'IP configuration: Wi‑Fi adapter 192.168.11.132, gateway 192.168.11.1, subnet mask 255.255.255.0.',
  ipconfig: 'IP configuration: Wi‑Fi adapter 192.168.11.132, gateway 192.168.11.1, subnet mask 255.255.255.0.',
  ping: 'Ping test to 8.8.8.8 succeeded. Latency is within expected range.',
  ls: 'Filesystem snapshot: desktop, downloads, documents, and project files are available.',
  pwd: 'Current workspace: C:/Users/ouag',
  whoami: 'Current user: ouag',
  status: 'System status: healthy overview, stable gateway, low threat profile, and steady API response times.',
};

function buildAssistantReply(input) {
  const clean = String(input || '').trim().toLowerCase();
  if (!clean) return 'Please enter a command or a question about the network.';

  if (clean.includes('wifi')) return responseMap.wifi;
  if (clean.includes('scan') || clean.includes('discover') || clean.includes('devices')) return responseMap.scan;
  if (clean.includes('net') || clean.includes('ipconfig') || clean.includes('adapter')) return responseMap.net;
  if (clean.includes('ping')) return responseMap.ping;
  if (clean.includes('status')) return responseMap.status;
  if (clean.includes('help')) return responseMap.help;
  if (clean.includes('ls')) return responseMap.ls;
  if (clean.includes('pwd')) return responseMap.pwd;
  if (clean.includes('whoami')) return responseMap.whoami;

  return 'I can help with Wi‑Fi checks, local network scans, diagnostics, and API status. Try help or wifi.';
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/network', (req, res) => {
  res.json(networkState);
});

app.get('/api/devices', (req, res) => {
  res.json({ devices: networkState.devices });
});

app.get('/api/services', (req, res) => {
  res.json({ services: apiServices });
});

app.get('/api/chat', (req, res) => {
  res.json({ messages });
});

app.post('/api/chat', (req, res) => {
  const payload = req.body || {};
  const text = String(payload.message || '').trim();

  if (!text) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  const userMessage = { id: Date.now(), role: 'user', text };
  const assistantReply = { id: Date.now() + 1, role: 'assistant', text: buildAssistantReply(text) };

  messages.push(userMessage, assistantReply);

  res.json({ message: assistantReply });
});

app.listen(PORT, () => {
  console.log(`Security assistant API running on http://localhost:${PORT}`);
});
