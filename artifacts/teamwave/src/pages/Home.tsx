import { Link } from "wouter";
import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MessageSquare, Users, Video, PenTool, Bell, Share2,
  Hash, Mic, MicOff, VideoOff, CheckCircle2, ArrowRight,
  Star, Zap, Shield, Globe, ChevronRight, Menu, X,
  FileText, AtSign, Paperclip, Smile, Send,
  Circle, MoreHorizontal, Search, Settings,
  Layout, Monitor
} from "lucide-react";

// ─── Animated Counter ───────────────────────────────────────────────────────
function AnimatedCounter({ target, suffix = "", duration = 2000 }: { target: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const start = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress >= 1) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target, duration]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

// ─── Section Fade In ────────────────────────────────────────────────────────
function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Dashboard Preview ───────────────────────────────────────────────────────
function DashboardPreview() {
  const [activeChannel, setActiveChannel] = useState("general");
  const [activePage, setActivePage] = useState("chat");
  const messages = [
    { id: 1, user: "Alex K.", avatar: "AK", color: "bg-blue-500", text: "Hey team! The new design system is ready for review 🎨", time: "10:42 AM", reactions: ["👍 3", "🎉 2"] },
    { id: 2, user: "Maria S.", avatar: "MS", color: "bg-purple-500", text: "Looks amazing! I'll schedule a meeting to go through it", time: "10:44 AM", reactions: [] },
    { id: 3, user: "James L.", avatar: "JL", color: "bg-green-500", text: "Can we also discuss the Q3 roadmap in the meeting?", time: "10:46 AM", reactions: ["✅ 1"] },
    { id: 4, user: "Priya R.", avatar: "PR", color: "bg-amber-500", text: "Sure! I've shared the whiteboard link in #planning", time: "10:48 AM", reactions: [] },
  ];

  const channels = ["general", "design", "planning", "engineering", "random"];
  const teams = [
    { name: "Product", color: "bg-blue-600" },
    { name: "Design", color: "bg-purple-600" },
    { name: "Eng", color: "bg-green-600" },
  ];

  return (
    <div className="w-full bg-[#0d0d14] rounded-xl overflow-hidden border border-white/10 shadow-2xl text-xs select-none" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Window chrome */}
      <div className="h-7 bg-[#161622] flex items-center px-3 gap-1.5 border-b border-white/5">
        <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
        <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
        <span className="ml-2 text-white/30 text-[10px]">TeamWave — Product Team Workspace</span>
      </div>

      <div className="flex h-[360px]">
        {/* Far-left icon rail */}
        <div className="w-12 bg-[#0a0a12] flex flex-col items-center pt-3 gap-3 border-r border-white/5">
          {teams.map((t) => (
            <div key={t.name} title={t.name} className={`w-8 h-8 ${t.color} rounded-xl flex items-center justify-center text-white font-bold text-[10px] cursor-pointer hover:rounded-lg transition-all`}>
              {t.name[0]}
            </div>
          ))}
          <div className="w-8 h-8 border border-dashed border-white/20 rounded-xl flex items-center justify-center text-white/40 cursor-pointer hover:border-white/40 transition-all">+</div>
        </div>

        {/* Sidebar */}
        <div className="w-40 bg-[#11111d] border-r border-white/5 flex flex-col">
          <div className="px-3 py-2 border-b border-white/5">
            <div className="font-semibold text-white/90 text-[11px]">Product Team</div>
            <div className="text-white/40 text-[10px] flex items-center gap-1"><Circle className="w-1.5 h-1.5 fill-green-400 text-green-400" /> 12 members online</div>
          </div>
          <div className="px-2 py-2 flex-1 overflow-hidden">
            {/* Search */}
            <div className="flex items-center gap-1.5 bg-white/5 rounded-md px-2 py-1 mb-2">
              <Search className="w-2.5 h-2.5 text-white/30" />
              <span className="text-white/30 text-[10px]">Search…</span>
            </div>
            {/* Nav items */}
            {[
              { icon: Layout, label: "Dashboard", id: "dashboard" },
              { icon: Video, label: "Meetings", id: "meetings" },
              { icon: PenTool, label: "Whiteboard", id: "whiteboard" },
              { icon: Bell, label: "Notifications", id: "notifs", badge: 3 },
            ].map(item => (
              <div
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`flex items-center justify-between gap-1.5 px-2 py-1 rounded-md mb-0.5 cursor-pointer transition-colors ${activePage === item.id ? "bg-primary/20 text-primary" : "text-white/50 hover:text-white/80 hover:bg-white/5"}`}
              >
                <div className="flex items-center gap-1.5">
                  <item.icon className="w-3 h-3" />
                  <span className="text-[10px]">{item.label}</span>
                </div>
                {item.badge && <span className="bg-red-500 text-white text-[9px] px-1 rounded-full">{item.badge}</span>}
              </div>
            ))}
            <div className="text-[9px] text-white/30 uppercase tracking-wider px-2 mt-3 mb-1">Channels</div>
            {channels.map(ch => (
              <div
                key={ch}
                onClick={() => { setActiveChannel(ch); setActivePage("chat"); }}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md cursor-pointer transition-colors ${activeChannel === ch && activePage === "chat" ? "bg-primary/20 text-primary" : "text-white/50 hover:text-white/80"}`}
              >
                <Hash className="w-2.5 h-2.5" />
                <span className="text-[10px]">{ch}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Main content area */}
        <div className="flex-1 flex flex-col bg-[#0d0d14] min-w-0">
          {activePage === "chat" && (
            <>
              <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Hash className="w-3.5 h-3.5 text-white/50" />
                  <span className="font-semibold text-white/90 text-[11px]">{activeChannel}</span>
                  <span className="text-white/30 text-[10px] hidden sm:block">— Team communication hub</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 text-white/40">
                    <div className="flex -space-x-1">
                      {["AK","MS","JL"].map(a => <div key={a} className="w-4 h-4 rounded-full bg-white/20 border border-[#0d0d14] flex items-center justify-center text-[7px] text-white">{a[0]}</div>)}
                    </div>
                    <span className="text-[10px]">12</span>
                  </div>
                  <Video className="w-3 h-3 text-white/40 cursor-pointer hover:text-white/70" />
                  <Settings className="w-3 h-3 text-white/40 cursor-pointer hover:text-white/70" />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                {messages.map(msg => (
                  <div key={msg.id} className="flex gap-2 group">
                    <div className={`w-6 h-6 rounded-full ${msg.color} flex-shrink-0 flex items-center justify-center text-white font-bold text-[8px]`}>{msg.avatar}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="text-white/90 font-semibold text-[10px]">{msg.user}</span>
                        <span className="text-white/30 text-[9px]">{msg.time}</span>
                      </div>
                      <div className="text-white/70 text-[10px] mt-0.5 leading-relaxed">{msg.text}</div>
                      {msg.reactions.length > 0 && (
                        <div className="flex gap-1 mt-1">
                          {msg.reactions.map(r => (
                            <span key={r} className="bg-white/10 rounded-full px-1.5 py-0.5 text-[9px] text-white/70 cursor-pointer hover:bg-primary/20">{r}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                <div className="flex items-center gap-1.5 text-white/30 text-[10px]">
                  <div className="flex gap-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                  Maria is typing…
                </div>
              </div>
              <div className="px-3 py-2 border-t border-white/5">
                <div className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2">
                  <Paperclip className="w-3 h-3 text-white/30" />
                  <span className="flex-1 text-white/30 text-[10px]">Message #{activeChannel}</span>
                  <div className="flex gap-2">
                    <Smile className="w-3 h-3 text-white/30" />
                    <AtSign className="w-3 h-3 text-white/30" />
                    <Send className="w-3 h-3 text-primary cursor-pointer" />
                  </div>
                </div>
              </div>
            </>
          )}

          {activePage === "meetings" && (
            <div className="flex-1 flex flex-col">
              <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between">
                <span className="font-semibold text-white/90 text-[11px]">Meetings</span>
                <button className="bg-primary text-white text-[9px] px-2 py-1 rounded-md">+ New Meeting</button>
              </div>
              <div className="flex-1 p-4 space-y-3">
                <div className="bg-primary/10 border border-primary/30 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-white/90 text-[11px] font-semibold">Design Review</div>
                      <div className="text-white/40 text-[9px] mt-0.5">Today, 11:00 AM · 45 min</div>
                    </div>
                    <button className="bg-green-500 text-white text-[9px] px-2 py-1 rounded-md">Join</button>
                  </div>
                  <div className="flex mt-2 -space-x-1">
                    {["AK","MS","JL","PR"].map(a => <div key={a} className="w-5 h-5 rounded-full bg-white/20 border border-[#0d0d14] flex items-center justify-center text-[7px] text-white">{a[0]}</div>)}
                    <div className="w-5 h-5 rounded-full bg-white/10 border border-[#0d0d14] flex items-center justify-center text-[7px] text-white/50">+8</div>
                  </div>
                </div>
                {[
                  { name: "Q3 Roadmap Planning", time: "Today, 2:00 PM · 1 hr" },
                  { name: "Engineering Standup", time: "Tomorrow, 9:30 AM · 15 min" },
                ].map(m => (
                  <div key={m.name} className="bg-white/5 rounded-lg p-3 flex items-center justify-between">
                    <div>
                      <div className="text-white/80 text-[10px] font-medium">{m.name}</div>
                      <div className="text-white/40 text-[9px] mt-0.5">{m.time}</div>
                    </div>
                    <button className="border border-white/20 text-white/60 text-[9px] px-2 py-1 rounded-md">RSVP</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activePage === "whiteboard" && (
            <div className="flex-1 flex flex-col">
              <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between">
                <span className="font-semibold text-white/90 text-[11px]">Whiteboard — Q3 Roadmap</span>
                <div className="flex gap-2">
                  {["✏️","⬜","⭕","↗️"].map(t => <button key={t} className="text-[11px] w-6 h-6 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center">{t}</button>)}
                </div>
              </div>
              <div className="flex-1 bg-[#1a1a2e] relative overflow-hidden">
                {/* Grid */}
                <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
                  <defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="white" strokeWidth="0.5"/></pattern></defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                </svg>
                {/* Drawn shapes */}
                <div className="absolute top-8 left-8 bg-blue-500/20 border-2 border-blue-500/60 rounded px-3 py-2">
                  <div className="text-[9px] text-blue-300 font-semibold">Phase 1</div>
                  <div className="text-[8px] text-blue-200/70">Design System</div>
                </div>
                <div className="absolute top-8 left-36 bg-purple-500/20 border-2 border-purple-500/60 rounded px-3 py-2">
                  <div className="text-[9px] text-purple-300 font-semibold">Phase 2</div>
                  <div className="text-[8px] text-purple-200/70">Development</div>
                </div>
                <div className="absolute top-8 right-16 bg-green-500/20 border-2 border-green-500/60 rounded px-3 py-2">
                  <div className="text-[9px] text-green-300 font-semibold">Phase 3</div>
                  <div className="text-[8px] text-green-200/70">Launch 🚀</div>
                </div>
                <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <path d="M 140 28 Q 200 28 220 28" stroke="#6366f1" strokeWidth="1.5" fill="none" markerEnd="url(#arr)" />
                </svg>
                <div className="absolute bottom-8 left-8 bg-amber-500/20 border border-amber-500/40 rounded-full px-3 py-1.5">
                  <div className="text-[8px] text-amber-300">User Research ✓</div>
                </div>
                <div className="absolute bottom-8 left-36 text-[9px] text-white/40 italic">"Ship fast, iterate often"</div>
                <div className="absolute bottom-4 right-4 text-[9px] text-white/30 flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" /> 3 collaborating
                </div>
              </div>
            </div>
          )}

          {activePage === "notifs" && (
            <div className="flex-1 flex flex-col">
              <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between">
                <span className="font-semibold text-white/90 text-[11px]">Notifications</span>
                <button className="text-primary text-[10px]">Mark all read</button>
              </div>
              <div className="flex-1 p-3 space-y-2">
                {[
                  { icon: "💬", text: "Maria mentioned you in #design", time: "2m ago", unread: true },
                  { icon: "📅", text: "Design Review starts in 15 minutes", time: "10m ago", unread: true },
                  { icon: "✅", text: "James completed the task: Update icons", time: "1h ago", unread: true },
                  { icon: "👥", text: "Priya added you to Engineering team", time: "3h ago", unread: false },
                  { icon: "🎉", text: "Project milestone reached: 100 tasks done!", time: "Yesterday", unread: false },
                ].map((n, i) => (
                  <div key={i} className={`flex items-start gap-2 p-2 rounded-lg ${n.unread ? "bg-primary/10 border border-primary/20" : "bg-white/3"}`}>
                    <span className="text-sm">{n.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-white/80 text-[10px] leading-relaxed">{n.text}</div>
                      <div className="text-white/30 text-[9px] mt-0.5">{n.time}</div>
                    </div>
                    {n.unread && <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0 mt-1" />}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activePage === "dashboard" && (
            <div className="flex-1 flex flex-col">
              <div className="px-4 py-2 border-b border-white/5">
                <span className="font-semibold text-white/90 text-[11px]">Overview</span>
              </div>
              <div className="flex-1 p-3">
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {[
                    { label: "Teams", value: "3", icon: "👥", color: "text-blue-400" },
                    { label: "Messages", value: "1,284", icon: "💬", color: "text-green-400" },
                    { label: "Meetings", value: "24", icon: "🎥", color: "text-purple-400" },
                    { label: "Unread", value: "3", icon: "🔔", color: "text-amber-400" },
                  ].map(s => (
                    <div key={s.label} className="bg-white/5 rounded-lg p-2.5">
                      <div className="text-sm mb-1">{s.icon}</div>
                      <div className={`text-[13px] font-bold ${s.color}`}>{s.value}</div>
                      <div className="text-[9px] text-white/40">{s.label}</div>
                    </div>
                  ))}
                </div>
                <div className="text-[9px] text-white/40 uppercase tracking-wider mb-2">Recent Activity</div>
                {[
                  { text: "Maria started a meeting: Design Review", time: "just now" },
                  { text: "New message in #general from Alex", time: "3m ago" },
                  { text: "James shared a whiteboard in #planning", time: "15m ago" },
                ].map((a, i) => (
                  <div key={i} className="flex items-center gap-2 py-1.5 border-b border-white/5">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary/60 flex-shrink-0" />
                    <span className="text-[10px] text-white/60 flex-1 min-w-0 truncate">{a.text}</span>
                    <span className="text-[9px] text-white/30 flex-shrink-0">{a.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Features ────────────────────────────────────────────────────────────────
const features = [
  { icon: MessageSquare, title: "Real-time Messaging", desc: "Instant delivery with read receipts, emoji reactions, threads, and file sharing — all in one place.", color: "from-blue-500/20 to-blue-600/5", border: "border-blue-500/20", iconColor: "text-blue-400" },
  { icon: Hash, title: "Team Channels", desc: "Organize conversations by topic, project, or department. Keep the right people in the right conversations.", color: "from-purple-500/20 to-purple-600/5", border: "border-purple-500/20", iconColor: "text-purple-400" },
  { icon: Video, title: "Video Meetings", desc: "HD video calls with screen sharing, virtual backgrounds, and recording. No downloads needed.", color: "from-green-500/20 to-green-600/5", border: "border-green-500/20", iconColor: "text-green-400" },
  { icon: PenTool, title: "Whiteboard", desc: "Real-time collaborative canvas for brainstorming, diagrams, wireframes, and visual planning.", color: "from-amber-500/20 to-amber-600/5", border: "border-amber-500/20", iconColor: "text-amber-400" },
  { icon: Share2, title: "File Sharing", desc: "Drag, drop, and share files directly in channels. Preview documents without leaving TeamWave.", color: "from-rose-500/20 to-rose-600/5", border: "border-rose-500/20", iconColor: "text-rose-400" },
  { icon: Bell, title: "Smart Notifications", desc: "Only get notified when it matters. Smart filters, do-not-disturb, and priority mentions.", color: "from-cyan-500/20 to-cyan-600/5", border: "border-cyan-500/20", iconColor: "text-cyan-400" },
];

// ─── Testimonials ────────────────────────────────────────────────────────────
const testimonials = [
  { name: "Sarah Chen", role: "Engineering Lead at Verve", avatar: "SC", color: "bg-blue-600", text: "TeamWave replaced five different tools for us. Our team communication improved overnight and we saved 40% on SaaS costs.", stars: 5 },
  { name: "Marcus Williams", role: "CPO at LaunchPad", avatar: "MW", color: "bg-purple-600", text: "The whiteboard feature alone is worth it. We run our entire product discovery process on TeamWave now — brainstorming, specs, reviews.", stars: 5 },
  { name: "Anika Patel", role: "Head of Design at NovaCo", avatar: "AP", color: "bg-amber-600", text: "Real-time collaboration without the chaos. The channel structure is intuitive and the video quality is genuinely better than Zoom.", stars: 5 },
  { name: "Liam O'Brien", role: "Founder at Stackly", avatar: "LO", color: "bg-green-600", text: "We onboarded the whole team in under an hour. The UI is clean, fast, and doesn't get in the way. Exactly what we needed.", stars: 5 },
  { name: "Elena Vasquez", role: "Project Manager at Flux", avatar: "EV", color: "bg-rose-600", text: "Notifications that actually make sense. I'm never overwhelmed, never missing important messages. The smart filtering is genius.", stars: 5 },
  { name: "David Kim", role: "CTO at Orbital", avatar: "DK", color: "bg-cyan-600", text: "Security and performance together is rare. TeamWave checks both boxes. The API is solid and the self-hosting option is a plus.", stars: 5 },
];

// ─── Workflow Steps ───────────────────────────────────────────────────────────
const workflowSteps = [
  { step: "01", icon: Users, title: "Create Your Team", desc: "Set up your workspace in seconds. Invite teammates via link or email and organize into groups.", color: "text-blue-400", bg: "bg-blue-500/10" },
  { step: "02", icon: Hash, title: "Open a Channel", desc: "Structure conversations by project or topic. Keep discussions focused and easy to search.", color: "text-purple-400", bg: "bg-purple-500/10" },
  { step: "03", icon: Video, title: "Jump into a Meeting", desc: "Instantly spin up a video call from any channel. No scheduling required, just start talking.", color: "text-green-400", bg: "bg-green-500/10" },
  { step: "04", icon: PenTool, title: "Collaborate on Whiteboard", desc: "Sketch ideas, map flows, or wireframe together in real time — everyone on the same canvas.", color: "text-amber-400", bg: "bg-amber-500/10" },
  { step: "05", icon: CheckCircle2, title: "Ship It", desc: "From idea to delivery in one place. No context switching, no app juggling, just momentum.", color: "text-emerald-400", bg: "bg-emerald-500/10" },
];

// ─── Pricing ─────────────────────────────────────────────────────────────────
const plans = [
  {
    name: "Starter", price: "Free", period: "", desc: "Perfect for small teams just getting started.", highlight: false,
    features: ["Up to 10 members", "5 channels per team", "Video calls up to 45 min", "Whiteboard (basic)", "1 GB file storage", "Community support"],
    cta: "Get started free",
  },
  {
    name: "Pro", price: "$12", period: "/user/mo", desc: "For growing teams that need more power.", highlight: true,
    features: ["Unlimited members", "Unlimited channels", "Unlimited video calls", "Whiteboard + recording", "100 GB storage", "Priority support", "Custom integrations", "Analytics dashboard"],
    cta: "Start 14-day free trial",
  },
  {
    name: "Enterprise", price: "Custom", period: "", desc: "For large organizations with advanced needs.", highlight: false,
    features: ["Everything in Pro", "SSO & SAML", "Self-hosting option", "Dedicated SLA", "Audit logs & compliance", "Custom onboarding", "24/7 support", "99.99% uptime SLA"],
    cta: "Talk to sales",
  },
];

// ─── Main Home Component ─────────────────────────────────────────────────────
export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Auto-rotate testimonials
  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial(p => (p + 1) % testimonials.length), 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col overflow-x-hidden">

      {/* ── NAV ─────────────────────────────────────────────────────────── */}
      <header className="px-6 md:px-10 py-4 flex items-center justify-between border-b border-border/40 bg-background/80 backdrop-blur fixed top-0 w-full z-50">
        <div className="font-bold text-xl tracking-tight text-primary">TeamWave</div>
        <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          {["Features", "Workflow", "Testimonials", "Pricing"].map(item => (
            <a key={item} href={`#${item.toLowerCase()}`} className="hover:text-foreground transition-colors">{item}</a>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-3">
          <Link href="/login"><Button variant="ghost" size="sm">Log in</Button></Link>
          <Link href="/register"><Button size="sm">Get Started →</Button></Link>
        </div>
        <button className="md:hidden text-muted-foreground" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="fixed top-[61px] inset-x-0 z-40 bg-background border-b border-border p-6 flex flex-col gap-4 md:hidden animate-in fade-in slide-in-from-top-2 duration-200">
          {["Features", "Workflow", "Testimonials", "Pricing"].map(item => (
            <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMobileMenuOpen(false)} className="text-muted-foreground hover:text-foreground text-sm">{item}</a>
          ))}
          <div className="flex flex-col gap-2 pt-2 border-t border-border">
            <Link href="/login"><Button variant="outline" className="w-full">Log in</Button></Link>
            <Link href="/register"><Button className="w-full">Get Started</Button></Link>
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col pt-[61px]">

        {/* ── HERO ────────────────────────────────────────────────────────── */}
        <section className="relative flex flex-col items-center text-center px-4 pt-20 pb-16 overflow-hidden">
          {/* Ambient glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute top-20 left-1/4 w-[300px] h-[300px] bg-purple-500/5 rounded-full blur-[80px] pointer-events-none" />

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <Badge variant="secondary" className="mb-6 gap-1.5 px-3 py-1">
              <Zap className="w-3 h-3 text-primary" /> Real-time collaboration for modern teams
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-6 max-w-4xl leading-[1.1]"
          >
            Chat. Meet. Create.<br />
            <span className="text-primary">Together.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl"
          >
            The all-in-one collaboration platform for serious teams. Stop juggling apps and start doing your best work in one unified space.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-3 items-center mb-6"
          >
            <Link href="/register"><Button size="lg" className="h-12 px-8 text-base">Start for free</Button></Link>
            <Link href="/login"><Button size="lg" variant="outline" className="h-12 px-8 text-base">See how it works →</Button></Link>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.4 }}
            className="text-xs text-muted-foreground/60 mb-14 flex items-center gap-2"
          >
            <Shield className="w-3 h-3" /> No credit card required · Free forever plan · SOC 2 compliant
          </motion.p>

          {/* Dashboard preview */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-5xl mx-auto relative"
          >
            <div className="absolute -inset-1 bg-gradient-to-tr from-primary/30 via-purple-500/20 to-transparent rounded-2xl blur-xl pointer-events-none" />
            <div className="relative rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
              <DashboardPreview />
            </div>
          </motion.div>
        </section>

        {/* ── STATS ───────────────────────────────────────────────────────── */}
        <section className="py-16 border-y border-border/40 bg-card/30">
          <div className="max-w-5xl mx-auto px-6">
            <FadeIn className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {[
                { label: "Teams Created", value: 48000, suffix: "+" },
                { label: "Messages Sent", value: 12, suffix: "M+" },
                { label: "Meetings Hosted", value: 980000, suffix: "+" },
                { label: "Active Users", value: 320000, suffix: "+" },
              ].map(s => (
                <div key={s.label} className="flex flex-col items-center gap-1">
                  <div className="text-3xl md:text-4xl font-extrabold text-foreground">
                    <AnimatedCounter target={s.value} suffix={s.suffix} />
                  </div>
                  <div className="text-sm text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </FadeIn>
          </div>
        </section>

        {/* ── FEATURES ────────────────────────────────────────────────────── */}
        <section id="features" className="py-24 px-6">
          <div className="max-w-6xl mx-auto">
            <FadeIn className="text-center mb-16">
              <Badge variant="secondary" className="mb-4">Everything you need</Badge>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4">One platform, every tool</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Replace the stack of apps your team juggles. TeamWave brings messaging, video, whiteboards, and files together in one fast, focused workspace.</p>
            </FadeIn>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {features.map((f, i) => (
                <FadeIn key={f.title} delay={i * 0.07}>
                  <div className={`group relative rounded-2xl border ${f.border} bg-gradient-to-br ${f.color} p-6 h-full hover:border-opacity-50 transition-all duration-300 hover:-translate-y-1`}>
                    <div className={`w-10 h-10 rounded-xl bg-card/80 flex items-center justify-center mb-4 ${f.iconColor} group-hover:scale-110 transition-transform`}>
                      <f.icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-base mb-2">{f.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── WORKFLOW TIMELINE ────────────────────────────────────────────── */}
        <section id="workflow" className="py-24 px-6 bg-card/20 border-y border-border/40">
          <div className="max-w-5xl mx-auto">
            <FadeIn className="text-center mb-16">
              <Badge variant="secondary" className="mb-4">How it works</Badge>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4">From idea to shipped</h2>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto">Everything happens in TeamWave — from the first spark to the final delivery.</p>
            </FadeIn>
            <div className="relative">
              {/* Connector line (desktop) */}
              <div className="hidden md:block absolute top-[2.25rem] left-[10%] right-[10%] h-px bg-gradient-to-r from-transparent via-border to-transparent" />
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-4">
                {workflowSteps.map((step, i) => (
                  <FadeIn key={step.step} delay={i * 0.1}>
                    <div className="flex flex-col items-center text-center relative">
                      <div className={`w-14 h-14 rounded-2xl ${step.bg} flex items-center justify-center mb-4 relative z-10`}>
                        <step.icon className={`w-6 h-6 ${step.color}`} />
                      </div>
                      <div className="text-[10px] text-muted-foreground/50 font-mono font-bold tracking-wider mb-1">{step.step}</div>
                      <h3 className="font-semibold text-sm mb-2">{step.title}</h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">{step.desc}</p>
                      {i < workflowSteps.length - 1 && (
                        <ChevronRight className="hidden md:block absolute -right-3 top-4 w-5 h-5 text-border z-20" />
                      )}
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── TESTIMONIALS ────────────────────────────────────────────────── */}
        <section id="testimonials" className="py-24 px-6">
          <div className="max-w-6xl mx-auto">
            <FadeIn className="text-center mb-16">
              <Badge variant="secondary" className="mb-4">Loved by teams</Badge>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4">Teams that chose one tool</h2>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto">Join thousands of teams who replaced their app stack with TeamWave.</p>
            </FadeIn>

            {/* Featured testimonial */}
            <div className="mb-8">
              <motion.div
                key={activeTestimonial}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="relative rounded-2xl border border-border/50 bg-card/50 p-8 md:p-12 max-w-3xl mx-auto text-center"
              >
                  <div className="flex justify-center mb-4">
                    {[...Array(testimonials[activeTestimonial].stars)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-lg md:text-xl text-foreground/90 italic mb-6 leading-relaxed">
                    "{testimonials[activeTestimonial].text}"
                  </p>
                  <div className="flex items-center justify-center gap-3">
                    <div className={`w-10 h-10 rounded-full ${testimonials[activeTestimonial].color} flex items-center justify-center text-white font-bold text-sm`}>
                      {testimonials[activeTestimonial].avatar}
                    </div>
                    <div className="text-left">
                      <div className="font-semibold text-sm">{testimonials[activeTestimonial].name}</div>
                      <div className="text-xs text-muted-foreground">{testimonials[activeTestimonial].role}</div>
                    </div>
                  </div>
                </motion.div>
              {/* Dots */}
              <div className="flex justify-center gap-2 mt-5">
                {testimonials.map((_, i) => (
                  <button key={i} onClick={() => setActiveTestimonial(i)} className={`w-2 h-2 rounded-full transition-all ${i === activeTestimonial ? "bg-primary w-5" : "bg-border hover:bg-muted-foreground"}`} />
                ))}
              </div>
            </div>

            {/* Grid of remaining */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {testimonials.map((t, i) => (
                <FadeIn key={t.name} delay={i * 0.06}>
                  <button
                    onClick={() => setActiveTestimonial(i)}
                    className={`w-full text-left rounded-xl border p-5 transition-all duration-200 ${i === activeTestimonial ? "border-primary/50 bg-primary/5" : "border-border/40 bg-card/30 hover:border-border hover:bg-card/50"}`}
                  >
                    <div className="flex gap-1 mb-3">
                      {[...Array(t.stars)].map((_, j) => <Star key={j} className="w-3 h-3 fill-amber-400 text-amber-400" />)}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-4">"{t.text}"</p>
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-full ${t.color} flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0`}>{t.avatar}</div>
                      <div>
                        <div className="text-xs font-semibold">{t.name}</div>
                        <div className="text-[10px] text-muted-foreground">{t.role}</div>
                      </div>
                    </div>
                  </button>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── PRICING ─────────────────────────────────────────────────────── */}
        <section id="pricing" className="py-24 px-6 bg-card/20 border-t border-border/40">
          <div className="max-w-5xl mx-auto">
            <FadeIn className="text-center mb-16">
              <Badge variant="secondary" className="mb-4">Simple pricing</Badge>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4">One price, no surprises</h2>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto">Start free and scale as your team grows. Cancel anytime.</p>
            </FadeIn>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              {plans.map((plan, i) => (
                <FadeIn key={plan.name} delay={i * 0.1}>
                  <div className={`relative rounded-2xl border p-7 flex flex-col h-full transition-all ${plan.highlight ? "border-primary bg-primary/5 shadow-xl shadow-primary/10 md:scale-105" : "border-border/50 bg-card/40"}`}>
                    {plan.highlight && (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                        <Badge className="bg-primary text-primary-foreground px-3 py-0.5 text-xs">Most Popular</Badge>
                      </div>
                    )}
                    <div className="mb-6">
                      <h3 className="font-bold text-lg mb-1">{plan.name}</h3>
                      <div className="flex items-baseline gap-1 mb-2">
                        <span className="text-3xl md:text-4xl font-extrabold">{plan.price}</span>
                        {plan.period && <span className="text-muted-foreground text-sm">{plan.period}</span>}
                      </div>
                      <p className="text-sm text-muted-foreground">{plan.desc}</p>
                    </div>
                    <ul className="space-y-2.5 mb-8 flex-1">
                      {plan.features.map(f => (
                        <li key={f} className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className={`w-4 h-4 flex-shrink-0 mt-0.5 ${plan.highlight ? "text-primary" : "text-muted-foreground"}`} />
                          <span className={plan.highlight ? "text-foreground" : "text-muted-foreground"}>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Link href="/register">
                      <Button className="w-full" variant={plan.highlight ? "default" : "outline"}>
                        {plan.cta}
                      </Button>
                    </Link>
                  </div>
                </FadeIn>
              ))}
            </div>
            <FadeIn className="mt-10 text-center text-sm text-muted-foreground">
              All plans include SSL encryption, 99.9% uptime SLA, and GDPR compliance. Questions? <a href="mailto:hello@teamwave.app" className="text-primary hover:underline">Contact us</a>
            </FadeIn>
          </div>
        </section>

        {/* ── FINAL CTA ───────────────────────────────────────────────────── */}
        <section className="py-24 px-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-purple-900/10 pointer-events-none" />
          <FadeIn className="relative max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4">
              Your team is waiting.<br />
              <span className="text-primary">Get started today.</span>
            </h2>
            <p className="text-muted-foreground text-lg mb-10 max-w-xl mx-auto">Join thousands of teams already collaborating smarter. Free forever — no credit card required.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/register"><Button size="lg" className="h-13 px-10 text-base">Create free workspace</Button></Link>
              <Link href="/login"><Button size="lg" variant="outline" className="h-13 px-10 text-base">Sign in →</Button></Link>
            </div>
          </FadeIn>
        </section>
      </main>

      {/* ── FOOTER ──────────────────────────────────────────────────────── */}
      <footer className="border-t border-border/40 bg-card/20 px-6 py-14">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-12">
            <div className="col-span-2">
              <div className="font-bold text-xl text-primary mb-3">TeamWave</div>
              <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">The all-in-one collaboration platform for serious teams. Chat, meet, and create together.</p>
              <div className="flex gap-3 mt-5">
                {["𝕏", "in", "⬡", "▶"].map(s => (
                  <div key={s} className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition-colors text-sm">{s}</div>
                ))}
              </div>
            </div>
            {[
              { title: "Product", links: ["Features", "Pricing", "Changelog", "Roadmap", "Status"] },
              { title: "Company", links: ["About", "Blog", "Careers", "Press", "Contact"] },
              { title: "Legal", links: ["Privacy", "Terms", "Security", "Cookies", "GDPR"] },
            ].map(col => (
              <div key={col.title}>
                <div className="font-semibold text-sm mb-4">{col.title}</div>
                <ul className="space-y-2.5">
                  {col.links.map(l => <li key={l}><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{l}</a></li>)}
                </ul>
              </div>
            ))}
          </div>
          <div className="pt-8 border-t border-border/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground/60">
            <span>© {new Date().getFullYear()} TeamWave, Inc. All rights reserved.</span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5"><Globe className="w-3 h-3" /> English</span>
              <span>·</span>
              <span className="flex items-center gap-1.5"><Shield className="w-3 h-3" /> SOC 2 Certified</span>
              <span>·</span>
              <span>Made with ❤️ for teams everywhere</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
