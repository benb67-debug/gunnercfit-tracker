import { useState, useEffect, useRef, useCallback } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, AreaChart, Area,
} from "recharts";
import {
  Dumbbell, History, TrendingUp, Trophy, BookOpen, Plus, Trash2,
  Play, Timer, Download, Upload, Search, X, Check,
  Flame, ChevronRight, Clock, Zap, Target, Award,
  Mail, ArrowRight, Instagram, ChevronDown,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════════
// CONFIGURATION — Update these for your setup
// ═══════════════════════════════════════════════════════════════════
const CONFIG = {
  // Replace with your email form action URL (Beehiiv, MailerLite, ConvertKit, etc.)
  // Set to null to disable the email gate entirely
  emailFormAction: null, // e.g. "https://app.beehiiv.com/forms/abc123"

  // Social links
  instagram: "https://instagram.com/gunnercfit",
  tiktok: "https://tiktok.com/@gunnercfit",

  // Product upsell link (shown inside the app)
  productLink: null, // e.g. "https://gunnercfit.com/programs"
};

// ═══════════════════════════════════════════════════════════════════
// EXERCISE DATABASE — Hardgainer Focused
// ═══════════════════════════════════════════════════════════════════
const EXERCISES = [
  { id: "bench-press", name: "Bench Press", category: "Push", muscles: "Chest, Triceps, Shoulders", tips: "Retract scapula, slight arch. THE upper body mass builder." },
  { id: "overhead-press", name: "Overhead Press", category: "Push", muscles: "Shoulders, Triceps", tips: "Brace core hard, press straight up. Builds boulder shoulders." },
  { id: "incline-bench", name: "Incline Bench Press", category: "Push", muscles: "Upper Chest, Shoulders", tips: "30-45 angle. Builds the upper chest shelf that shows in a t-shirt." },
  { id: "db-bench", name: "Dumbbell Bench Press", category: "Push", muscles: "Chest, Triceps", tips: "Greater ROM than barbell. Amazing for chest activation." },
  { id: "dips", name: "Weighted Dips", category: "Push", muscles: "Chest, Triceps, Shoulders", tips: "Lean forward for chest emphasis. Add weight when bodyweight gets easy." },
  { id: "close-grip-bench", name: "Close Grip Bench", category: "Push", muscles: "Triceps, Chest", tips: "Hands shoulder-width. Tricep mass builder for big arms." },
  { id: "lateral-raises", name: "Lateral Raises", category: "Push", muscles: "Side Delts", tips: "Light weight, high reps, slight lean. Builds width." },
  { id: "db-shoulder-press", name: "DB Shoulder Press", category: "Push", muscles: "Shoulders, Triceps", tips: "Seated or standing. Full range of motion." },
  { id: "skull-crushers", name: "Skull Crushers", category: "Push", muscles: "Triceps", tips: "EZ bar or dumbbells. Lower to forehead, extend fully." },
  { id: "deadlift", name: "Deadlift", category: "Pull", muscles: "Back, Hamstrings, Glutes, Traps", tips: "The king of mass builders. Brace hard, hinge at hips. Eat big, pull big." },
  { id: "barbell-row", name: "Barbell Row", category: "Pull", muscles: "Back, Biceps, Rear Delts", tips: "45 torso. Pull to lower chest. Builds back thickness." },
  { id: "pull-ups", name: "Pull-Ups / Weighted", category: "Pull", muscles: "Lats, Biceps, Forearms", tips: "Add weight when you hit 10+. Best lat builder period." },
  { id: "chin-ups", name: "Chin-Ups / Weighted", category: "Pull", muscles: "Lats, Biceps", tips: "Underhand grip. Hits biceps AND back. Hardgainer's best friend." },
  { id: "cable-rows", name: "Seated Cable Row", category: "Pull", muscles: "Back, Biceps", tips: "Squeeze at contraction. Slow negatives. Feel the back work." },
  { id: "face-pulls", name: "Face Pulls", category: "Pull", muscles: "Rear Delts, Rotator Cuff", tips: "Non-negotiable for shoulder health and posture. Do these every session." },
  { id: "barbell-curl", name: "Barbell Curl", category: "Pull", muscles: "Biceps", tips: "Strict form > heavy weight. No swinging. Feel every rep." },
  { id: "hammer-curl", name: "Hammer Curl", category: "Pull", muscles: "Biceps, Brachialis, Forearms", tips: "Builds arm thickness. Neutral grip targets the brachialis." },
  { id: "db-row", name: "Dumbbell Row", category: "Pull", muscles: "Back, Biceps", tips: "Big stretch at bottom, hard squeeze at top. Go heavy." },
  { id: "lat-pulldown", name: "Lat Pulldown", category: "Pull", muscles: "Lats, Biceps", tips: "Pull to upper chest. Great for building pull-up strength." },
  { id: "shrugs", name: "Barbell Shrugs", category: "Pull", muscles: "Traps", tips: "Heavy weight, squeeze at top. Builds that yoke." },
  { id: "squat", name: "Barbell Squat", category: "Legs", muscles: "Quads, Glutes, Core", tips: "The foundation of every program. Parallel or below. This builds EVERYTHING." },
  { id: "front-squat", name: "Front Squat", category: "Legs", muscles: "Quads, Core", tips: "More quad-dominant. Keeps torso upright. Brutal but effective." },
  { id: "rdl", name: "Romanian Deadlift", category: "Legs", muscles: "Hamstrings, Glutes, Lower Back", tips: "Feel the stretch in hamstrings. Don't round your back." },
  { id: "leg-press", name: "Leg Press", category: "Legs", muscles: "Quads, Glutes", tips: "Load it up. Great for volume without spinal fatigue." },
  { id: "bulgarian-split", name: "Bulgarian Split Squat", category: "Legs", muscles: "Quads, Glutes", tips: "Fixes imbalances. If you're not doing these, start now." },
  { id: "leg-curl", name: "Leg Curl", category: "Legs", muscles: "Hamstrings", tips: "Squeeze at top, slow negative. Don't neglect hamstrings." },
  { id: "calf-raises", name: "Calf Raises", category: "Legs", muscles: "Calves", tips: "Full stretch at bottom, pause at top. 15-20 rep range." },
  { id: "hip-thrust", name: "Hip Thrust", category: "Legs", muscles: "Glutes, Hamstrings", tips: "Pause at top. Best glute isolation movement." },
  { id: "leg-extension", name: "Leg Extension", category: "Legs", muscles: "Quads", tips: "Squeeze at top. Great burnout finisher for quads." },
  { id: "hanging-leg-raise", name: "Hanging Leg Raise", category: "Core", muscles: "Abs, Hip Flexors", tips: "No swinging. Control the movement. Feel every rep." },
  { id: "cable-crunch", name: "Cable Crunch", category: "Core", muscles: "Abs", tips: "Progressive overload your abs. They're a muscle — train them heavy." },
  { id: "ab-wheel", name: "Ab Wheel Rollout", category: "Core", muscles: "Abs, Serratus, Core", tips: "Start from knees. Progress to standing over months." },
  { id: "plank", name: "Weighted Plank", category: "Core", muscles: "Core, Shoulders", tips: "Add a plate on your back. Squeeze everything tight." },
  { id: "pallof-press", name: "Pallof Press", category: "Core", muscles: "Core, Obliques", tips: "Anti-rotation exercise. Builds functional core stability." },
];

const CATEGORIES = ["All", "Push", "Pull", "Legs", "Core"];
const REST_PRESETS = [60, 90, 120, 180];

// ═══════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════
const calc1RM = (w, r) => (r <= 0 || w <= 0) ? 0 : r === 1 ? w : Math.round(w * (1 + r / 30));
const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const fmtDuration = (m) => m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`;

// localStorage helpers
const save = (key, val) => { try { localStorage.setItem(`gcf_${key}`, JSON.stringify(val)); } catch {} };
const load = (key, fallback) => { try { const v = localStorage.getItem(`gcf_${key}`); return v ? JSON.parse(v) : fallback; } catch { return fallback; } };

// ═══════════════════════════════════════════════════════════════════
// EMAIL GATE / LANDING PAGE
// ═══════════════════════════════════════════════════════════════════
function LandingPage({ onAccess }) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.includes("@")) return;

    setSubmitting(true);

    // If a form action URL is configured, submit to it
    if (CONFIG.emailFormAction) {
      try {
        await fetch(CONFIG.emailFormAction, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
          mode: "no-cors",
        });
      } catch {
        // Still grant access even if email submission fails
      }
    }

    save("access", true);
    save("email", email);
    onAccess();
  };

  const skipGate = () => {
    save("access", true);
    onAccess();
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(180deg, #0a0a0a 0%, #1a0a00 50%, #0a0a0a 100%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "20px", textAlign: "center" }}>
      {/* Logo */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ width: 64, height: 64, borderRadius: 16, background: "#f97316", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", boxShadow: "0 0 40px #f9731644" }}>
          <Flame size={32} color="#000" />
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -1, marginBottom: 4 }}>GUNNERCFIT</h1>
        <p style={{ fontSize: 12, color: "#666", letterSpacing: 2, fontWeight: 600 }}>WORKOUT TRACKER</p>
      </div>

      {/* Hero */}
      <div style={{ maxWidth: 420, marginBottom: 32 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.3, marginBottom: 12 }}>
          The free workout tracker built for <span style={{ color: "#f97316" }}>skinny guys</span> who want to get big.
        </h2>
        <p style={{ fontSize: 15, color: "#999", lineHeight: 1.6 }}>
          Log your workouts. Track PRs. See your progress over time. Built by someone who started at 120 lbs and knows what it takes.
        </p>
      </div>

      {/* Features */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, maxWidth: 400, marginBottom: 32, width: "100%" }}>
        {[
          { icon: <Dumbbell size={18} />, text: "30+ hardgainer exercises" },
          { icon: <TrendingUp size={18} />, text: "Progress charts" },
          { icon: <Trophy size={18} />, text: "PR tracking" },
          { icon: <Timer size={18} />, text: "Built-in rest timer" },
        ].map((f, i) => (
          <div key={i} style={{ background: "#ffffff08", border: "1px solid #ffffff12", borderRadius: 12, padding: "14px 12px", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ color: "#f97316" }}>{f.icon}</div>
            <span style={{ fontSize: 13, color: "#ccc", fontWeight: 500 }}>{f.text}</span>
          </div>
        ))}
      </div>

      {/* Email Form */}
      {CONFIG.emailFormAction ? (
        <form onSubmit={handleSubmit} style={{ width: "100%", maxWidth: 400, marginBottom: 16 }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <div style={{ position: "relative", flex: 1 }}>
              <Mail size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#555" }} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                required
                style={{ width: "100%", padding: "14px 14px 14px 40px", background: "#111", border: "1px solid #333", borderRadius: 10, color: "#fff", fontSize: 15, outline: "none" }}
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              style={{ padding: "14px 24px", background: "#f97316", color: "#000", border: "none", borderRadius: 10, fontWeight: 700, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", opacity: submitting ? 0.6 : 1 }}
            >
              {submitting ? "..." : <>Get Access <ArrowRight size={16} /></>}
            </button>
          </div>
          <p style={{ fontSize: 12, color: "#555" }}>Free forever. No spam. Just gains.</p>
        </form>
      ) : (
        <button
          onClick={skipGate}
          style={{ padding: "16px 40px", background: "#f97316", color: "#000", border: "none", borderRadius: 12, fontWeight: 700, fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, marginBottom: 16, boxShadow: "0 0 30px #f9731633" }}
        >
          <Play size={18} /> Start Tracking
        </button>
      )}

      {/* Social proof */}
      <p style={{ fontSize: 13, color: "#444", marginTop: 8 }}>
        Built by <a href={CONFIG.instagram} target="_blank" rel="noopener" style={{ color: "#f97316", textDecoration: "none" }}>@gunnercfit</a>
      </p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════════
export default function App() {
  const [hasAccess, setHasAccess] = useState(() => load("access", false));
  const [tab, setTab] = useState("log");
  const [workouts, setWorkouts] = useState(() => load("workouts", []));
  const [current, setCurrent] = useState(() => load("current", null));
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [rest, setRest] = useState(0);
  const [resting, setResting] = useState(false);
  const [progExercise, setProgExercise] = useState("bench-press");
  const [expandedWorkout, setExpandedWorkout] = useState(null);
  const [showExPicker, setShowExPicker] = useState(false);
  const timerRef = useRef(null);
  const fileRef = useRef(null);

  // Persist state
  useEffect(() => { save("workouts", workouts); }, [workouts]);
  useEffect(() => { save("current", current); }, [current]);

  // Rest timer
  useEffect(() => {
    if (resting && rest > 0) {
      timerRef.current = setTimeout(() => setRest((r) => r - 1), 1000);
    } else if (rest === 0 && resting) {
      setResting(false);
    }
    return () => clearTimeout(timerRef.current);
  }, [resting, rest]);

  // Show landing page if no access
  if (!hasAccess) {
    return <LandingPage onAccess={() => setHasAccess(true)} />;
  }

  const startRest = (s) => { setRest(s); setResting(true); };
  const stopRest = () => { setRest(0); setResting(false); };

  // ─── Workout CRUD ───────────────────────────────────────────
  const startWorkout = () => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const now = new Date();
    setCurrent({ id: Date.now(), date: now.toISOString(), name: `${days[now.getDay()]} Workout`, exercises: [], notes: "", startTime: Date.now() });
    setTab("log");
  };

  const addExercise = (ex) => {
    setCurrent((w) => ({ ...w, exercises: [...w.exercises, { exerciseId: ex.id, exerciseName: ex.name, sets: [{ weight: 0, reps: 0, done: false }] }] }));
    setShowExPicker(false);
    setSearch("");
  };

  const addSet = (ei) => {
    setCurrent((w) => {
      const exs = [...w.exercises];
      const last = exs[ei].sets[exs[ei].sets.length - 1];
      exs[ei] = { ...exs[ei], sets: [...exs[ei].sets, { weight: last.weight, reps: last.reps, done: false }] };
      return { ...w, exercises: exs };
    });
  };

  const updateSet = (ei, si, field, val) => {
    setCurrent((w) => {
      const exs = [...w.exercises];
      const sets = [...exs[ei].sets];
      sets[si] = { ...sets[si], [field]: field === "done" ? val : Number(val) || 0 };
      exs[ei] = { ...exs[ei], sets };
      return { ...w, exercises: exs };
    });
  };

  const removeSet = (ei, si) => {
    setCurrent((w) => {
      const exs = [...w.exercises];
      exs[ei] = { ...exs[ei], sets: exs[ei].sets.filter((_, i) => i !== si) };
      return { ...w, exercises: exs.filter((e) => e.sets.length > 0) };
    });
  };

  const removeExercise = (ei) => {
    setCurrent((w) => ({ ...w, exercises: w.exercises.filter((_, i) => i !== ei) }));
  };

  const finishWorkout = () => {
    const dur = Math.round((Date.now() - current.startTime) / 60000);
    const finished = { ...current, duration: dur || 1 };
    setWorkouts((w) => [finished, ...w]);
    setCurrent(null);
  };

  const cancelWorkout = () => { if (confirm("Discard this workout?")) setCurrent(null); };
  const deleteWorkout = (id) => setWorkouts((w) => w.filter((x) => x.id !== id));

  // ─── PRs ────────────────────────────────────────────────────
  const getPRs = useCallback(() => {
    const prs = {};
    workouts.forEach((w) =>
      w.exercises.forEach((ex) =>
        ex.sets.forEach((s) => {
          if (s.weight > 0 && s.reps > 0) {
            const e = calc1RM(s.weight, s.reps);
            if (!prs[ex.exerciseId] || e > prs[ex.exerciseId].est1rm)
              prs[ex.exerciseId] = { exerciseId: ex.exerciseId, exerciseName: ex.exerciseName, weight: s.weight, reps: s.reps, est1rm: e, date: w.date };
          }
        })
      )
    );
    return Object.values(prs).sort((a, b) => b.est1rm - a.est1rm);
  }, [workouts]);

  // ─── Progress data ──────────────────────────────────────────
  const getProgress = useCallback(
    (exId) => {
      const data = [];
      [...workouts].reverse().forEach((w) =>
        w.exercises.forEach((ex) => {
          if (ex.exerciseId === exId) {
            let best = null;
            let vol = 0;
            ex.sets.forEach((s) => {
              if (s.weight > 0 && s.reps > 0) {
                vol += s.weight * s.reps;
                const e = calc1RM(s.weight, s.reps);
                if (!best || e > best.est1rm) best = { est1rm: e, weight: s.weight, reps: s.reps };
              }
            });
            if (best) data.push({ date: new Date(w.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }), est1rm: best.est1rm, weight: best.weight, volume: vol });
          }
        })
      );
      return data;
    },
    [workouts]
  );

  // ─── Export / Import ────────────────────────────────────────
  const exportData = () => {
    const blob = new Blob([JSON.stringify({ workouts, version: 1 }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "gunnercfit-workout-data.json";
    a.click();
  };

  const importData = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = (ev) => {
      try {
        const d = JSON.parse(ev.target.result);
        if (d.workouts) { setWorkouts(d.workouts); save("workouts", d.workouts); }
      } catch { alert("Invalid file format"); }
    };
    r.readAsText(f);
  };

  const clearAllData = () => {
    if (confirm("Delete ALL workout data? This cannot be undone.")) {
      setWorkouts([]);
      setCurrent(null);
      save("workouts", []);
      save("current", null);
    }
  };

  // ─── Computed ───────────────────────────────────────────────
  const filtered = EXERCISES.filter((ex) => {
    const ms = ex.name.toLowerCase().includes(search.toLowerCase()) || ex.muscles.toLowerCase().includes(search.toLowerCase());
    const mc = catFilter === "All" || ex.category === catFilter;
    return ms && mc;
  });

  const totalSets = current ? current.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0) : 0;
  const totalVolume = current ? current.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).reduce((b, s) => b + s.weight * s.reps, 0), 0) : 0;
  const loggedExercises = [...new Set(workouts.flatMap((w) => w.exercises.map((e) => e.exerciseId)))];

  // ─── Styles ─────────────────────────────────────────────────
  const accent = "#f97316";
  const card = { background: "#1a1a1a", borderRadius: 12, border: "1px solid #2a2a2a", padding: 16 };
  const cardSm = { ...card, padding: 12 };
  const btnPrimary = { background: accent, color: "#000", border: "none", borderRadius: 8, padding: "10px 20px", fontWeight: 700, cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", gap: 6, justifyContent: "center" };
  const btnGhost = { background: "transparent", border: "1px solid #333", color: "#aaa", borderRadius: 8, padding: "8px 14px", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 4 };
  const inputStyle = { background: "#111", border: "1px solid #333", borderRadius: 8, color: "#fff", padding: "8px 12px", fontSize: 14, width: "100%", outline: "none" };
  const numInput = { ...inputStyle, width: 70, textAlign: "center", padding: "8px 4px" };
  const badge = (color) => ({ background: color + "22", color, borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 600, letterSpacing: 0.5 });

  const tabs = [
    { id: "log", icon: <Dumbbell size={16} />, label: "Log" },
    { id: "history", icon: <History size={16} />, label: "History" },
    { id: "progress", icon: <TrendingUp size={16} />, label: "Progress" },
    { id: "prs", icon: <Trophy size={16} />, label: "PRs" },
    { id: "exercises", icon: <BookOpen size={16} />, label: "Exercises" },
  ];

  return (
    <div style={{ background: "linear-gradient(180deg, #0a0a0a 0%, #111 100%)", minHeight: "100vh", color: "#f5f5f5" }}>
      {/* ─── Header ─────────────────────────────────────────── */}
      <div style={{ padding: "16px 20px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ background: accent, borderRadius: 10, width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Flame size={18} color="#000" />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: -0.5 }}>GUNNERCFIT</div>
            <div style={{ fontSize: 10, color: "#666", fontWeight: 500, letterSpacing: 1 }}>WORKOUT TRACKER</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={exportData} style={btnGhost} title="Export"><Download size={14} /></button>
          <button onClick={() => fileRef.current?.click()} style={btnGhost} title="Import"><Upload size={14} /></button>
          <input ref={fileRef} type="file" accept=".json" onChange={importData} style={{ display: "none" }} />
        </div>
      </div>

      {/* ─── Rest Timer ─────────────────────────────────────── */}
      {resting && (
        <div style={{ margin: "12px 20px 0", background: "linear-gradient(135deg, #7c2d12, #c2410c)", borderRadius: 12, padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Timer size={20} />
            <span style={{ fontWeight: 700, fontSize: 22, fontVariantNumeric: "tabular-nums" }}>{fmtTime(rest)}</span>
            <span style={{ color: "#fed7aa", fontSize: 13 }}>rest</span>
          </div>
          <button onClick={stopRest} style={{ background: "rgba(0,0,0,0.3)", border: "none", color: "#fff", borderRadius: 8, padding: "6px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>Skip</button>
        </div>
      )}

      {/* ─── Content ────────────────────────────────────────── */}
      <div style={{ padding: "16px 20px 100px" }}>

        {/* ═══ LOG TAB ══════════════════════════════════════════ */}
        {tab === "log" && !current && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 48, gap: 20 }}>
            <div style={{ width: 72, height: 72, borderRadius: 18, background: "#1a1a1a", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #2a2a2a" }}>
              <Dumbbell size={32} color={accent} />
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Ready to train?</div>
              <div style={{ color: "#666", fontSize: 14 }}>Every rep counts. Let's get to work.</div>
            </div>
            <button onClick={startWorkout} style={{ ...btnPrimary, padding: "14px 32px", fontSize: 16, borderRadius: 12 }}>
              <Play size={18} /> Start Workout
            </button>
            {workouts.length > 0 && (
              <div style={{ textAlign: "center", color: "#555", fontSize: 13 }}>
                {workouts.length} workout{workouts.length !== 1 ? "s" : ""} logged · {getPRs().length} PRs set
              </div>
            )}
          </div>
        )}

        {tab === "log" && current && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, gap: 10 }}>
              <input
                value={current.name}
                onChange={(e) => setCurrent((w) => ({ ...w, name: e.target.value }))}
                style={{ ...inputStyle, fontSize: 18, fontWeight: 700, background: "transparent", border: "none", padding: 0, flex: 1 }}
              />
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={cancelWorkout} style={{ ...btnGhost, padding: "8px 12px", color: "#666" }}><X size={16} /></button>
                <button onClick={finishWorkout} style={{ ...btnPrimary, padding: "8px 16px" }}><Check size={16} /> Finish</button>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
              {[
                { icon: <Clock size={14} color={accent} />, label: "Time", val: fmtDuration(Math.round((Date.now() - current.startTime) / 60000)) },
                { icon: <Target size={14} color={accent} />, label: "Sets", val: totalSets },
                { icon: <Zap size={14} color={accent} />, label: "Volume", val: totalVolume > 1000 ? `${(totalVolume / 1000).toFixed(1)}k` : `${totalVolume}` },
              ].map((s, i) => (
                <div key={i} style={cardSm}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 2 }}>{s.icon}<span style={{ fontSize: 10, color: "#666" }}>{s.label}</span></div>
                  <div style={{ fontSize: 17, fontWeight: 700 }}>{s.val}</div>
                </div>
              ))}
            </div>

            {current.exercises.map((ex, ei) => (
              <div key={ei} style={{ ...card, marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{ex.exerciseName}</div>
                  <button onClick={() => removeExercise(ei)} style={{ background: "none", border: "none", color: "#555", cursor: "pointer", padding: 4 }}><Trash2 size={14} /></button>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "32px 1fr 1fr 34px 34px", gap: 6, alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontSize: 10, color: "#555", textAlign: "center" }}>SET</span>
                  <span style={{ fontSize: 10, color: "#555", textAlign: "center" }}>LBS</span>
                  <span style={{ fontSize: 10, color: "#555", textAlign: "center" }}>REPS</span>
                  <span /><span />
                </div>
                {ex.sets.map((s, si) => (
                  <div key={si} style={{ display: "grid", gridTemplateColumns: "32px 1fr 1fr 34px 34px", gap: 6, alignItems: "center", marginBottom: 6 }}>
                    <span style={{ fontSize: 13, color: "#555", textAlign: "center", fontWeight: 600 }}>{si + 1}</span>
                    <input type="number" inputMode="numeric" value={s.weight || ""} placeholder="0" onChange={(e) => updateSet(ei, si, "weight", e.target.value)} style={{ ...numInput, width: "100%" }} />
                    <input type="number" inputMode="numeric" value={s.reps || ""} placeholder="0" onChange={(e) => updateSet(ei, si, "reps", e.target.value)} style={{ ...numInput, width: "100%" }} />
                    <button
                      onClick={() => { updateSet(ei, si, "done", !s.done); if (!s.done) startRest(90); }}
                      style={{ width: 32, height: 32, borderRadius: 8, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                        background: s.done ? "#166534" : "#222", color: s.done ? "#4ade80" : "#555", transition: "all 0.15s" }}
                    >
                      <Check size={16} />
                    </button>
                    <button onClick={() => removeSet(ei, si)} style={{ width: 32, height: 32, borderRadius: 8, border: "none", background: "#1c1111", color: "#7f1d1d", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <X size={14} />
                    </button>
                  </div>
                ))}
                <button onClick={() => addSet(ei)} style={{ ...btnGhost, width: "100%", marginTop: 4, justifyContent: "center", fontSize: 12 }}>
                  <Plus size={14} /> Add Set
                </button>
              </div>
            ))}

            {!showExPicker ? (
              <button onClick={() => setShowExPicker(true)} style={{ ...btnPrimary, width: "100%", marginTop: 4, background: "#1a1a1a", color: accent, border: `1px solid ${accent}33` }}>
                <Plus size={16} /> Add Exercise
              </button>
            ) : (
              <div style={{ ...card, marginTop: 4 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>Add Exercise</span>
                  <button onClick={() => { setShowExPicker(false); setSearch(""); setCatFilter("All"); }} style={{ background: "none", border: "none", color: "#555", cursor: "pointer", padding: 4 }}><X size={16} /></button>
                </div>
                <div style={{ position: "relative", marginBottom: 8 }}>
                  <Search size={14} style={{ position: "absolute", left: 10, top: 11, color: "#555" }} />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search exercises..." style={{ ...inputStyle, paddingLeft: 32 }} autoFocus />
                </div>
                <div style={{ display: "flex", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
                  {CATEGORIES.map((c) => (
                    <button key={c} onClick={() => setCatFilter(c)}
                      style={{ padding: "4px 10px", borderRadius: 16, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 600,
                        background: catFilter === c ? accent : "#222", color: catFilter === c ? "#000" : "#888" }}>
                      {c}
                    </button>
                  ))}
                </div>
                <div style={{ maxHeight: 220, overflowY: "auto" }}>
                  {filtered.map((ex) => (
                    <button key={ex.id} onClick={() => addExercise(ex)}
                      style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", background: "transparent", border: "none", borderBottom: "1px solid #1a1a1a", padding: "10px 4px", cursor: "pointer", color: "#ddd", textAlign: "left" }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{ex.name}</div>
                        <div style={{ fontSize: 11, color: "#666" }}>{ex.muscles}</div>
                      </div>
                      <ChevronRight size={14} color="#555" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {current.exercises.length > 0 && !showExPicker && (
              <div style={{ display: "flex", gap: 6, marginTop: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <span style={{ fontSize: 11, color: "#555", display: "flex", alignItems: "center", gap: 4 }}><Timer size={12} /> Rest:</span>
                {REST_PRESETS.map((s) => (
                  <button key={s} onClick={() => startRest(s)} style={{ padding: "4px 10px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, background: "#222", color: "#888" }}>
                    {s}s
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ═══ HISTORY TAB ═══════════════════════════════════════ */}
        {tab === "history" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 2 }}>Workout History</div>
                <div style={{ fontSize: 13, color: "#666" }}>{workouts.length} workout{workouts.length !== 1 ? "s" : ""} logged</div>
              </div>
              {workouts.length > 0 && (
                <button onClick={clearAllData} style={{ ...btnGhost, fontSize: 11, color: "#555", padding: "6px 10px" }}>
                  <Trash2 size={12} /> Clear All
                </button>
              )}
            </div>
            {workouts.length === 0 ? (
              <div style={{ ...card, textAlign: "center", padding: 40, color: "#555" }}>
                <History size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
                <div style={{ marginBottom: 6 }}>No workouts yet.</div>
                <div style={{ fontSize: 13 }}>Hit the Log tab and get after it.</div>
              </div>
            ) : (
              workouts.map((w) => (
                <div key={w.id} style={{ ...card, marginBottom: 8, cursor: "pointer" }} onClick={() => setExpandedWorkout(expandedWorkout === w.id ? null : w.id)}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{w.name}</div>
                      <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>{fmtDate(w.date)} · {fmtDuration(w.duration)} · {w.exercises.length} exercise{w.exercises.length !== 1 ? "s" : ""}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={badge(accent)}>{w.exercises.reduce((a, e) => a + e.sets.length, 0)} sets</span>
                      <ChevronDown size={14} color="#555" style={{ transform: expandedWorkout === w.id ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
                    </div>
                  </div>
                  {expandedWorkout === w.id && (
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #2a2a2a" }}>
                      {w.exercises.map((ex, i) => (
                        <div key={i} style={{ marginBottom: 10 }}>
                          <div style={{ fontWeight: 600, fontSize: 13, color: accent, marginBottom: 4 }}>{ex.exerciseName}</div>
                          {ex.sets.map((s, si) => (
                            <div key={si} style={{ fontSize: 13, color: "#999", paddingLeft: 12, marginBottom: 1 }}>
                              Set {si + 1}: {s.weight} lbs x {s.reps} {s.weight > 0 && s.reps > 0 && <span style={{ color: "#555" }}>· e1RM {calc1RM(s.weight, s.reps)}</span>}
                            </div>
                          ))}
                        </div>
                      ))}
                      <button onClick={(e) => { e.stopPropagation(); deleteWorkout(w.id); }} style={{ ...btnGhost, fontSize: 11, color: "#ef4444", borderColor: "#ef444433", marginTop: 4 }}>
                        <Trash2 size={12} /> Delete Workout
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* ═══ PROGRESS TAB ══════════════════════════════════════ */}
        {tab === "progress" && (
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 2 }}>Progress</div>
            <div style={{ fontSize: 13, color: "#666", marginBottom: 16 }}>Track your strength gains over time</div>
            {loggedExercises.length === 0 ? (
              <div style={{ ...card, textAlign: "center", padding: 40, color: "#555" }}>
                <TrendingUp size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
                <div>Log some workouts to see progress charts.</div>
              </div>
            ) : (
              <>
                <select value={progExercise} onChange={(e) => setProgExercise(e.target.value)} style={{ ...inputStyle, marginBottom: 16, cursor: "pointer" }}>
                  {loggedExercises.map((id) => {
                    const ex = EXERCISES.find((e) => e.id === id);
                    return <option key={id} value={id}>{ex ? ex.name : id}</option>;
                  })}
                </select>

                <div style={{ ...card, marginBottom: 10 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>Estimated 1RM</div>
                  <div style={{ fontSize: 11, color: "#666", marginBottom: 12 }}>Strength progression</div>
                  {getProgress(progExercise).length > 1 ? (
                    <ResponsiveContainer width="100%" height={180}>
                      <AreaChart data={getProgress(progExercise)}>
                        <defs>
                          <linearGradient id="g1rm" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={accent} stopOpacity={0.3} />
                            <stop offset="95%" stopColor={accent} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                        <XAxis dataKey="date" tick={{ fill: "#666", fontSize: 11 }} stroke="#333" />
                        <YAxis tick={{ fill: "#666", fontSize: 11 }} stroke="#333" unit=" lbs" />
                        <Tooltip contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 8, fontSize: 13 }} />
                        <Area type="monotone" dataKey="est1rm" stroke={accent} strokeWidth={2} fill="url(#g1rm)" dot={{ fill: accent, r: 3 }} name="Est 1RM" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div style={{ textAlign: "center", padding: 16, color: "#555", fontSize: 13 }}>Need 2+ sessions to show chart</div>
                  )}
                </div>

                <div style={card}>
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>Volume</div>
                  <div style={{ fontSize: 11, color: "#666", marginBottom: 12 }}>Total weight moved per session</div>
                  {getProgress(progExercise).length > 1 ? (
                    <ResponsiveContainer width="100%" height={180}>
                      <BarChart data={getProgress(progExercise)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                        <XAxis dataKey="date" tick={{ fill: "#666", fontSize: 11 }} stroke="#333" />
                        <YAxis tick={{ fill: "#666", fontSize: 11 }} stroke="#333" />
                        <Tooltip contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 8, fontSize: 13 }} />
                        <Bar dataKey="volume" fill={accent} radius={[4, 4, 0, 0]} name="Volume (lbs)" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div style={{ textAlign: "center", padding: 16, color: "#555", fontSize: 13 }}>Need 2+ sessions to show chart</div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* ═══ PRs TAB ═══════════════════════════════════════════ */}
        {tab === "prs" && (
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 2 }}>Personal Records</div>
            <div style={{ fontSize: 13, color: "#666", marginBottom: 16 }}>Your all-time bests (estimated 1RM)</div>
            {getPRs().length === 0 ? (
              <div style={{ ...card, textAlign: "center", padding: 40, color: "#555" }}>
                <Trophy size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
                <div>No PRs yet. Time to set some records.</div>
              </div>
            ) : (
              <div style={{ display: "grid", gap: 8 }}>
                {getPRs().map((pr, i) => (
                  <div key={pr.exerciseId} style={{ ...card, display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 14, flexShrink: 0,
                      background: i === 0 ? "#fbbf24" : i === 1 ? "#94a3b8" : i === 2 ? "#cd7f32" : "#222",
                      color: i < 3 ? "#000" : "#666" }}>
                      {i < 3 ? <Award size={18} /> : i + 1}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{pr.exerciseName}</div>
                      <div style={{ fontSize: 11, color: "#666" }}>{fmtDate(pr.date)}</div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: 17, color: accent }}>{pr.est1rm} <span style={{ fontSize: 11, color: "#888", fontWeight: 500 }}>lbs</span></div>
                      <div style={{ fontSize: 11, color: "#666" }}>{pr.weight} x {pr.reps}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ═══ EXERCISES TAB ═════════════════════════════════════ */}
        {tab === "exercises" && (
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 2 }}>Exercise Database</div>
            <div style={{ fontSize: 13, color: "#666", marginBottom: 16 }}>Hardgainer essentials — compounds first</div>
            <div style={{ position: "relative", marginBottom: 10 }}>
              <Search size={14} style={{ position: "absolute", left: 10, top: 11, color: "#555" }} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search exercises or muscles..." style={{ ...inputStyle, paddingLeft: 32 }} />
            </div>
            <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
              {CATEGORIES.map((c) => (
                <button key={c} onClick={() => setCatFilter(c)}
                  style={{ padding: "6px 14px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600,
                    background: catFilter === c ? accent : "#1a1a1a", color: catFilter === c ? "#000" : "#888" }}>
                  {c}
                </button>
              ))}
            </div>
            <div style={{ display: "grid", gap: 8 }}>
              {filtered.map((ex) => (
                <div key={ex.id} style={card}>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{ex.name}</div>
                  <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
                    <span style={badge(accent)}>{ex.category}</span>
                  </div>
                  <div style={{ fontSize: 12, color: "#888", marginBottom: 3 }}><strong style={{ color: "#aaa" }}>Muscles:</strong> {ex.muscles}</div>
                  <div style={{ fontSize: 12, color: "#666", fontStyle: "italic" }}>{ex.tips}</div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div style={{ textAlign: "center", marginTop: 24, padding: 16, color: "#333", fontSize: 11 }}>
              Built by <a href={CONFIG.instagram} target="_blank" rel="noopener" style={{ color: "#555", textDecoration: "none" }}>@gunnercfit</a>
            </div>
          </div>
        )}
      </div>

      {/* ─── Tab Bar ────────────────────────────────────────── */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "rgba(10,10,10,0.95)", borderTop: "1px solid #1a1a1a", display: "flex", justifyContent: "space-around", padding: "8px 0 max(12px, env(safe-area-inset-bottom))", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", zIndex: 50 }}>
        {tabs.map((t) => (
          <button key={t.id} onClick={() => { setTab(t.id); setShowExPicker(false); setSearch(""); setCatFilter("All"); }}
            style={{ background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, color: tab === t.id ? accent : "#555", transition: "color 0.15s", padding: "4px 8px" }}>
            {t.icon}
            <span style={{ fontSize: 10, fontWeight: 600 }}>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
