'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

type Severity = 'Low' | 'Medium' | 'High' | 'Critical';
type Status = 'New' | 'In Progress' | 'Resolved';
type SystemState = 'Idle' | 'Monitoring' | 'Alert Triggered';
type AIStatus = 'Normal' | 'Unusual Gathering' | 'Pushing Detected' | 'Fight Suspected';
type View = 'dashboard' | 'camera' | 'history' | 'settings';

type EventItem = {
  id: string;
  time: string;
  severity: Severity;
  status: Status;
  behavior: AIStatus;
  location: string;
  confidence: number;
  note: string;
  snapshot?: string;
};

const seedEvents: EventItem[] = [
  {
    id: 'EV-2401',
    time: '08:12',
    severity: 'Medium',
    status: 'Resolved',
    behavior: 'Unusual Gathering',
    location: 'Hallway A',
    confidence: 71,
    note: 'Crowd formed near classroom entrance. Staff dispersed students.',
  },
  {
    id: 'EV-2402',
    time: '09:47',
    severity: 'High',
    status: 'In Progress',
    behavior: 'Pushing Detected',
    location: 'Staircase B',
    confidence: 86,
    note: 'Rapid motion and close-contact behavior flagged by monitoring engine.',
  },
  {
    id: 'EV-2403',
    time: '10:31',
    severity: 'Low',
    status: 'Resolved',
    behavior: 'Normal',
    location: 'Canteen',
    confidence: 22,
    note: 'False positive after crowd movement near lunch line.',
  },
  {
    id: 'EV-2404',
    time: '11:06',
    severity: 'Critical',
    status: 'New',
    behavior: 'Fight Suspected',
    location: 'Playground East',
    confidence: 93,
    note: 'High-risk interaction pattern detected. Immediate intervention recommended.',
  },
];

const severityClass: Record<Severity, string> = {
  Low: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  Medium: 'bg-yellow-500/15 text-yellow-300 border-yellow-400/30',
  High: 'bg-orange-500/15 text-orange-300 border-orange-400/30',
  Critical: 'bg-red-500/15 text-red-300 border-red-400/30',
};

const statusClass: Record<Status, string> = {
  New: 'bg-red-500/15 text-red-300 border-red-400/30',
  'In Progress': 'bg-yellow-500/15 text-yellow-300 border-yellow-400/30',
  Resolved: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
};

const aiClass: Record<AIStatus, string> = {
  Normal: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  'Unusual Gathering': 'bg-yellow-500/15 text-yellow-300 border-yellow-400/30',
  'Pushing Detected': 'bg-orange-500/15 text-orange-300 border-orange-400/30',
  'Fight Suspected': 'bg-red-500/15 text-red-300 border-red-400/30',
};

const navItems = [
  { key: 'dashboard', label: 'Dashboard', icon: '📊' },
  { key: 'camera', label: 'Camera Monitoring', icon: '📷' },
  { key: 'history', label: 'Event History', icon: '🕘' },
  { key: 'settings', label: 'Settings', icon: '⚙️' },
] as const;

function formatNow() {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function randomItem<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

function makeSimulatedEvent(snapshot?: string): EventItem {
  const behavior = randomItem<AIStatus>([
    'Unusual Gathering',
    'Pushing Detected',
    'Fight Suspected',
    'Normal',
  ]);

  const confidence =
    behavior === 'Normal'
      ? 25 + Math.floor(Math.random() * 20)
      : behavior === 'Unusual Gathering'
      ? 55 + Math.floor(Math.random() * 20)
      : behavior === 'Pushing Detected'
      ? 72 + Math.floor(Math.random() * 18)
      : 85 + Math.floor(Math.random() * 14);

  const severity: Severity =
    behavior === 'Normal'
      ? 'Low'
      : behavior === 'Unusual Gathering'
      ? 'Medium'
      : behavior === 'Pushing Detected'
      ? 'High'
      : 'Critical';

  return {
    id: `EV-${Math.floor(1000 + Math.random() * 9000)}`,
    time: formatNow(),
    severity,
    status: severity === 'Critical' ? 'New' : randomItem<Status>(['New', 'In Progress', 'Resolved']),
    behavior,
    location: randomItem(['Hallway A', 'Staircase B', 'Playground East', 'Canteen', 'Corridor C']),
    confidence,
    note:
      behavior === 'Fight Suspected'
        ? 'High-risk interaction pattern detected. Contact staff immediately.'
        : behavior === 'Pushing Detected'
        ? 'Aggressive physical movement trend detected in close proximity.'
        : behavior === 'Unusual Gathering'
        ? 'Unusual student clustering behavior detected in monitoring zone.'
        : 'Low-risk motion pattern observed. Review recommended.',
    snapshot,
  };
}

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl shadow-black/20 ${className}`}>
      {children}
    </div>
  );
}

function Badge({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${className}`}>{children}</span>;
}

export default function SchoolSafetyMonitoringDemo() {
  const [view, setView] = useState<View>('dashboard');
  const [events, setEvents] = useState<EventItem[]>(seedEvents);
  const [selectedId, setSelectedId] = useState<string>(seedEvents[1].id);
  const [systemState, setSystemState] = useState<SystemState>('Idle');
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraStatus, setCameraStatus] = useState('Camera Off');
  const [aiStatus, setAiStatus] = useState<AIStatus>('Normal');
  const [snapshot, setSnapshot] = useState<string | undefined>();
  const [toast, setToast] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | Severity>('All');
  const [chatOpen, setChatOpen] = useState(true);
  const [chatMessages, setChatMessages] = useState([
    { role: 'bot', text: 'Xin chào. Tôi là Safety Assistant. Khi có cảnh báo, tôi sẽ gợi ý cách xử lý an toàn và bình tĩnh.' },
  ]);
  const [sensitivity, setSensitivity] = useState(70);
  const [soundOn, setSoundOn] = useState(true);
  const [cameraArea, setCameraArea] = useState('Hallway A');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<number | null>(null);

  const selectedEvent = useMemo(() => events.find((e) => e.id === selectedId) ?? events[0], [events, selectedId]);

  const stats = useMemo(() => {
    const todayAlerts = events.length;
    const critical = events.filter((e) => e.severity === 'Critical').length;
    const avgConfidence = Math.round(events.reduce((sum, e) => sum + e.confidence, 0) / events.length);
    const resolved = events.filter((e) => e.status === 'Resolved').length;
    return { todayAlerts, critical, avgConfidence, resolved };
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      const matchesSeverity = severityFilter === 'All' || e.severity === severityFilter;
      const hay = `${e.id} ${e.location} ${e.behavior} ${e.note}`.toLowerCase();
      const matchesQuery = hay.includes(query.toLowerCase());
      return matchesSeverity && matchesQuery;
    });
  }, [events, query, severityFilter]);

  const barData = useMemo(() => {
    const counts = { Low: 0, Medium: 0, High: 0, Critical: 0 } as Record<Severity, number>;
    events.forEach((e) => counts[e.severity]++);
    return [
      { label: 'Low', value: counts.Low },
      { label: 'Medium', value: counts.Medium },
      { label: 'High', value: counts.High },
      { label: 'Critical', value: counts.Critical },
    ];
  }, [events]);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  function pushToast(message: string) {
    setToast(message);
  }

  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraStatus('Browser not supported');
      pushToast('Trình duyệt này không hỗ trợ webcam.');
      return;
    }
    try {
      setCameraStatus('Requesting Permission');
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => null);
      }
      setCameraOn(true);
      setCameraStatus('Camera Live');
      setSystemState('Idle');
      pushToast('Webcam đã bật.');
    } catch {
      setCameraStatus('Error');
      pushToast('Không thể truy cập camera. Hãy kiểm tra quyền truy cập.');
    }
  }

  function stopCamera() {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }
    setCameraOn(false);
    setCameraStatus('Camera Off');
    setSystemState('Idle');
    setAiStatus('Normal');
  }

  function captureSnapshot() {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const width = video.videoWidth || 640;
    const height = video.videoHeight || 360;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);
    const url = canvas.toDataURL('image/png');
    setSnapshot(url);
    pushToast('Đã chụp ảnh từ camera.');
  }

  function simulateIncident(withSnapshot = false) {
    const ev = makeSimulatedEvent(withSnapshot ? snapshot : undefined);
    setEvents((prev) => [ev, ...prev]);
    setSelectedId(ev.id);
    setAiStatus(ev.behavior);
    setSystemState(ev.severity === 'Low' ? 'Monitoring' : 'Alert Triggered');
    pushToast(`Cảnh báo mới: ${ev.behavior}`);
    if (view !== 'history') setView('camera');
  }

  function startMonitoring() {
    if (!cameraOn) {
      pushToast('Bật camera trước đã.');
      return;
    }
    setSystemState('Monitoring');
    setCameraStatus('Monitoring Active');
    pushToast('Bắt đầu giám sát.');
    if (intervalRef.current) window.clearInterval(intervalRef.current);
    intervalRef.current = window.setInterval(() => {
      const roll = Math.random();
      if (roll > 0.76) {
        const ev = makeSimulatedEvent(snapshot);
        setEvents((prev) => [ev, ...prev]);
        setSelectedId(ev.id);
        setAiStatus(ev.behavior);
        setSystemState(ev.severity === 'Low' ? 'Monitoring' : 'Alert Triggered');
      } else {
        setAiStatus(randomItem<AIStatus>(['Normal', 'Normal', 'Unusual Gathering', 'Normal']));
        setSystemState('Monitoring');
      }
    }, 4000);
  }

  function stopMonitoring() {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setSystemState(cameraOn ? 'Idle' : 'Idle');
    setCameraStatus(cameraOn ? 'Camera Live' : 'Camera Off');
    setAiStatus('Normal');
    pushToast('Đã dừng giám sát.');
  }

  function updateSelectedStatus(status: Status) {
    setEvents((prev) => prev.map((e) => (e.id === selectedId ? { ...e, status } : e)));
    pushToast(`Sự kiện ${selectedId} đã chuyển sang ${status}.`);
  }

  function sendChatQuickReply(text: string) {
    setChatMessages((prev) => [...prev, { role: 'user', text }]);
    let reply = 'Ghi nhận. Hãy giữ bình tĩnh, tránh tập trung đông người và báo cho giáo viên trực ban.';
    if (/khẩn|fight|đánh/i.test(text)) reply = 'Khuyến nghị: tiếp cận khu vực theo nhóm người lớn, tách học sinh liên quan và ưu tiên an toàn cho người xung quanh.';
    if (/bằng chứng|ảnh/i.test(text)) reply = 'Hãy lưu ảnh chụp, thời gian, vị trí và ghi chú ngắn gọn để làm báo cáo sau xử lý.';
    window.setTimeout(() => {
      setChatMessages((prev) => [...prev, { role: 'bot', text: reply }]);
    }, 500);
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#1e293b,_#020617_55%)] text-white">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 shrink-0 border-r border-white/10 bg-slate-950/50 p-6 lg:block">
          <div className="mb-8 flex items-center gap-3">
            <div className="rounded-2xl bg-cyan-500/20 p-3 text-2xl text-cyan-300">🛡️</div>
            <div>
              <p className="text-lg font-bold">School Safety AI</p>
              <p className="text-sm text-slate-400">Monitoring Demo</p>
            </div>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const active = view === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setView(item.key)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${
                    active ? 'bg-cyan-500/20 text-white shadow-lg shadow-cyan-500/10' : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <Card className="mt-8 p-5">
            <p className="text-sm font-semibold text-slate-300">System Overview</p>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <div className="flex items-center justify-between">
                <span>State</span>
                <Badge className={systemState === 'Alert Triggered' ? severityClass.Critical : systemState === 'Monitoring' ? severityClass.Medium : severityClass.Low}>{systemState}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>Camera</span>
                <span className="text-slate-100">{cameraOn ? 'Online' : 'Offline'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Zone</span>
                <span className="text-slate-100">{cameraArea}</span>
              </div>
            </div>
          </Card>
        </aside>

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">AI School Safety Monitoring System</h1>
              <p className="mt-2 text-sm text-slate-300">Bản demo web kết hợp camera, cảnh báo nguy cơ và lịch sử sự kiện.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge className={cameraOn ? severityClass.Low : severityClass.Medium}>{cameraStatus}</Badge>
              <Badge className={aiClass[aiStatus]}>{aiStatus}</Badge>
            </div>
          </div>

          {view === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'Alerts Today', value: stats.todayAlerts, icon: '🔔' },
                  { label: 'Critical Events', value: stats.critical, icon: '⚠️' },
                  { label: 'Avg Confidence', value: `${stats.avgConfidence}%`, icon: '📈' },
                  { label: 'Resolved Cases', value: stats.resolved, icon: '✅' },
                ].map((item) => (
                  <div key={item.label} className="transition hover:-translate-y-1">
                    <Card className="p-5">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm text-slate-400">{item.label}</p>
                          <p className="mt-3 text-3xl font-bold">{item.value}</p>
                        </div>
                        <div className="rounded-2xl bg-white/5 p-3 text-xl text-cyan-300">{item.icon}</div>
                      </div>
                    </Card>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 xl:grid-cols-[1.2fr,0.8fr]">
                <Card className="p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <p className="text-lg font-semibold">Alert Severity Distribution</p>
                      <p className="text-sm text-slate-400">Tổng quan mức độ cảnh báo ghi nhận hôm nay</p>
                    </div>
                    <span className="text-cyan-300">📈</span>
                  </div>
                  <div className="space-y-4">
                    {barData.map((bar) => (
                      <div key={bar.label}>
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="text-slate-300">{bar.label}</span>
                          <span className="font-semibold">{bar.value}</span>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full bg-white/5">
                          <div
                            style={{ width: `${Math.max(10, (bar.value / Math.max(...barData.map((b) => b.value), 1)) * 100)}%` }}
                            className="h-full rounded-full bg-cyan-400 transition-all duration-500"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <p className="text-lg font-semibold">Recent Alerts</p>
                      <p className="text-sm text-slate-400">Sự kiện mới nhất cần chú ý</p>
                    </div>
                    <span className="text-slate-400">→</span>
                  </div>
                  <div className="space-y-3">
                    {events.slice(0, 4).map((event) => (
                      <button
                        key={event.id}
                        onClick={() => {
                          setSelectedId(event.id);
                          setView('history');
                        }}
                        className="w-full rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition hover:bg-white/10"
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <p className="font-semibold">{event.id}</p>
                          <Badge className={severityClass[event.severity]}>{event.severity}</Badge>
                        </div>
                        <p className="text-sm text-slate-300">{event.behavior}</p>
                        <p className="mt-1 text-xs text-slate-400">{event.location} • {event.time}</p>
                      </button>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          )}

          {view === 'camera' && (
            <div className="grid gap-6 xl:grid-cols-[1.15fr,0.85fr]">
              <Card className="overflow-hidden p-4 md:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold">Live Camera Monitoring</p>
                    <p className="text-sm text-slate-400">Webcam thật qua trình duyệt. Hãy cấp quyền camera để xem trực tiếp.</p>
                  </div>
                  <div className="flex gap-2">
                    <Badge className={cameraOn ? severityClass.Low : severityClass.Medium}>{cameraOn ? 'Camera Live' : 'Camera Off'}</Badge>
                    <Badge className={aiClass[aiStatus]}>{aiStatus}</Badge>
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-black">
                  <video ref={videoRef} className="aspect-video w-full object-cover" autoPlay playsInline muted />
                  {!cameraOn && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/70 text-center">
                      <span className="text-5xl text-slate-400">📷</span>
                      <div>
                        <p className="text-lg font-semibold">Camera chưa bật</p>
                        <p className="text-sm text-slate-400">Bấm “Power On” để mở webcam thật trên trình duyệt.</p>
                      </div>
                    </div>
                  )}

                  <div className="absolute left-4 top-4 flex items-center gap-2">
                    <Badge className={cameraOn ? severityClass.Low : severityClass.Medium}>{cameraStatus}</Badge>
                    <Badge className={aiClass[aiStatus]}>AI: {aiStatus}</Badge>
                  </div>

                  <div className="absolute bottom-4 right-4 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-xs text-slate-200">
                    FPS ~ 24 • Zone: {cameraArea}
                  </div>
                </div>

                <canvas ref={canvasRef} className="hidden" />

                <div className="mt-4 flex flex-wrap gap-3">
                  <button type="button" onClick={() => { console.log('CLICK POWER ON'); startCamera(); }} className="rounded-2xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400">
                    <span className="inline-flex items-center gap-2"><span>⏻</span> Power On</span>
                  </button>
                  <button type="button" onClick={stopCamera} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold transition hover:bg-white/10">
                    <span className="inline-flex items-center gap-2"><span>■</span> Power Off</span>
                  </button>
                  <button type="button" onClick={captureSnapshot} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold transition hover:bg-white/10">
                    <span className="inline-flex items-center gap-2"><span>🖼️</span> Capture</span>
                  </button>
                  <button type="button" onClick={startMonitoring} className="rounded-2xl border border-yellow-400/20 bg-yellow-500/10 px-4 py-3 font-semibold text-yellow-200 transition hover:bg-yellow-500/20">
                    <span className="inline-flex items-center gap-2"><span>▶</span> Start Monitoring</span>
                  </button>
                  <button type="button" onClick={stopMonitoring} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold transition hover:bg-white/10">
                    <span className="inline-flex items-center gap-2"><span>■</span> Stop Monitoring</span>
                  </button>
                  <button type="button" onClick={() => simulateIncident(true)} className="rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 font-semibold text-red-200 transition hover:bg-red-500/20">
                    <span className="inline-flex items-center gap-2"><span>⚠️</span> Simulate Incident</span>
                  </button>
                </div>

                {snapshot && (
                  <div className="mt-6">
                    <p className="mb-3 text-sm font-semibold text-slate-300">Latest Snapshot</p>
                    <img src={snapshot} alt="Snapshot" className="h-48 w-full rounded-3xl border border-white/10 object-cover" />
                  </div>
                )}
              </Card>

              <div className="space-y-6">
                <Card className="p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-lg font-semibold">Realtime Log</p>
                    <span className="text-cyan-300">📈</span>
                  </div>
                  <div className="space-y-3">
                    {events.slice(0, 5).map((event) => (
                      <div key={event.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold">{event.behavior}</p>
                          <Badge className={severityClass[event.severity]}>{event.severity}</Badge>
                        </div>
                        <p className="mt-2 text-sm text-slate-300">{event.location}</p>
                        <p className="mt-1 text-xs text-slate-400">{event.time} • Confidence {event.confidence}%</p>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-5">
                  <p className="text-lg font-semibold">Recommended Action</p>
                  <div className="mt-4 space-y-3 text-sm text-slate-300">
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">1. Xác minh tình huống qua camera hoặc trực tiếp tại khu vực.</div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">2. Liên hệ giáo viên trực ban và tránh tập trung đông học sinh.</div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">3. Lưu thời gian, ảnh chụp và mức độ để làm báo cáo xử lý.</div>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {view === 'history' && (
            <div className="grid gap-6 xl:grid-cols-[1.05fr,0.95fr]">
              <Card className="p-5">
                <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-lg font-semibold">Event History</p>
                    <p className="text-sm text-slate-400">Tra cứu, lọc và xem chi tiết từng sự kiện.</p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">🔎</span>
                      <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search events"
                        className="rounded-2xl border border-white/10 bg-white/5 py-2 pl-10 pr-4 text-sm outline-none placeholder:text-slate-500 focus:border-cyan-400/40"
                      />
                    </div>
                    <select
                      value={severityFilter}
                      onChange={(e) => setSeverityFilter(e.target.value as 'All' | Severity)}
                      className="rounded-2xl border border-white/10 bg-slate-900 px-4 py-2 text-sm outline-none"
                    >
                      <option>All</option>
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                      <option>Critical</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredEvents.map((event) => (
                    <button
                      key={event.id}
                      onClick={() => setSelectedId(event.id)}
                      className={`w-full rounded-2xl border p-4 text-left transition ${selectedId === event.id ? 'border-cyan-400/40 bg-cyan-500/10' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold">{event.id} • {event.behavior}</p>
                          <p className="mt-1 text-sm text-slate-400">{event.location} • {event.time}</p>
                        </div>
                        <div className="flex gap-2">
                          <Badge className={severityClass[event.severity]}>{event.severity}</Badge>
                          <Badge className={statusClass[event.status]}>{event.status}</Badge>
                        </div>
                      </div>
                    </button>
                  ))}
                  {filteredEvents.length === 0 && (
                    <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 p-10 text-center text-slate-400">
                      Không có sự kiện nào khớp bộ lọc.
                    </div>
                  )}
                </div>
              </Card>

              <Card className="p-6">
                {selectedEvent ? (
                  <div>
                    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-2xl font-bold">{selectedEvent.id}</p>
                        <p className="mt-1 text-slate-400">{selectedEvent.location} • {selectedEvent.time}</p>
                      </div>
                      <div className="flex gap-2">
                        <Badge className={severityClass[selectedEvent.severity]}>{selectedEvent.severity}</Badge>
                        <Badge className={statusClass[selectedEvent.status]}>{selectedEvent.status}</Badge>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <p className="text-sm text-slate-400">Behavior</p>
                        <p className="mt-2 font-semibold">{selectedEvent.behavior}</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <p className="text-sm text-slate-400">Confidence</p>
                        <p className="mt-2 font-semibold">{selectedEvent.confidence}%</p>
                      </div>
                    </div>

                    <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                      <p className="text-sm text-slate-400">Incident Note</p>
                      <p className="mt-2 leading-7 text-slate-200">{selectedEvent.note}</p>
                    </div>

                    {selectedEvent.snapshot ? (
                      <img src={selectedEvent.snapshot} alt="Event snapshot" className="mt-4 h-64 w-full rounded-3xl border border-white/10 object-cover" />
                    ) : (
                      <div className="mt-4 flex h-64 items-center justify-center rounded-3xl border border-dashed border-white/10 bg-white/5 text-slate-400">
                        Chưa có ảnh chụp cho sự kiện này.
                      </div>
                    )}

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button onClick={() => updateSelectedStatus('In Progress')} className="rounded-2xl border border-yellow-400/20 bg-yellow-500/10 px-4 py-3 font-semibold text-yellow-200">Mark In Progress</button>
                      <button onClick={() => updateSelectedStatus('Resolved')} className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 font-semibold text-emerald-200">Mark Resolved</button>
                      <button onClick={() => sendChatQuickReply('Tạo báo cáo ngắn từ sự kiện này')} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold">Report Assist</button>
                    </div>
                  </div>
                ) : null}
              </Card>
            </div>
          )}

          {view === 'settings' && (
            <div className="grid gap-6 xl:grid-cols-2">
              <Card className="p-6">
                <p className="text-lg font-semibold">System Settings</p>
                <div className="mt-6 space-y-6">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-sm text-slate-300">AI Sensitivity</label>
                      <span className="text-sm font-semibold">{sensitivity}%</span>
                    </div>
                    <input type="range" min={40} max={95} value={sensitivity} onChange={(e) => setSensitivity(Number(e.target.value))} className="w-full" />
                  </div>

                  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div>
                      <p className="font-semibold">Alert Sound</p>
                      <p className="text-sm text-slate-400">Bật âm thanh khi có sự kiện nguy cơ cao.</p>
                    </div>
                    <button onClick={() => setSoundOn((v) => !v)} className={`rounded-full px-4 py-2 text-sm font-semibold ${soundOn ? 'bg-emerald-500/20 text-emerald-200' : 'bg-white/5 text-slate-300'}`}>
                      {soundOn ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-slate-300">Camera Zone Name</label>
                    <input value={cameraArea} onChange={(e) => setCameraArea(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400/40" />
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <p className="text-lg font-semibold">Deployment Notes</p>
                <div className="mt-4 space-y-3 text-sm leading-7 text-slate-300">
                  <p>• Webcam hoạt động tốt nhất trên Chrome.</p>
                  <p>• Tính năng camera cần chạy ở <span className="font-semibold text-white">localhost</span> hoặc <span className="font-semibold text-white">HTTPS</span>.</p>
                  <p>• Đây là bản MVP frontend, có thể nâng cấp thêm backend, database và AI detection thật sau này.</p>
                  <p>• Module camera hiện dùng <span className="font-semibold text-white">getUserMedia()</span> để lấy webcam thật từ trình duyệt.</p>
                </div>
              </Card>
            </div>
          )}
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-2xl border border-cyan-400/20 bg-slate-950/90 px-5 py-3 text-sm shadow-2xl backdrop-blur-xl">
          {toast}
        </div>
      )}

      <div className="fixed bottom-6 right-6 z-50 w-[360px] max-w-[calc(100vw-24px)]">
        <Card className="overflow-hidden">
          <button onClick={() => setChatOpen((v) => !v)} className="flex w-full items-center justify-between bg-cyan-500/10 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-cyan-500/20 p-2 text-cyan-300">🤖</div>
              <div className="text-left">
                <p className="font-semibold">Safety Assistant</p>
                <p className="text-xs text-slate-400">Hỗ trợ xử lý tình huống</p>
              </div>
            </div>
            <span className="text-cyan-300">💬</span>
          </button>

          {chatOpen && (
            <div className="p-4">
              <div className="max-h-72 space-y-3 overflow-auto pr-1">
                {chatMessages.map((m, i) => (
                  <div key={i} className={`rounded-2xl px-4 py-3 text-sm ${m.role === 'bot' ? 'bg-white/5 text-slate-200' : 'ml-8 bg-cyan-500/15 text-cyan-100'}`}>
                    {m.text}
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {['Có cảnh báo khẩn cấp thì làm gì?', 'Cần lưu bằng chứng nào?', 'Tạo báo cáo ngắn'].map((q) => (
                  <button key={q} onClick={() => sendChatQuickReply(q)} className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200 transition hover:bg-white/10">
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
