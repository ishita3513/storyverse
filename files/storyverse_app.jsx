import React, { useState, useEffect, useRef } from "react";
import {
  Home, Compass, Bell, Search, User, Settings, LayoutDashboard,
  Heart, Bookmark, Share2, MessageCircle, Flame, Clock, Star, Play,
  ChevronRight, ChevronLeft, X, Menu, Plus, TrendingUp, Coins, Crown,
  Upload, BarChart3, Users, Shield, Eye, Sparkles, Check, ArrowRight,
  Zap, Gift, Trophy, Lock, Globe, DollarSign, Edit3, Award, Filter,
  Wand2, BadgeCheck, CircleDollarSign, Layers,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, PieChart, Pie, Cell,
} from "recharts";

/* ============================================================
   StoryVerse — "YouTube + Patreon + Netflix for Visual Storytelling"
   Single-file interactive prototype. Cinematic-comic aesthetic.
   ============================================================ */

const C = {
  ink: "#0A0A0F", ink2: "#121219", ink3: "#1B1B25", line: "#2A2A38",
  coral: "#FF4D6D", coralDim: "#FF4D6D22", cyan: "#22D3EE", amber: "#FBBF24",
  text: "#F4F4F7", muted: "#8A8A99", mutedDim: "#5A5A68",
};

const COVERS = [
  ["#FF4D6D", "#7A1F3D", "Action"], ["#22D3EE", "#0E4C5A", "Sci-Fi"],
  ["#FBBF24", "#7A4A0E", "Fantasy"], ["#A855F7", "#3B1A5C", "Romance"],
  ["#34D399", "#0E4D3A", "Slice of Life"], ["#F472B6", "#6B1E47", "Drama"],
  ["#60A5FA", "#1E3A6B", "Thriller"], ["#FB923C", "#7A3410", "Horror"],
];
const TITLES = ["Neon Ronin", "Bloomfall", "Voidwalker Saga", "Café of Lost Hours",
  "Iron Petal", "The Last Inkling", "Starlight Heist", "Hollow Crown",
  "Kaiju Diaries", "Midnight Bakers", "Quantum Bride", "Ashen Throne",
  "Paper Moon Club", "Solaris Drift", "The Mimic", "Velvet Daggers"];
const AUTHORS = ["Mei Tanaka", "R. Okonkwo", "Lila Voss", "K. Reyes", "Ari Solberg", "Devon Hale", "Suki Park", "N. Almeida"];
const GENRES = ["For You", "Trending", "Action", "Romance", "Fantasy", "Sci-Fi", "Horror", "Slice of Life", "Drama", "Thriller"];

function mkSeries(i) {
  const c = COVERS[i % COVERS.length];
  return {
    id: i, title: TITLES[i % TITLES.length], author: AUTHORS[i % AUTHORS.length],
    g1: c[0], g2: c[1], genre: c[2],
    rating: (4.2 + ((i * 7) % 8) / 10).toFixed(1),
    views: (0.4 + ((i * 13) % 90) / 10).toFixed(1),
    episodes: 8 + ((i * 5) % 60), likes: 12 + ((i * 9) % 88),
    premium: i % 3 === 0,
    desc: "A genre-bending story of ambition, loss, and the people who refuse to disappear. New episodes drop weekly with early access for members.",
  };
}
const SERIES = Array.from({ length: 16 }, (_, i) => mkSeries(i));

const NOTIFS = [
  { icon: Heart, t: "Lila Voss liked your comment on Bloomfall", time: "2m", color: C.coral },
  { icon: Upload, t: "Neon Ronin posted Ep. 41 — Early access for members", time: "1h", color: C.cyan },
  { icon: Trophy, t: "You unlocked a 7-day reading streak!", time: "3h", color: C.amber },
  { icon: Users, t: "K. Reyes opened a fan-club poll", time: "5h", color: C.coral },
  { icon: Coins, t: "Tip received: 250 coins from a reader", time: "1d", color: C.amber },
];

/* ---------------- Cover art (gradient + halftone) ---------------- */
function Cover({ s, className = "", showMeta = true, tall = false }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl ${className}`}
      style={{ aspectRatio: tall ? "2 / 3" : "3 / 4",
        background: `linear-gradient(150deg, ${s.g1} 0%, ${s.g2} 70%, #0A0A0F 130%)` }}>
      <div className="absolute inset-0 opacity-25 mix-blend-overlay"
        style={{ backgroundImage: "radial-gradient(circle, #000 1px, transparent 1.4px)", backgroundSize: "9px 9px" }} />
      <div className="absolute -right-10 top-0 h-full w-2/3 opacity-20"
        style={{ background: "repeating-linear-gradient(115deg, #fff 0 1px, transparent 1px 14px)" }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(0deg, rgba(0,0,0,.8), transparent 55%)" }} />
      {s.premium && (
        <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold"
          style={{ background: "#000000aa", color: C.amber, border: `1px solid ${C.amber}55` }}>
          <Crown size={11} /> EARLY
        </div>
      )}
      {showMeta && (
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <div className="mb-1 inline-block rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider"
            style={{ background: "#ffffff22", color: "#fff", backdropFilter: "blur(4px)" }}>{s.genre}</div>
          <div className="font-display text-[15px] font-extrabold leading-tight text-white drop-shadow">{s.title}</div>
          <div className="mt-0.5 flex items-center gap-2 text-[11px]" style={{ color: "#ffffffcc" }}>
            <span className="flex items-center gap-0.5"><Star size={10} fill={C.amber} color={C.amber} />{s.rating}</span>
            <span>·</span><span>{s.views}M reads</span>
          </div>
        </div>
      )}
    </div>
  );
}

function Pill({ active, children, onClick, icon: Icon }) {
  return (
    <button onClick={onClick}
      className="flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-all duration-200"
      style={{ background: active ? C.coral : C.ink3, color: active ? "#fff" : C.muted,
        border: `1px solid ${active ? C.coral : C.line}`, boxShadow: active ? `0 6px 20px ${C.coralDim}` : "none" }}>
      {Icon && <Icon size={14} />}{children}
    </button>
  );
}

function Btn({ children, onClick, variant = "primary", icon: Icon, size = "md", full }) {
  const base = "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 rounded-xl";
  const sizes = { sm: "px-3 py-1.5 text-sm", md: "px-5 py-2.5 text-sm", lg: "px-6 py-3 text-base" };
  const styles = {
    primary: { background: C.coral, color: "#fff", border: "none", boxShadow: `0 8px 24px ${C.coralDim}` },
    ghost: { background: "transparent", color: C.text, border: `1px solid ${C.line}` },
    amber: { background: C.amber, color: "#1a1206", border: "none", boxShadow: "0 8px 24px #FBBF2433" },
    dark: { background: C.ink3, color: C.text, border: `1px solid ${C.line}` },
  };
  return (
    <button onClick={onClick} className={`${base} ${sizes[size]} ${full ? "w-full" : ""}`}
      style={styles[variant]} onMouseEnter={(e) => (e.currentTarget.style.filter = "brightness(1.1)")}
      onMouseLeave={(e) => (e.currentTarget.style.filter = "brightness(1)")}>
      {Icon && <Icon size={size === "lg" ? 18 : 16} />}{children}
    </button>
  );
}

/* ---------------- Horizontal carousel row ---------------- */
function Row({ title, items, onOpen, accent = C.coral, big }) {
  const ref = useRef(null);
  const scroll = (d) => ref.current?.scrollBy({ left: d * 600, behavior: "smooth" });
  return (
    <section className="mb-9">
      <div className="mb-3 flex items-center justify-between px-1">
        <h3 className="font-display text-xl font-extrabold tracking-tight" style={{ color: C.text }}>
          <span style={{ color: accent }}>/</span> {title}
        </h3>
        <div className="flex gap-1">
          <button onClick={() => scroll(-1)} className="rounded-lg p-1.5" style={{ background: C.ink3, border: `1px solid ${C.line}` }}><ChevronLeft size={16} color={C.muted} /></button>
          <button onClick={() => scroll(1)} className="rounded-lg p-1.5" style={{ background: C.ink3, border: `1px solid ${C.line}` }}><ChevronRight size={16} color={C.muted} /></button>
        </div>
      </div>
      <div ref={ref} className="flex gap-4 overflow-x-auto pb-2" style={{ scrollbarWidth: "none" }}>
        {items.map((s) => (
          <button key={s.id + title} onClick={() => onOpen(s)}
            className="group shrink-0 text-left transition-transform duration-200 hover:-translate-y-1"
            style={{ width: big ? 230 : 168 }}>
            <Cover s={s} tall={big} />
          </button>
        ))}
      </div>
    </section>
  );
}

/* ---------------- HOME FEED ---------------- */
function HomeFeed({ onOpen }) {
  const [tab, setTab] = useState("For You");
  const hero = SERIES[0];
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-4 md:px-8">
      {/* cinematic hero */}
      <div className="relative mb-9 overflow-hidden rounded-3xl" style={{ minHeight: 360 }}>
        <div className="absolute inset-0" style={{ background: `linear-gradient(110deg, ${hero.g2}, ${hero.g1} 120%)` }} />
        <div className="absolute inset-0 opacity-20 mix-blend-overlay" style={{ backgroundImage: "radial-gradient(circle, #000 1.2px, transparent 1.6px)", backgroundSize: "12px 12px" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(10,10,15,.92) 30%, transparent)" }} />
        <div className="relative flex h-full flex-col justify-end gap-4 p-7 md:p-10" style={{ minHeight: 360, maxWidth: 620 }}>
          <div className="flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-bold" style={{ background: C.coral, color: "#fff" }}>
            <Flame size={13} /> #1 TRENDING THIS WEEK
          </div>
          <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-tight" style={{ color: "#fff" }}>{hero.title}</h1>
          <p className="text-sm leading-relaxed" style={{ color: "#d8d8e0", maxWidth: 460 }}>{hero.desc}</p>
          <div className="flex items-center gap-3 text-xs" style={{ color: "#cfcfda" }}>
            <span className="flex items-center gap-1"><Star size={13} fill={C.amber} color={C.amber} />{hero.rating}</span>
            <span>{hero.episodes} episodes</span><span>·</span><span>{hero.genre}</span>
          </div>
          <div className="mt-1 flex gap-3">
            <Btn icon={Play} size="lg" onClick={() => onOpen(hero, true)}>Start Reading</Btn>
            <Btn icon={Plus} variant="ghost" size="lg" onClick={() => onOpen(hero)}>My List</Btn>
          </div>
        </div>
      </div>

      <div className="mb-7 flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
        {GENRES.map((g) => <Pill key={g} active={tab === g} onClick={() => setTab(g)}>{g}</Pill>)}
      </div>

      <Row title="Continue Reading" items={SERIES.slice(2, 8)} onOpen={onOpen} accent={C.cyan} />
      <Row title="Trending Now" items={SERIES.slice(0, 9)} onOpen={onOpen} accent={C.coral} big />
      <Row title="New Episodes" items={SERIES.slice(6, 14)} onOpen={onOpen} accent={C.amber} />
      <Row title={`Because you read ${SERIES[3].title}`} items={SERIES.slice(8, 16)} onOpen={onOpen} accent={C.cyan} />
    </div>
  );
}

/* ---------------- EXPLORE ---------------- */
function Explore({ onOpen }) {
  const [g, setG] = useState("Action");
  const [q, setQ] = useState("");
  const filtered = SERIES.filter((s) =>
    (g === "All" || s.genre === g) && s.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 md:px-8">
      <h2 className="mb-1 font-display text-3xl font-extrabold tracking-tight" style={{ color: C.text }}>Explore the Verse</h2>
      <p className="mb-6 text-sm" style={{ color: C.muted }}>AI-powered search across {SERIES.length}k+ series, ranked by what fits your taste.</p>
      <div className="mb-5 flex items-center gap-2 rounded-2xl px-4 py-3" style={{ background: C.ink2, border: `1px solid ${C.line}` }}>
        <Search size={18} color={C.muted} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles, creators, tags…"
          className="w-full bg-transparent text-sm outline-none" style={{ color: C.text }} />
        <span className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold" style={{ background: C.coralDim, color: C.coral }}><Sparkles size={11} /> AI</span>
      </div>
      <div className="mb-7 flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
        {["All", ...COVERS.map((c) => c[2])].map((x) => <Pill key={x} active={g === x} onClick={() => setG(x)} icon={Filter}>{x}</Pill>)}
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {filtered.map((s) => (
          <button key={s.id} onClick={() => onOpen(s)} className="text-left transition-transform duration-200 hover:-translate-y-1">
            <Cover s={s} />
          </button>
        ))}
      </div>
      {filtered.length === 0 && <p className="mt-12 text-center text-sm" style={{ color: C.muted }}>No series found. Try another tag.</p>}
    </div>
  );
}

/* ---------------- COMIC DETAIL ---------------- */
function Detail({ s, onOpen, onBack }) {
  const [tab, setTab] = useState("Episodes");
  return (
    <div className="pb-24">
      <div className="relative h-72 overflow-hidden md:h-96">
        <div className="absolute inset-0" style={{ background: `linear-gradient(120deg, ${s.g1}, ${s.g2})` }} />
        <div className="absolute inset-0 opacity-20 mix-blend-overlay" style={{ backgroundImage: "radial-gradient(circle, #000 1.2px, transparent 1.6px)", backgroundSize: "12px 12px" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(0deg, #0A0A0F, transparent 65%)" }} />
        <button onClick={onBack} className="absolute left-4 top-4 rounded-full p-2" style={{ background: "#000000aa" }}><ChevronLeft color="#fff" /></button>
      </div>
      <div className="mx-auto -mt-28 max-w-5xl px-4 md:px-8">
        <div className="flex flex-col gap-6 md:flex-row">
          <div className="w-40 shrink-0 md:w-52"><Cover s={s} showMeta={false} /></div>
          <div className="flex-1 pt-2">
            <div className="mb-2 inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ background: C.coralDim, color: C.coral }}>{s.genre}</div>
            <h1 className="font-display text-4xl font-extrabold leading-none tracking-tight" style={{ color: C.text }}>{s.title}</h1>
            <div className="mt-2 flex items-center gap-2 text-sm" style={{ color: C.muted }}>
              <span className="flex items-center gap-1" style={{ color: C.text }}>by {s.author}</span>
              <BadgeCheck size={15} color={C.cyan} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm" style={{ color: C.muted }}>
              <span className="flex items-center gap-1"><Star size={15} fill={C.amber} color={C.amber} /><b style={{ color: C.text }}>{s.rating}</b></span>
              <span className="flex items-center gap-1"><Eye size={15} />{s.views}M</span>
              <span className="flex items-center gap-1"><Heart size={15} />{s.likes}k</span>
              <span className="flex items-center gap-1"><Layers size={15} />{s.episodes} eps</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed" style={{ color: "#c4c4d0", maxWidth: 560 }}>{s.desc}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Btn icon={Play} size="lg" onClick={() => onOpen(s, true)}>Read Episode 1</Btn>
              <Btn icon={Crown} variant="amber" size="lg">Subscribe · $4.99/mo</Btn>
              <Btn icon={Coins} variant="dark">Tip</Btn>
              <Btn icon={Bookmark} variant="dark">Save</Btn>
            </div>
          </div>
        </div>

        <div className="mt-8 flex gap-2 border-b pb-px" style={{ borderColor: C.line }}>
          {["Episodes", "About", "Community"].map((t) => (
            <button key={t} onClick={() => setTab(t)} className="px-4 py-2 text-sm font-semibold"
              style={{ color: tab === t ? C.text : C.muted, borderBottom: `2px solid ${tab === t ? C.coral : "transparent"}` }}>{t}</button>
          ))}
        </div>

        {tab === "Episodes" && (
          <div className="mt-5 grid gap-2.5">
            {Array.from({ length: 9 }, (_, i) => {
              const num = s.episodes - i;
              const locked = i < 2 && s.premium;
              return (
                <button key={i} onClick={() => onOpen(s, true)} className="flex items-center gap-4 rounded-xl p-3 text-left transition-colors"
                  style={{ background: C.ink2, border: `1px solid ${C.line}` }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = C.ink3)}
                  onMouseLeave={(e) => (e.currentTarget.style.background = C.ink2)}>
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg" style={{ background: `linear-gradient(135deg, ${s.g1}, ${s.g2})` }}>
                    {locked && <div className="absolute inset-0 flex items-center justify-center" style={{ background: "#000000aa" }}><Lock size={16} color={C.amber} /></div>}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: C.text }}>
                      Episode {num}: The Turning {locked && <span className="rounded px-1.5 py-0.5 text-[10px] font-bold" style={{ background: `${C.amber}22`, color: C.amber }}>EARLY ACCESS</span>}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs" style={{ color: C.muted }}><Clock size={12} /> {2 + i} days ago · {3 + (i % 5)}.{i}k likes</div>
                  </div>
                  {locked ? <Coins size={18} color={C.amber} /> : <Play size={18} color={C.coral} />}
                </button>
              );
            })}
          </div>
        )}
        {tab === "About" && (
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[["Synopsis", s.desc], ["Tags", "#" + s.genre.toLowerCase() + " #weekly #toprated #completed-arc"], ["Release", "New episode every Friday, 9am PT. Members get 48h early access."]].map(([h, b]) => (
              <div key={h} className="rounded-2xl p-4" style={{ background: C.ink2, border: `1px solid ${C.line}` }}>
                <div className="mb-1 text-xs font-bold uppercase tracking-wider" style={{ color: C.coral }}>{h}</div>
                <div className="text-sm leading-relaxed" style={{ color: "#c4c4d0" }}>{b}</div>
              </div>
            ))}
          </div>
        )}
        {tab === "Community" && (
          <div className="mt-5 grid gap-3">
            {[["Mika_reads", "That cliffhanger?? I am not okay 😭 the paneling this episode was insane", 142],
              ["inkwell_dan", "Theory: the mentor has been the antagonist all along. The foreshadowing in ep 12…", 88],
              ["sora.b", "Subscribed just for the early access. Worth every coin.", 53]].map(([u, t, l]) => (
              <div key={u} className="rounded-2xl p-4" style={{ background: C.ink2, border: `1px solid ${C.line}` }}>
                <div className="mb-1 flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full" style={{ background: `linear-gradient(135deg, ${C.coral}, ${C.cyan})` }} />
                  <span className="text-sm font-semibold" style={{ color: C.text }}>{u}</span>
                </div>
                <p className="text-sm" style={{ color: "#c4c4d0" }}>{t}</p>
                <div className="mt-2 flex items-center gap-1 text-xs" style={{ color: C.muted }}><ThumbsUpSafe /> {l}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
/* ---------------- VERTICAL SCROLL READER ---------------- */
function Reader({ s, onBack }) {
  const [progress, setProgress] = useState(0);
  const [liked, setLiked] = useState(false);
  const scRef = useRef(null);
  const onScroll = () => {
    const el = scRef.current; if (!el) return;
    setProgress(Math.min(100, (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100));
  };
  const panels = [
    { txt: "The city never slept. Neither did its debts.", h: 420 },
    { txt: "", h: 300 }, { txt: "“You said this was the last job.”", h: 360 },
    { txt: "", h: 480 }, { txt: "She drew the blade. The neon flickered.", h: 340 },
    { txt: "", h: 420 }, { txt: "To be continued…", h: 260 },
  ];
  return (
    <div className="fixed inset-0 z-50" style={{ background: C.ink }}>
      {/* progress bar */}
      <div className="absolute left-0 top-0 z-20 h-1 transition-all" style={{ width: `${progress}%`, background: C.coral }} />
      {/* top bar */}
      <div className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-4 py-3"
        style={{ background: "linear-gradient(180deg, rgba(10,10,15,.95), transparent)" }}>
        <button onClick={onBack} className="flex items-center gap-2 text-sm font-semibold" style={{ color: C.text }}><ChevronLeft size={18} /> {s.title}</button>
        <span className="text-xs" style={{ color: C.muted }}>Ep. {s.episodes} · {Math.round(progress)}%</span>
      </div>
      {/* panels */}
      <div ref={scRef} onScroll={onScroll} className="h-full overflow-y-auto pb-28 pt-14">
        <div className="mx-auto max-w-md px-2">
          {panels.map((p, i) => (
            <div key={i} className="relative mb-1.5 flex items-center justify-center overflow-hidden rounded-sm"
              style={{ height: p.h, background: `linear-gradient(${140 + i * 18}deg, ${s.g1}${i % 2 ? "cc" : ""}, ${s.g2}, #0A0A0F)` }}>
              <div className="absolute inset-0 opacity-20 mix-blend-overlay" style={{ backgroundImage: "radial-gradient(circle, #000 1.4px, transparent 1.8px)", backgroundSize: "10px 10px" }} />
              <div className="absolute -right-12 top-0 h-full w-2/3 opacity-15" style={{ background: "repeating-linear-gradient(120deg, #fff 0 1px, transparent 1px 18px)" }} />
              {p.txt && (
                <div className="relative mx-6 rounded-xl px-4 py-3 text-center font-display text-lg font-bold"
                  style={{ background: "#0A0A0Fdd", color: "#fff", border: `1px solid #ffffff22` }}>{p.txt}</div>
              )}
            </div>
          ))}
          <div className="my-8 text-center">
            <p className="mb-4 text-sm" style={{ color: C.muted }}>Enjoyed this episode? Support the creator.</p>
            <div className="flex justify-center gap-3">
              <Btn icon={Heart} variant={liked ? "primary" : "dark"} onClick={() => setLiked(!liked)}>{liked ? "Liked" : "Like"}</Btn>
              <Btn icon={Coins} variant="amber">Tip 50</Btn>
              <Btn icon={ArrowRight}>Next Episode</Btn>
            </div>
          </div>
        </div>
      </div>
      {/* floating action dock */}
      <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full px-2 py-2"
        style={{ background: "#16161fdd", border: `1px solid ${C.line}`, backdropFilter: "blur(10px)" }}>
        {[Heart, MessageCircle, Bookmark, Share2, Settings].map((I, i) => (
          <button key={i} onClick={() => i === 0 && setLiked(!liked)} className="rounded-full p-2.5 transition-colors"
            style={{ color: i === 0 && liked ? C.coral : C.muted }}><I size={19} /></button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- CREATOR DASHBOARD ---------------- */
const revData = [
  { d: "Mon", r: 320, v: 12 }, { d: "Tue", r: 410, v: 18 }, { d: "Wed", r: 380, v: 15 },
  { d: "Thu", r: 560, v: 24 }, { d: "Fri", r: 720, v: 38 }, { d: "Sat", r: 690, v: 34 }, { d: "Sun", r: 540, v: 26 },
];
const srcData = [
  { name: "Subscriptions", v: 48, c: C.coral }, { name: "Tips", v: 24, c: C.amber },
  { name: "Coins", v: 18, c: C.cyan }, { name: "Merch", v: 10, c: "#A855F7" },
];
function Stat({ icon: Icon, label, value, delta, color }) {
  return (
    <div className="rounded-2xl p-4" style={{ background: C.ink2, border: `1px solid ${C.line}` }}>
      <div className="mb-3 flex items-center justify-between">
        <div className="rounded-lg p-2" style={{ background: `${color}1a` }}><Icon size={18} color={color} /></div>
        <span className="text-xs font-bold" style={{ color: C.cyan }}>{delta}</span>
      </div>
      <div className="font-display text-2xl font-extrabold" style={{ color: C.text }}>{value}</div>
      <div className="text-xs" style={{ color: C.muted }}>{label}</div>
    </div>
  );
}
function Dashboard() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 md:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-extrabold tracking-tight" style={{ color: C.text }}>Creator Studio</h2>
          <p className="text-sm" style={{ color: C.muted }}>Welcome back, Mei. Here's how your verse is performing.</p>
        </div>
        <div className="flex gap-2"><Btn icon={Wand2} variant="dark">AI Assist</Btn><Btn icon={Upload}>New Episode</Btn></div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon={DollarSign} label="Revenue (30d)" value="$8,420" delta="+18%" color={C.coral} />
        <Stat icon={Users} label="Subscribers" value="12,840" delta="+6.2%" color={C.cyan} />
        <Stat icon={Eye} label="Reads (30d)" value="1.4M" delta="+22%" color={C.amber} />
        <Stat icon={Heart} label="Avg. rating" value="4.8" delta="+0.1" color="#A855F7" />
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl p-5 lg:col-span-2" style={{ background: C.ink2, border: `1px solid ${C.line}` }}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold" style={{ color: C.text }}>Revenue & Engagement</h3>
            <div className="flex gap-2 text-xs" style={{ color: C.muted }}><span className="flex items-center gap-1"><CircleDollarSign size={12} color={C.coral} /> Revenue</span><span className="flex items-center gap-1"><Eye size={12} color={C.cyan} /> Reads (k)</span></div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={revData}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.coral} stopOpacity={0.5} /><stop offset="100%" stopColor={C.coral} stopOpacity={0} /></linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.cyan} stopOpacity={0.4} /><stop offset="100%" stopColor={C.cyan} stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid stroke={C.line} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="d" stroke={C.muted} fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke={C.muted} fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: C.ink3, border: `1px solid ${C.line}`, borderRadius: 12, color: C.text }} />
              <Area type="monotone" dataKey="r" stroke={C.coral} strokeWidth={2.5} fill="url(#g1)" />
              <Area type="monotone" dataKey="v" stroke={C.cyan} strokeWidth={2.5} fill="url(#g2)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-2xl p-5" style={{ background: C.ink2, border: `1px solid ${C.line}` }}>
          <h3 className="mb-2 font-display text-lg font-bold" style={{ color: C.text }}>Revenue Sources</h3>
          <ResponsiveContainer width="100%" height={170}>
            <PieChart>
              <Pie data={srcData} dataKey="v" innerRadius={45} outerRadius={70} paddingAngle={3}>
                {srcData.map((e, i) => <Cell key={i} fill={e.c} stroke="none" />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 grid gap-1.5">
            {srcData.map((e) => (
              <div key={e.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2" style={{ color: C.muted }}><span className="h-2.5 w-2.5 rounded-full" style={{ background: e.c }} />{e.name}</span>
                <span style={{ color: C.text }}>{e.v}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl p-5" style={{ background: C.ink2, border: `1px solid ${C.line}` }}>
          <h3 className="mb-4 font-display text-lg font-bold" style={{ color: C.text }}>Your Series</h3>
          <div className="grid gap-3">
            {SERIES.slice(0, 4).map((s) => (
              <div key={s.id} className="flex items-center gap-3">
                <div className="h-12 w-9 shrink-0 overflow-hidden rounded-md" style={{ background: `linear-gradient(135deg, ${s.g1}, ${s.g2})` }} />
                <div className="flex-1"><div className="text-sm font-semibold" style={{ color: C.text }}>{s.title}</div><div className="text-xs" style={{ color: C.muted }}>{s.episodes} eps · {s.views}M reads</div></div>
                <span className="rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: C.coralDim, color: C.coral }}>LIVE</span>
                <button className="rounded-lg p-1.5" style={{ background: C.ink3 }}><Edit3 size={14} color={C.muted} /></button>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl p-5" style={{ background: C.ink2, border: `1px solid ${C.line}` }}>
          <h3 className="mb-4 font-display text-lg font-bold" style={{ color: C.text }}>Upload Episode</h3>
          <div className="mb-4 flex flex-col items-center justify-center rounded-xl border-2 border-dashed py-8" style={{ borderColor: C.line }}>
            <Upload size={26} color={C.coral} /><p className="mt-2 text-sm font-semibold" style={{ color: C.text }}>Drop panels here</p><p className="text-xs" style={{ color: C.muted }}>PNG, JPG, WebP up to 50MB each</p>
          </div>
          <div className="grid gap-2">
            <button className="flex items-center justify-between rounded-xl p-3 text-left text-sm" style={{ background: C.ink3, color: C.text }}><span className="flex items-center gap-2"><Wand2 size={15} color={C.cyan} /> AI: Generate title & description</span><ChevronRight size={15} color={C.muted} /></button>
            <button className="flex items-center justify-between rounded-xl p-3 text-left text-sm" style={{ background: C.ink3, color: C.text }}><span className="flex items-center gap-2"><Sparkles size={15} color={C.amber} /> AI: Suggest tags & thumbnail</span><ChevronRight size={15} color={C.muted} /></button>
            <button className="flex items-center justify-between rounded-xl p-3 text-left text-sm" style={{ background: C.ink3, color: C.text }}><span className="flex items-center gap-2"><Calendar size={15} color={C.coral} /> Schedule publish · Fri 9am</span><ChevronRight size={15} color={C.muted} /></button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- MEMBERSHIP / MONETIZATION ---------------- */
function Membership() {
  const tiers = [
    { name: "Free", price: "$0", color: C.muted, feats: ["Ad-supported reading", "Public episodes", "Follow creators", "Community access"], cta: "Current Plan", v: "dark" },
    { name: "Supporter", price: "$4.99", color: C.coral, popular: true, feats: ["Ad-free experience", "48h early access", "Member badge", "Monthly coin bonus", "Fan-club entry"], cta: "Subscribe", v: "primary" },
    { name: "Super Fan", price: "$12.99", color: C.amber, feats: ["Everything in Supporter", "All premium episodes", "Behind-the-scenes", "Merch discounts", "Direct creator DMs", "Name in credits"], cta: "Go Super Fan", v: "amber" },
  ];
  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-8 md:px-8">
      <div className="mb-2 flex justify-center"><span className="rounded-full px-3 py-1 text-xs font-bold" style={{ background: C.coralDim, color: C.coral }}>MEMBERSHIPS</span></div>
      <h2 className="text-center font-display text-4xl font-extrabold tracking-tight" style={{ color: C.text }}>Back the stories you love</h2>
      <p className="mb-10 mt-2 text-center text-sm" style={{ color: C.muted }}>Creators keep 80%. Cancel anytime. Coins never expire.</p>
      <div className="grid gap-5 md:grid-cols-3">
        {tiers.map((t) => (
          <div key={t.name} className="relative rounded-3xl p-6"
            style={{ background: C.ink2, border: `1px solid ${t.popular ? C.coral : C.line}`, boxShadow: t.popular ? `0 20px 50px ${C.coralDim}` : "none" }}>
            {t.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[11px] font-bold" style={{ background: C.coral, color: "#fff" }}>MOST POPULAR</div>}
            <div className="mb-1 font-display text-xl font-extrabold" style={{ color: t.color }}>{t.name}</div>
            <div className="mb-5 flex items-end gap-1"><span className="font-display text-4xl font-extrabold" style={{ color: C.text }}>{t.price}</span><span className="mb-1 text-sm" style={{ color: C.muted }}>/mo</span></div>
            <div className="mb-6 grid gap-2.5">
              {t.feats.map((f) => <div key={f} className="flex items-center gap-2 text-sm" style={{ color: "#c4c4d0" }}><Check size={15} color={t.color} /> {f}</div>)}
            </div>
            <Btn variant={t.v} full size="lg">{t.cta}</Btn>
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[[Coins, "Buy Coins", "Tip creators & unlock premium chapters. Bundles from $1.99.", C.amber],
          [Gift, "Send Tips", "One-tap support during any episode. 100% reaches creators on Super Fan.", C.coral],
          [TrendingUp, "Referral Rewards", "Invite friends, earn 500 coins per signup. Creators earn too.", C.cyan]].map(([I, h, b, col]) => (
          <div key={h} className="rounded-2xl p-5" style={{ background: C.ink2, border: `1px solid ${C.line}` }}>
            <I size={22} color={col} /><div className="mt-2 font-display text-base font-bold" style={{ color: C.text }}>{h}</div>
            <p className="mt-1 text-sm" style={{ color: C.muted }}>{b}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- ADMIN PANEL ---------------- */
function Admin() {
  const rows = [
    ["Bloomfall — Ep 42", "Lila Voss", "Flagged: copyright", "#FBBF24"],
    ["user @ghost_pen", "—", "Verification pending", "#22D3EE"],
    ["The Mimic — comment", "anon_447", "Reported: spam", "#FF4D6D"],
    ["Velvet Daggers", "Devon Hale", "DMCA notice", "#FF4D6D"],
  ];
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 md:px-8">
      <div className="mb-6 flex items-center gap-2"><Shield size={22} color={C.coral} /><h2 className="font-display text-3xl font-extrabold tracking-tight" style={{ color: C.text }}>Admin Console</h2></div>
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon={Users} label="Total users" value="2.1M" delta="+4.1%" color={C.cyan} />
        <Stat icon={BadgeCheck} label="Verified creators" value="8,204" delta="+212" color={C.coral} />
        <Stat icon={Shield} label="Open moderation" value="37" delta="-9" color={C.amber} />
        <Stat icon={DollarSign} label="Platform GMV" value="$1.9M" delta="+12%" color="#A855F7" />
      </div>
      <div className="rounded-2xl p-5" style={{ background: C.ink2, border: `1px solid ${C.line}` }}>
        <h3 className="mb-4 font-display text-lg font-bold" style={{ color: C.text }}>Moderation Queue</h3>
        <div className="grid gap-2">
          {rows.map((r, i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl p-3" style={{ background: C.ink3 }}>
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: r[3] }} />
              <div className="flex-1"><div className="text-sm font-semibold" style={{ color: C.text }}>{r[0]}</div><div className="text-xs" style={{ color: C.muted }}>{r[1]} · {r[2]}</div></div>
              <Btn size="sm" variant="dark">Review</Btn>
              <Btn size="sm">Resolve</Btn>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- PROFILE ---------------- */
function Profile() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
      <div className="relative mb-16 h-44 overflow-hidden rounded-b-3xl" style={{ background: `linear-gradient(120deg, ${C.coral}, ${C.cyan})` }}>
        <div className="absolute inset-0 opacity-20 mix-blend-overlay" style={{ backgroundImage: "radial-gradient(circle, #000 1.4px, transparent 1.8px)", backgroundSize: "11px 11px" }} />
        <div className="absolute -bottom-12 left-6 h-24 w-24 rounded-2xl border-4" style={{ background: `linear-gradient(135deg, ${C.amber}, ${C.coral})`, borderColor: C.ink }} />
      </div>
      <div className="px-2">
        <div className="flex items-center gap-2"><h2 className="font-display text-3xl font-extrabold" style={{ color: C.text }}>Mei Tanaka</h2><BadgeCheck size={20} color={C.cyan} /></div>
        <p className="text-sm" style={{ color: C.muted }}>@meitanaka · Creator · Joined 2023</p>
        <div className="mt-3 flex gap-6 text-sm">
          <span style={{ color: C.text }}><b>12.8k</b> <span style={{ color: C.muted }}>followers</span></span>
          <span style={{ color: C.text }}><b>4</b> <span style={{ color: C.muted }}>series</span></span>
          <span style={{ color: C.text }}><b>1.4M</b> <span style={{ color: C.muted }}>reads</span></span>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {["7-day streak", "Top 1% Creator", "First 100k", "Verified", "Genre Master"].map((b, i) => (
            <span key={b} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold" style={{ background: C.ink3, color: C.text, border: `1px solid ${C.line}` }}>
              <Award size={13} color={[C.amber, C.coral, C.cyan, C.cyan, "#A855F7"][i]} /> {b}
            </span>
          ))}
        </div>
        <h3 className="mb-3 mt-8 font-display text-lg font-bold" style={{ color: C.text }}>Published Series</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {SERIES.slice(0, 4).map((s) => <Cover key={s.id} s={s} />)}
        </div>
      </div>
    </div>
  );
}

/* ---------------- LANDING ---------------- */
function Landing({ onEnter, onAuth }) {
  return (
    <div style={{ background: C.ink }}>
      <nav className="flex items-center justify-between px-5 py-4 md:px-10">
        <Logo />
        <div className="flex items-center gap-3">
          <button onClick={() => onAuth("login")} className="text-sm font-semibold" style={{ color: C.text }}>Log in</button>
          <Btn onClick={() => onAuth("signup")}>Get Started</Btn>
        </div>
      </nav>
      <header className="relative overflow-hidden px-5 pb-24 pt-16 text-center md:px-10">
        <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 opacity-30" style={{ background: `radial-gradient(circle, ${C.coral}55, transparent 60%)` }} />
        <div className="absolute right-10 top-40 h-64 w-64 opacity-20" style={{ background: `radial-gradient(circle, ${C.cyan}, transparent 60%)` }} />
        <div className="relative mx-auto max-w-3xl">
          <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ background: C.coralDim, color: C.coral }}>✦ THE HOME FOR VISUAL STORYTELLING</span>
          <h1 className="mt-5 font-display text-6xl font-extrabold leading-[0.92] tracking-tight md:text-7xl" style={{ color: C.text }}>
            Publish. Grow.<br /><span style={{ color: C.coral }}>Get paid</span> for your stories.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed" style={{ color: C.muted }}>
            StoryVerse is the YouTube + Patreon + Netflix for comics, manga & webtoons. Reach a global audience, build a fan community, and monetize from day one.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Btn icon={Play} size="lg" onClick={onEnter}>Start Reading Free</Btn>
            <Btn icon={Upload} variant="ghost" size="lg" onClick={() => onAuth("signup")}>Become a Creator</Btn>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm" style={{ color: C.muted }}>
            <span className="flex items-center gap-1.5"><Users size={15} color={C.cyan} /> 2.1M readers</span>
            <span className="flex items-center gap-1.5"><Sparkles size={15} color={C.amber} /> 8k+ creators</span>
            <span className="flex items-center gap-1.5"><DollarSign size={15} color={C.coral} /> $1.9M paid out</span>
          </div>
        </div>
        <div className="relative mx-auto mt-14 flex max-w-4xl justify-center gap-4 overflow-hidden">
          {SERIES.slice(0, 6).map((s, i) => (
            <div key={s.id} className="w-40 shrink-0 transition-transform" style={{ transform: `translateY(${i % 2 ? 20 : 0}px) rotate(${(i - 2.5) * 2}deg)` }}><Cover s={s} /></div>
          ))}
          <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(0deg, #0A0A0F, transparent 40%)" }} />
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 pb-24 md:px-10">
        <div className="grid gap-4 md:grid-cols-3">
          {[[Globe, "Global reach", "AI translation localizes your work into 30+ languages automatically."],
            [CircleDollarSign, "Earn 80%", "Subscriptions, tips, coins, premium chapters & merch — keep the majority."],
            [Wand2, "AI co-pilot", "Auto-generate titles, tags, thumbnails & descriptions while you focus on art."],
            [Users, "Fan communities", "Forums, polls, fan clubs & badges turn readers into superfans."],
            [BarChart3, "Real analytics", "Subscriber, revenue & retention dashboards built for growth."],
            [Trophy, "Discovery engine", "Personalized recommendations put your story in front of the right readers."]].map(([I, h, b]) => (
            <div key={h} className="rounded-2xl p-6" style={{ background: C.ink2, border: `1px solid ${C.line}` }}>
              <div className="mb-3 w-fit rounded-xl p-2.5" style={{ background: C.coralDim }}><I size={20} color={C.coral} /></div>
              <div className="font-display text-lg font-bold" style={{ color: C.text }}>{h}</div>
              <p className="mt-1 text-sm leading-relaxed" style={{ color: C.muted }}>{b}</p>
            </div>
          ))}
        </div>
        <div className="mt-12 rounded-3xl p-10 text-center" style={{ background: `linear-gradient(120deg, ${C.coral}, #7A1F3D)` }}>
          <h2 className="font-display text-3xl font-extrabold" style={{ color: "#fff" }}>Your first 1,000 fans are waiting.</h2>
          <p className="mx-auto mt-2 max-w-md text-sm" style={{ color: "#ffffffcc" }}>Set up your creator profile in under 5 minutes. No upfront cost, ever.</p>
          <div className="mt-5 flex justify-center"><Btn variant="amber" size="lg" icon={ArrowRight} onClick={() => onAuth("signup")}>Create your StoryVerse</Btn></div>
        </div>
      </section>
    </div>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg font-display text-lg font-extrabold" style={{ background: C.coral, color: "#fff" }}>S</div>
      <span className="font-display text-xl font-extrabold tracking-tight" style={{ color: C.text }}>Story<span style={{ color: C.coral }}>Verse</span></span>
    </div>
  );
}

/* ---------------- AUTH MODAL ---------------- */
function Auth({ mode, onClose, onDone }) {
  const [m, setM] = useState(mode);
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" style={{ background: "#000000cc", backdropFilter: "blur(6px)" }} onClick={onClose}>
      <div className="w-full max-w-sm rounded-3xl p-7" style={{ background: C.ink2, border: `1px solid ${C.line}` }} onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between"><Logo /><button onClick={onClose}><X color={C.muted} /></button></div>
        <h2 className="font-display text-2xl font-extrabold" style={{ color: C.text }}>{m === "login" ? "Welcome back" : "Join StoryVerse"}</h2>
        <p className="mb-5 text-sm" style={{ color: C.muted }}>{m === "login" ? "Pick up where you left off." : "Read, follow & support creators free."}</p>
        <div className="grid gap-3">
          {m === "signup" && <input placeholder="Username" className="rounded-xl px-4 py-3 text-sm outline-none" style={{ background: C.ink3, color: C.text, border: `1px solid ${C.line}` }} />}
          <input placeholder="Email" className="rounded-xl px-4 py-3 text-sm outline-none" style={{ background: C.ink3, color: C.text, border: `1px solid ${C.line}` }} />
          <input placeholder="Password" type="password" className="rounded-xl px-4 py-3 text-sm outline-none" style={{ background: C.ink3, color: C.text, border: `1px solid ${C.line}` }} />
          <Btn full size="lg" onClick={onDone}>{m === "login" ? "Log in" : "Create account"}</Btn>
        </div>
        <div className="my-4 flex items-center gap-3 text-xs" style={{ color: C.mutedDim }}><div className="h-px flex-1" style={{ background: C.line }} />or<div className="h-px flex-1" style={{ background: C.line }} /></div>
        <Btn full variant="dark" onClick={onDone}>Continue with Google</Btn>
        <p className="mt-5 text-center text-sm" style={{ color: C.muted }}>
          {m === "login" ? "New here? " : "Already have an account? "}
          <button onClick={() => setM(m === "login" ? "signup" : "login")} className="font-semibold" style={{ color: C.coral }}>{m === "login" ? "Sign up" : "Log in"}</button>
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   APP SHELL
   ============================================================ */
export default function App() {
  const [view, setView] = useState("landing");
  const [active, setActive] = useState(SERIES[0]);
  const [reader, setReader] = useState(false);
  const [auth, setAuth] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);

  const openSeries = (s, read = false) => { setActive(s); setReader(read); setView("detail"); if (read) setReader(true); };
  const go = (v) => { setView(v); setReader(false); window.scrollTo(0, 0); };

  const NAV = [
    ["home", Home, "Home"], ["explore", Compass, "Explore"],
    ["membership", Crown, "Membership"], ["dashboard", LayoutDashboard, "Studio"],
    ["admin", Shield, "Admin"], ["profile", User, "Profile"],
  ];

  if (view === "landing")
    return (
      <Shell>
        <Landing onEnter={() => go("home")} onAuth={(m) => setAuth(m)} />
        {auth && <Auth mode={auth} onClose={() => setAuth(null)} onDone={() => { setAuth(null); go("home"); }} />}
      </Shell>
    );

  return (
    <Shell>
      {reader ? (
        <Reader s={active} onBack={() => setReader(false)} />
      ) : (
        <div className="md:pl-20">
          {/* top bar */}
          <header className="sticky top-0 z-40 flex items-center justify-between gap-4 px-4 py-3 md:px-8"
            style={{ background: "#0A0A0Fdd", borderBottom: `1px solid ${C.line}`, backdropFilter: "blur(12px)" }}>
            <button onClick={() => go("home")}><Logo /></button>
            <div className="hidden flex-1 items-center gap-2 rounded-xl px-3 py-2 md:flex" style={{ background: C.ink2, border: `1px solid ${C.line}`, maxWidth: 420 }}>
              <Search size={16} color={C.muted} /><span className="text-sm" style={{ color: C.mutedDim }}>Search series, creators, tags…</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-bold" style={{ background: C.ink2, color: C.amber, border: `1px solid ${C.line}` }}><Coins size={15} /> 1,250</div>
              <div className="flex items-center gap-1 rounded-full px-2.5 py-1.5 text-sm font-bold" style={{ background: C.ink2, color: C.coral, border: `1px solid ${C.line}` }}><Flame size={15} /> 7</div>
              <button onClick={() => setNotifOpen(!notifOpen)} className="relative rounded-full p-2" style={{ background: C.ink2, border: `1px solid ${C.line}` }}>
                <Bell size={17} color={C.text} /><span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full" style={{ background: C.coral }} />
              </button>
              <div className="h-9 w-9 rounded-full" style={{ background: `linear-gradient(135deg, ${C.amber}, ${C.coral})` }} />
            </div>
          </header>

          {notifOpen && (
            <div className="absolute right-4 top-16 z-50 w-80 rounded-2xl p-2 md:right-8" style={{ background: C.ink2, border: `1px solid ${C.line}`, boxShadow: "0 20px 50px #000a" }}>
              <div className="px-3 py-2 font-display text-sm font-bold" style={{ color: C.text }}>Notifications</div>
              {NOTIFS.map((n, i) => (
                <div key={i} className="flex items-start gap-3 rounded-xl p-3" style={{ background: i === 0 ? C.ink3 : "transparent" }}>
                  <div className="rounded-lg p-1.5" style={{ background: `${n.color}1a` }}><n.icon size={15} color={n.color} /></div>
                  <div className="flex-1"><p className="text-sm leading-snug" style={{ color: C.text }}>{n.t}</p><span className="text-xs" style={{ color: C.muted }}>{n.time} ago</span></div>
                </div>
              ))}
            </div>
          )}

          {/* page body */}
          <main onClick={() => notifOpen && setNotifOpen(false)} className="pb-20 md:pb-0">
            {view === "home" && <HomeFeed onOpen={openSeries} />}
            {view === "explore" && <Explore onOpen={openSeries} />}
            {view === "detail" && <Detail s={active} onOpen={openSeries} onBack={() => go("home")} />}
            {view === "membership" && <Membership />}
            {view === "dashboard" && <Dashboard />}
            {view === "admin" && <Admin />}
            {view === "profile" && <Profile />}
          </main>

          {/* bottom nav (mobile) */}
          <nav className="fixed bottom-0 left-0 right-0 z-40 flex justify-around px-2 py-2 md:hidden"
            style={{ background: "#0A0A0Fee", borderTop: `1px solid ${C.line}`, backdropFilter: "blur(12px)" }}>
            {NAV.slice(0, 5).map(([v, I]) => (
              <button key={v} onClick={() => go(v)} className="flex flex-col items-center gap-0.5 px-3 py-1" style={{ color: view === v ? C.coral : C.muted }}>
                <I size={20} /><span className="text-[10px] font-semibold capitalize">{v}</span>
              </button>
            ))}
          </nav>

          {/* side rail (desktop) */}
          <nav className="fixed left-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-2 rounded-2xl p-2 md:flex"
            style={{ background: C.ink2, border: `1px solid ${C.line}` }}>
            {NAV.map(([v, I, label]) => (
              <button key={v} onClick={() => go(v)} title={label}
                className="group relative flex h-11 w-11 items-center justify-center rounded-xl transition-all"
                style={{ background: view === v ? C.coral : "transparent", color: view === v ? "#fff" : C.muted }}>
                <I size={19} />
                <span className="pointer-events-none absolute left-14 whitespace-nowrap rounded-lg px-2 py-1 text-xs font-semibold opacity-0 transition-opacity group-hover:opacity-100"
                  style={{ background: C.ink3, color: C.text, border: `1px solid ${C.line}` }}>{label}</span>
              </button>
            ))}
          </nav>
        </div>
      )}
      {auth && <Auth mode={auth} onClose={() => setAuth(null)} onDone={() => { setAuth(null); go("home"); }} />}
    </Shell>
  );
}

/* fonts + base styles wrapper */
function Shell({ children }) {
  return (
    <div style={{ background: C.ink, minHeight: "100vh", color: C.text, fontFamily: "'Hanken Grotesk', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Hanken+Grotesk:wght@400;500;600;700&display=swap');
        .font-display{font-family:'Bricolage Grotesque',sans-serif;}
        *::-webkit-scrollbar{display:none;}
        *{ -webkit-tap-highlight-color: transparent; }
      `}</style>
      {children}
    </div>
  );
}
