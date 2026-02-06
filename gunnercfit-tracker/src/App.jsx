import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, AreaChart, Area,
} from "recharts";
import {
  Dumbbell, History, TrendingUp, Trophy, BookOpen, Plus, Trash2,
  Play, Timer, Download, Upload, Search, X, Check,
  Flame, ChevronRight, Clock, Zap, Target, Award,
  Mail, ArrowRight, Scale, ChevronDown, Copy,
  RotateCcw, Calendar,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════════
// CONFIG — Update these for your setup
// ═══════════════════════════════════════════════════════════════════
const CONFIG = {
  emailFormAction: null,
  instagram: "https://instagram.com/gunnercfit",
  tiktok: "https://tiktok.com/@gunnercfit",
  productLink: null,
};

// ═══════════════════════════════════════════════════════════════════
// EXERCISE DATABASE — Hardgainer Focused
// ═══════════════════════════════════════════════════════════════════
const EXERCISES = [
  { id: "bench-press", name: "Bench Press", category: "Push", muscles: "Chest, Triceps, Shoulders", tips: "Retract scapula, slight arch. THE upper body mass builder." },
  { id: "overhead-press", name: "Overhead Press", category: "Push", muscles: "Shoulders, Triceps", tips: "Brace core hard, press straight up. Boulder shoulders." },
  { id: "incline-bench", name: "Incline Bench Press", category: "Push", muscles: "Upper Chest, Shoulders", tips: "30-45 angle. Builds the shelf that shows in a t-shirt." },
  { id: "db-bench", name: "DB Bench Press", category: "Push", muscles: "Chest, Triceps", tips: "Greater ROM than barbell. Insane chest activation." },
  { id: "dips", name: "Weighted Dips", category: "Push", muscles: "Chest, Triceps, Shoulders", tips: "Lean forward for chest. Add weight when bodyweight is easy." },
  { id: "close-grip-bench", name: "Close Grip Bench", category: "Push", muscles: "Triceps, Chest", tips: "Hands shoulder-width. This is how you get big arms." },
  { id: "lateral-raises", name: "Lateral Raises", category: "Push", muscles: "Side Delts", tips: "Light weight, high reps, slight lean. Builds width." },
  { id: "db-shoulder-press", name: "DB Shoulder Press", category: "Push", muscles: "Shoulders, Triceps", tips: "Seated or standing. Full ROM." },
  { id: "skull-crushers", name: "Skull Crushers", category: "Push", muscles: "Triceps", tips: "EZ bar or dumbbells. Slow negative, full extension." },
  { id: "deadlift", name: "Deadlift", category: "Pull", muscles: "Back, Hamstrings, Glutes, Traps", tips: "The king. Brace hard, hinge at hips. Eat big, pull big." },
  { id: "barbell-row", name: "Barbell Row", category: "Pull", muscles: "Back, Biceps, Rear Delts", tips: "45 degree torso. Pull to lower chest. Back thickness." },
  { id: "pull-ups", name: "Pull-Ups / Weighted", category: "Pull", muscles: "Lats, Biceps, Forearms", tips: "Add weight when you hit 10+. Best lat builder. Period." },
  { id: "chin-ups", name: "Chin-Ups / Weighted", category: "Pull", muscles: "Lats, Biceps", tips: "Underhand grip. Hits biceps AND back. Your new best friend." },
  { id: "cable-rows", name: "Seated Cable Row", category: "Pull", muscles: "Back, Biceps", tips: "Squeeze at contraction. Slow negatives. Feel the back." },
  { id: "face-pulls", name: "Face Pulls", category: "Pull", muscles: "Rear Delts, Rotator Cuff", tips: "Non-negotiable. Do these every single session." },
  { id: "barbell-curl", name: "Barbell Curl", category: "Pull", muscles: "Biceps", tips: "Strict form > heavy weight. No swinging." },
  { id: "hammer-curl", name: "Hammer Curl", category: "Pull", muscles: "Biceps, Brachialis, Forearms", tips: "Builds arm thickness. Hit the brachialis." },
  { id: "db-row", name: "Dumbbell Row", category: "Pull", muscles: "Back, Biceps", tips: "Big stretch at bottom, hard squeeze at top. Go heavy." },
  { id: "lat-pulldown", name: "Lat Pulldown", category: "Pull", muscles: "Lats, Biceps", tips: "Pull to upper chest. Builds pull-up strength." },
  { id: "shrugs", name: "Barbell Shrugs", category: "Pull", muscles: "Traps", tips: "Heavy. Squeeze at top. Builds the yoke." },
  { id: "squat", name: "Barbell Squat", category: "Legs", muscles: "Quads, Glutes, Core", tips: "The foundation. Parallel or below. Builds EVERYTHING." },
  { id: "front-squat", name: "Front Squat", category: "Legs", muscles: "Quads, Core", tips: "More quad dominant. Keeps torso upright. Brutal." },
  { id: "rdl", name: "Romanian Deadlift", category: "Legs", muscles: "Hamstrings, Glutes, Lower Back", tips: "Feel the hamstring stretch. Don't round your back." },
  { id: "leg-press", name: "Leg Press", category: "Legs", muscles: "Quads, Glutes", tips: "Load it up. Volume without spinal fatigue." },
  { id: "bulgarian-split", name: "Bulgarian Split Squat", category: "Legs", muscles: "Quads, Glutes", tips: "Fixes imbalances. Start doing these. Now." },
  { id: "leg-curl", name: "Leg Curl", category: "Legs", muscles: "Hamstrings", tips: "Squeeze at top, slow negative. Don't skip hamstrings." },
  { id: "calf-raises", name: "Calf Raises", category: "Legs", muscles: "Calves", tips: "Full stretch, pause at top. 15-20 rep range." },
  { id: "hip-thrust", name: "Hip Thrust", category: "Legs", muscles: "Glutes, Hamstrings", tips: "Pause at top. Best glute isolation." },
  { id: "leg-extension", name: "Leg Extension", category: "Legs", muscles: "Quads", tips: "Squeeze at top. Great burnout finisher." },
  { id: "hanging-leg-raise", name: "Hanging Leg Raise", category: "Core", muscles: "Abs, Hip Flexors", tips: "No swinging. Control it. Feel every rep." },
  { id: "cable-crunch", name: "Cable Crunch", category: "Core", muscles: "Abs", tips: "Your abs are a muscle. Train them heavy." },
  { id: "ab-wheel", name: "Ab Wheel Rollout", category: "Core", muscles: "Abs, Serratus, Core", tips: "Start from knees. Standing takes months." },
  { id: "plank", name: "Weighted Plank", category: "Core", muscles: "Core, Shoulders", tips: "Plate on your back. Squeeze everything." },
  { id: "pallof-press", name: "Pallof Press", category: "Core", muscles: "Core, Obliques", tips: "Anti-rotation. Builds real core stability." },
];

// ═══════════════════════════════════════════════════════════════════
// WORKOUT TEMPLATES — Programs I'd give my 120 lb self
// ═══════════════════════════════════════════════════════════════════
const TEMPLATES = [
  {
    id: "ppl", name: "Push / Pull / Legs", desc: "The classic 3-day split. What I ran going from 120 to 160.", tag: "Intermediate",
    days: [
      { name: "Push Day", exercises: [{ id: "bench-press", sets: 3, reps: "6-8" }, { id: "overhead-press", sets: 3, reps: "6-8" }, { id: "incline-bench", sets: 3, reps: "8-10" }, { id: "lateral-raises", sets: 3, reps: "12-15" }, { id: "close-grip-bench", sets: 3, reps: "8-10" }] },
      { name: "Pull Day", exercises: [{ id: "deadlift", sets: 3, reps: "3-5" }, { id: "barbell-row", sets: 3, reps: "6-8" }, { id: "pull-ups", sets: 3, reps: "6-10" }, { id: "face-pulls", sets: 3, reps: "15-20" }, { id: "barbell-curl", sets: 3, reps: "8-10" }] },
      { name: "Leg Day", exercises: [{ id: "squat", sets: 4, reps: "5-8" }, { id: "rdl", sets: 3, reps: "8-10" }, { id: "leg-press", sets: 3, reps: "10-12" }, { id: "leg-curl", sets: 3, reps: "10-12" }, { id: "calf-raises", sets: 4, reps: "15-20" }] },
    ],
  },
  {
    id: "ul", name: "Upper / Lower", desc: "4 days a week. More frequency per muscle. Great for putting on size fast.", tag: "Intermediate",
    days: [
      { name: "Upper A", exercises: [{ id: "bench-press", sets: 4, reps: "5-8" }, { id: "barbell-row", sets: 4, reps: "6-8" }, { id: "overhead-press", sets: 3, reps: "8-10" }, { id: "chin-ups", sets: 3, reps: "6-10" }, { id: "lateral-raises", sets: 3, reps: "12-15" }] },
      { name: "Lower A", exercises: [{ id: "squat", sets: 4, reps: "5-8" }, { id: "rdl", sets: 3, reps: "8-10" }, { id: "leg-press", sets: 3, reps: "10-12" }, { id: "leg-curl", sets: 3, reps: "10-12" }, { id: "calf-raises", sets: 4, reps: "15-20" }] },
      { name: "Upper B", exercises: [{ id: "incline-bench", sets: 4, reps: "8-10" }, { id: "db-row", sets: 4, reps: "8-10" }, { id: "db-shoulder-press", sets: 3, reps: "8-10" }, { id: "face-pulls", sets: 3, reps: "15-20" }, { id: "hammer-curl", sets: 3, reps: "10-12" }] },
      { name: "Lower B", exercises: [{ id: "front-squat", sets: 3, reps: "6-8" }, { id: "hip-thrust", sets: 3, reps: "8-10" }, { id: "bulgarian-split", sets: 3, reps: "8-10" }, { id: "leg-extension", sets: 3, reps: "12-15" }, { id: "calf-raises", sets: 4, reps: "15-20" }] },
    ],
  },
  {
    id: "fb", name: "Full Body 3x", desc: "3 days a week. Perfect if you're just starting. Compounds only.", tag: "Beginner",
    days: [
      { name: "Day A", exercises: [{ id: "squat", sets: 3, reps: "5-8" }, { id: "bench-press", sets: 3, reps: "6-8" }, { id: "barbell-row", sets: 3, reps: "6-8" }, { id: "face-pulls", sets: 2, reps: "15-20" }] },
      { name: "Day B", exercises: [{ id: "deadlift", sets: 3, reps: "3-5" }, { id: "overhead-press", sets: 3, reps: "6-8" }, { id: "chin-ups", sets: 3, reps: "6-10" }, { id: "lateral-raises", sets: 2, reps: "12-15" }] },
      { name: "Day C", exercises: [{ id: "front-squat", sets: 3, reps: "6-8" }, { id: "incline-bench", sets: 3, reps: "8-10" }, { id: "cable-rows", sets: 3, reps: "8-10" }, { id: "hammer-curl", sets: 2, reps: "10-12" }] },
    ],
  },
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
const save = (key, val) => { try { localStorage.setItem(`gcf_${key}`, JSON.stringify(val)); } catch {} };
const load = (key, fb) => { try { const v = localStorage.getItem(`gcf_${key}`); return v ? JSON.parse(v) : fb; } catch { return fb; } };

// ═══════════════════════════════════════════════════════════════════
// CONFETTI + PR CELEBRATION
// ═══════════════════════════════════════════════════════════════════
function Confetti() {
  const particles = useMemo(() => Array.from({ length: 40 }, (_, i) => ({
    left: Math.random() * 100, delay: Math.random() * 0.5, dur: 1.5 + Math.random(),
    color: ["#f97316", "#fbbf24", "#4ade80", "#60a5fa", "#f472b6", "#a78bfa"][i % 6],
    size: 4 + Math.random() * 6,
  })), []);
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 100, overflow: "hidden" }}>
      {particles.map((p, i) => (
        <div key={i} style={{ position: "absolute", left: `${p.left}%`, top: -10, width: p.size, height: p.size, borderRadius: p.size > 7 ? 0 : "50%",
          background: p.color, animation: `gcf-fall ${p.dur}s ${p.delay}s ease-in forwards` }} />
      ))}
      <style>{`@keyframes gcf-fall { 0% { transform: translateY(0) rotate(0deg); opacity: 1; } 100% { transform: translateY(100vh) rotate(720deg); opacity: 0; } }`}</style>
    </div>
  );
}

function PRCelebration({ prs, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return (
    <>
      <Confetti />
      <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 99, animation: "gcf-fade 0.3s" }} onClick={onClose}>
        <div style={{ textAlign: "center", padding: 32, animation: "gcf-scale 0.3s" }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>&#127942;</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#fbbf24", marginBottom: 8 }}>NEW PR</div>
          {prs.map((pr, i) => (
            <div key={i} style={{ fontSize: 16, color: "#fff", marginBottom: 4 }}>
              {pr.name}: {pr.weight} x {pr.reps} <span style={{ color: "#f97316" }}>({pr.est1rm} e1RM)</span>
            </div>
          ))}
          <div style={{ fontSize: 13, color: "#666", marginTop: 12 }}>Damn. Keep going.</div>
        </div>
      </div>
      <style>{`@keyframes gcf-fade { from { opacity: 0 } to { opacity: 1 } } @keyframes gcf-scale { from { transform: scale(0.8); opacity: 0 } to { transform: scale(1); opacity: 1 } }`}</style>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════
// WORKOUT COMPLETE MODAL
// ═══════════════════════════════════════════════════════════════════
function WorkoutComplete({ workout, onClose }) {
  const totalSets = workout.exercises.reduce((a, e) => a + e.sets.filter(s => s.done).length, 0);
  const totalVol = workout.exercises.reduce((a, e) => a + e.sets.filter(s => s.done).reduce((b, s) => b + s.weight * s.reps, 0), 0);
  const summary = `${workout.name}\n${fmtDuration(workout.duration)} | ${workout.exercises.length} exercises | ${totalSets} sets\nVolume: ${totalVol.toLocaleString()} lbs\n\nLogged with GunnercFit Tracker`;

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 90, padding: 20 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#1a1a1a", borderRadius: 16, border: "1px solid #2a2a2a", padding: 24, maxWidth: 340, width: "100%", textAlign: "center", animation: "gcf-scale 0.3s" }}>
        <div style={{ width: 52, height: 52, borderRadius: 14, background: "#166534", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
          <Check size={26} color="#4ade80" />
        </div>
        <div style={{ fontSize: 19, fontWeight: 800, marginBottom: 4 }}>Workout done.</div>
        <div style={{ fontSize: 13, color: "#888", marginBottom: 18 }}>That's how you get bigger.</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 18 }}>
          {[{ l: "Duration", v: fmtDuration(workout.duration) }, { l: "Sets", v: totalSets }, { l: "Volume", v: totalVol > 1000 ? `${(totalVol / 1000).toFixed(1)}k` : totalVol }].map((s, i) => (
            <div key={i} style={{ background: "#111", borderRadius: 8, padding: "8px 6px" }}>
              <div style={{ fontSize: 9, color: "#555", marginBottom: 1 }}>{s.l}</div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{s.v}</div>
            </div>
          ))}
        </div>
        <button onClick={() => navigator.clipboard?.writeText(summary)}
          style={{ width: "100%", padding: "9px 14px", background: "#222", border: "1px solid #333", borderRadius: 8, color: "#bbb", cursor: "pointer", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, marginBottom: 8 }}>
          <Copy size={13} /> Copy summary
        </button>
        <button onClick={onClose}
          style={{ width: "100%", padding: "11px 14px", background: "#f97316", border: "none", borderRadius: 8, color: "#000", cursor: "pointer", fontSize: 13, fontWeight: 700 }}>
          Done
        </button>
        <div style={{ fontSize: 11, color: "#333", marginTop: 10 }}>Now go eat. Seriously.</div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// LANDING PAGE
// ═══════════════════════════════════════════════════════════════════
function LandingPage({ onAccess }) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.includes("@")) return;
    setSubmitting(true);
    if (CONFIG.emailFormAction) { try { await fetch(CONFIG.emailFormAction, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }), mode: "no-cors" }); } catch {} }
    save("access", true); save("email", email); onAccess();
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(180deg, #0a0a0a 0%, #1a0a00 50%, #0a0a0a 100%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 20, textAlign: "center" }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ width: 56, height: 56, borderRadius: 14, background: "#f97316", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", boxShadow: "0 0 40px #f9731644" }}>
          <Flame size={28} color="#000" />
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: -1, marginBottom: 2 }}>GUNNERCFIT</h1>
        <p style={{ fontSize: 10, color: "#555", letterSpacing: 2, fontWeight: 600 }}>WORKOUT TRACKER</p>
      </div>
      <div style={{ maxWidth: 380, marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.3, marginBottom: 8 }}>I was 120 lbs. I built the tracker I wish I had.</h2>
        <p style={{ fontSize: 13, color: "#999", lineHeight: 1.6 }}>Log workouts. Track PRs. Watch yourself get stronger. Free. No ads. Built by someone who knows what it's like to be the skinny guy.</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, maxWidth: 360, marginBottom: 24, width: "100%" }}>
        {[{ icon: <Dumbbell size={15} />, t: "30+ exercises" }, { icon: <TrendingUp size={15} />, t: "Progress charts" }, { icon: <Trophy size={15} />, t: "PR tracking" }, { icon: <Timer size={15} />, t: "Rest timer" }, { icon: <Calendar size={15} />, t: "Workout programs" }, { icon: <Scale size={15} />, t: "Body weight log" }].map((f, i) => (
          <div key={i} style={{ background: "#ffffff08", border: "1px solid #ffffff10", borderRadius: 10, padding: "10px 10px", display: "flex", alignItems: "center", gap: 7 }}>
            <div style={{ color: "#f97316", flexShrink: 0 }}>{f.icon}</div>
            <span style={{ fontSize: 11, color: "#ccc", fontWeight: 500 }}>{f.t}</span>
          </div>
        ))}
      </div>
      {CONFIG.emailFormAction ? (
        <form onSubmit={handleSubmit} style={{ width: "100%", maxWidth: 360, marginBottom: 10 }}>
          <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
            <div style={{ position: "relative", flex: 1 }}>
              <Mail size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#555" }} />
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email" required
                style={{ width: "100%", padding: "12px 12px 12px 36px", background: "#111", border: "1px solid #333", borderRadius: 10, color: "#fff", fontSize: 14, outline: "none" }} />
            </div>
            <button type="submit" disabled={submitting}
              style={{ padding: "12px 20px", background: "#f97316", color: "#000", border: "none", borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, whiteSpace: "nowrap", opacity: submitting ? 0.6 : 1 }}>
              {submitting ? "..." : <>Get In <ArrowRight size={14} /></>}
            </button>
          </div>
          <p style={{ fontSize: 10, color: "#555" }}>Free forever. No spam. Just gains.</p>
        </form>
      ) : (
        <button onClick={() => { save("access", true); onAccess(); }}
          style={{ padding: "14px 34px", background: "#f97316", color: "#000", border: "none", borderRadius: 12, fontWeight: 700, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", gap: 7, marginBottom: 10, boxShadow: "0 0 30px #f9731633" }}>
          <Play size={16} /> Start Tracking
        </button>
      )}
      <p style={{ fontSize: 11, color: "#444", marginTop: 4 }}>Built by <a href={CONFIG.instagram} target="_blank" rel="noopener" style={{ color: "#f97316", textDecoration: "none" }}>@gunnercfit</a></p>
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
  const [bodyWeights, setBodyWeights] = useState(() => load("bodyweights", []));
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [rest, setRest] = useState(0);
  const [resting, setResting] = useState(false);
  const [progExercise, setProgExercise] = useState("bench-press");
  const [progMode, setProgMode] = useState("strength");
  const [expandedWorkout, setExpandedWorkout] = useState(null);
  const [showExPicker, setShowExPicker] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [showPR, setShowPR] = useState(null);
  const [showComplete, setShowComplete] = useState(null);
  const [newWeight, setNewWeight] = useState("");
  const timerRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => { save("workouts", workouts); }, [workouts]);
  useEffect(() => { save("current", current); }, [current]);
  useEffect(() => { save("bodyweights", bodyWeights); }, [bodyWeights]);

  useEffect(() => {
    if (resting && rest > 0) { timerRef.current = setTimeout(() => setRest(r => r - 1), 1000); }
    else if (rest === 0 && resting) setResting(false);
    return () => clearTimeout(timerRef.current);
  }, [resting, rest]);

  if (!hasAccess) return <LandingPage onAccess={() => setHasAccess(true)} />;

  const startRest = (s) => { setRest(s); setResting(true); };
  const stopRest = () => { setRest(0); setResting(false); };

  // Last time data
  const getLastTime = (exerciseId) => {
    for (const w of workouts) { const ex = w.exercises.find(e => e.exerciseId === exerciseId); if (ex) return ex.sets.filter(s => s.weight > 0 && s.reps > 0); }
    return null;
  };

  // Streak
  const getStreak = () => {
    if (!workouts.length) return 0;
    const getWk = d => { const dt = new Date(d); dt.setDate(dt.getDate() - dt.getDay()); return `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`; };
    const weeks = new Set(workouts.map(w => getWk(w.date)));
    let streak = 0, check = new Date();
    for (let i = 0; i < 52; i++) { const k = getWk(check); if (weeks.has(k)) { streak++; check.setDate(check.getDate() - 7); } else if (i === 0) { check.setDate(check.getDate() - 7); } else break; }
    return streak;
  };

  // PRs
  const getExistingPRs = useCallback(() => {
    const prs = {};
    workouts.forEach(w => w.exercises.forEach(ex => ex.sets.forEach(s => {
      if (s.weight > 0 && s.reps > 0) { const e = calc1RM(s.weight, s.reps); if (!prs[ex.exerciseId] || e > prs[ex.exerciseId].est1rm) prs[ex.exerciseId] = { exerciseId: ex.exerciseId, exerciseName: ex.exerciseName, weight: s.weight, reps: s.reps, est1rm: e, date: w.date }; }
    })));
    return prs;
  }, [workouts]);
  const getPRsList = useCallback(() => Object.values(getExistingPRs()).sort((a, b) => b.est1rm - a.est1rm), [getExistingPRs]);

  // Progress
  const getProgress = useCallback((exId) => {
    const data = [];
    [...workouts].reverse().forEach(w => w.exercises.forEach(ex => {
      if (ex.exerciseId === exId) { let best = null, vol = 0; ex.sets.forEach(s => { if (s.weight > 0 && s.reps > 0) { vol += s.weight * s.reps; const e = calc1RM(s.weight, s.reps); if (!best || e > best.est1rm) best = { est1rm: e, weight: s.weight, reps: s.reps }; } }); if (best) data.push({ date: new Date(w.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }), est1rm: best.est1rm, weight: best.weight, volume: vol }); }
    }));
    return data;
  }, [workouts]);

  // Workout CRUD
  const startWorkout = (name) => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    setCurrent({ id: Date.now(), date: new Date().toISOString(), name: name || `${days[new Date().getDay()]} Workout`, exercises: [], notes: "", startTime: Date.now() });
    setShowTemplates(false); setSelectedTemplate(null);
  };

  const loadTemplate = (tmpl, dayIdx) => {
    const day = tmpl.days[dayIdx];
    const exs = day.exercises.map(te => ({ exerciseId: te.id, exerciseName: EXERCISES.find(e => e.id === te.id)?.name || te.id, sets: Array.from({ length: te.sets }, () => ({ weight: 0, reps: 0, done: false })), templateReps: te.reps }));
    setCurrent({ id: Date.now(), date: new Date().toISOString(), name: day.name, exercises: exs, notes: "", startTime: Date.now() });
    setShowTemplates(false); setSelectedTemplate(null);
  };

  const addExercise = (ex) => { setCurrent(w => ({ ...w, exercises: [...w.exercises, { exerciseId: ex.id, exerciseName: ex.name, sets: [{ weight: 0, reps: 0, done: false }] }] })); setShowExPicker(false); setSearch(""); };
  const addSet = (ei) => { setCurrent(w => { const exs = [...w.exercises]; const l = exs[ei].sets[exs[ei].sets.length - 1]; exs[ei] = { ...exs[ei], sets: [...exs[ei].sets, { weight: l.weight, reps: l.reps, done: false }] }; return { ...w, exercises: exs }; }); };
  const updateSet = (ei, si, f, v) => { setCurrent(w => { const exs = [...w.exercises]; const sets = [...exs[ei].sets]; sets[si] = { ...sets[si], [f]: f === "done" ? v : Number(v) || 0 }; exs[ei] = { ...exs[ei], sets }; return { ...w, exercises: exs }; }); };
  const removeSet = (ei, si) => { setCurrent(w => { const exs = [...w.exercises]; exs[ei] = { ...exs[ei], sets: exs[ei].sets.filter((_, i) => i !== si) }; return { ...w, exercises: exs.filter(e => e.sets.length > 0) }; }); };
  const removeExercise = (ei) => setCurrent(w => ({ ...w, exercises: w.exercises.filter((_, i) => i !== ei) }));

  const finishWorkout = () => {
    const dur = Math.max(1, Math.round((Date.now() - current.startTime) / 60000));
    const done = { ...current, duration: dur };
    const oldPRs = getExistingPRs();
    const newPRs = [];
    done.exercises.forEach(ex => ex.sets.forEach(s => {
      if (s.weight > 0 && s.reps > 0 && s.done) { const e = calc1RM(s.weight, s.reps); if (!oldPRs[ex.exerciseId] || e > oldPRs[ex.exerciseId].est1rm) newPRs.push({ name: ex.exerciseName, weight: s.weight, reps: s.reps, est1rm: e }); }
    }));
    setWorkouts(w => [done, ...w]);
    setCurrent(null);
    if (newPRs.length) { setShowPR(newPRs); setTimeout(() => setShowComplete(done), 3500); }
    else setShowComplete(done);
  };

  const cancelWorkout = () => { if (confirm("Discard this workout?")) setCurrent(null); };
  const deleteWorkout = (id) => setWorkouts(w => w.filter(x => x.id !== id));

  // Body weight
  const addBodyWeight = () => { const w = parseFloat(newWeight); if (!w || w < 50 || w > 500) return; setBodyWeights(bw => [{ weight: w, date: new Date().toISOString() }, ...bw]); setNewWeight(""); };

  // Export/Import
  const exportData = () => { const b = new Blob([JSON.stringify({ workouts, bodyWeights, v: 2 }, null, 2)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "gunnercfit-data.json"; a.click(); };
  const importData = (e) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = ev => { try { const d = JSON.parse(ev.target.result); if (d.workouts) setWorkouts(d.workouts); if (d.bodyWeights) setBodyWeights(d.bodyWeights); } catch { alert("Invalid file"); } }; r.readAsText(f); };

  // Computed
  const filtered = EXERCISES.filter(ex => (ex.name.toLowerCase().includes(search.toLowerCase()) || ex.muscles.toLowerCase().includes(search.toLowerCase())) && (catFilter === "All" || ex.category === catFilter));
  const totalSets = current ? current.exercises.reduce((a, e) => a + e.sets.filter(s => s.done).length, 0) : 0;
  const totalVolume = current ? current.exercises.reduce((a, e) => a + e.sets.filter(s => s.done).reduce((b, s) => b + s.weight * s.reps, 0), 0) : 0;
  const loggedExercises = [...new Set(workouts.flatMap(w => w.exercises.map(e => e.exerciseId)))];
  const streak = getStreak();
  const bwData = [...bodyWeights].reverse().map(bw => ({ date: new Date(bw.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }), weight: bw.weight }));

  // Styles
  const A = "#f97316";
  const card = { background: "#1a1a1a", borderRadius: 12, border: "1px solid #2a2a2a", padding: 14 };
  const cardSm = { ...card, padding: 10 };
  const btnP = { background: A, color: "#000", border: "none", borderRadius: 8, padding: "10px 18px", fontWeight: 700, cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 5, justifyContent: "center" };
  const btnG = { background: "transparent", border: "1px solid #2a2a2a", color: "#999", borderRadius: 8, padding: "7px 12px", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 4 };
  const inp = { background: "#111", border: "1px solid #2a2a2a", borderRadius: 8, color: "#fff", padding: "8px 12px", fontSize: 13, width: "100%", outline: "none" };
  const numI = { ...inp, textAlign: "center", padding: "7px 4px" };
  const badge = c => ({ background: c + "22", color: c, borderRadius: 16, padding: "2px 8px", fontSize: 10, fontWeight: 600 });
  const tabs = [{ id: "log", icon: <Dumbbell size={15} />, l: "Log" }, { id: "history", icon: <History size={15} />, l: "History" }, { id: "progress", icon: <TrendingUp size={15} />, l: "Progress" }, { id: "prs", icon: <Trophy size={15} />, l: "PRs" }, { id: "exercises", icon: <BookOpen size={15} />, l: "Library" }];

  return (
    <div style={{ background: "linear-gradient(180deg, #0a0a0a 0%, #111 100%)", minHeight: "100vh", color: "#f5f5f5" }}>
      {showPR && <PRCelebration prs={showPR} onClose={() => setShowPR(null)} />}
      {showComplete && <WorkoutComplete workout={showComplete} onClose={() => setShowComplete(null)} />}

      {/* Header */}
      <div style={{ padding: "12px 16px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <div style={{ background: A, borderRadius: 7, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center" }}><Flame size={14} color="#000" /></div>
          <div><div style={{ fontSize: 13, fontWeight: 800, letterSpacing: -0.5 }}>GUNNERCFIT</div><div style={{ fontSize: 8, color: "#444", fontWeight: 500, letterSpacing: 1 }}>WORKOUT TRACKER</div></div>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          <button onClick={exportData} style={btnG}><Download size={12} /></button>
          <button onClick={() => fileRef.current?.click()} style={btnG}><Upload size={12} /></button>
          <input ref={fileRef} type="file" accept=".json" onChange={importData} style={{ display: "none" }} />
        </div>
      </div>

      {resting && (
        <div style={{ margin: "8px 16px 0", background: "linear-gradient(135deg, #7c2d12, #c2410c)", borderRadius: 10, padding: "9px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}><Timer size={16} /><span style={{ fontWeight: 700, fontSize: 19, fontVariantNumeric: "tabular-nums" }}>{fmtTime(rest)}</span><span style={{ color: "#fed7aa", fontSize: 11 }}>rest</span></div>
          <button onClick={stopRest} style={{ background: "rgba(0,0,0,0.3)", border: "none", color: "#fff", borderRadius: 6, padding: "4px 11px", cursor: "pointer", fontSize: 11, fontWeight: 600 }}>Skip</button>
        </div>
      )}

      <div style={{ padding: "12px 16px 96px" }}>
        {/* LOG - Home */}
        {tab === "log" && !current && !showTemplates && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 32, gap: 14 }}>
            {streak > 0 && <div style={{ display: "flex", alignItems: "center", gap: 5, background: "#f9731615", border: "1px solid #f9731633", borderRadius: 16, padding: "5px 12px" }}><Flame size={13} color={A} /><span style={{ fontSize: 12, fontWeight: 700, color: A }}>{streak} week streak</span></div>}
            <div style={{ width: 60, height: 60, borderRadius: 14, background: "#1a1a1a", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #2a2a2a" }}><Dumbbell size={26} color={A} /></div>
            <div style={{ textAlign: "center" }}><div style={{ fontSize: 19, fontWeight: 800, marginBottom: 3 }}>Time to train.</div><div style={{ color: "#555", fontSize: 12 }}>Start empty or pick a program.</div></div>
            <div style={{ display: "flex", gap: 8, width: "100%", maxWidth: 300 }}>
              <button onClick={() => startWorkout()} style={{ ...btnP, flex: 1, padding: "12px 14px", borderRadius: 10 }}><Play size={15} /> Empty</button>
              <button onClick={() => setShowTemplates(true)} style={{ ...btnP, flex: 1, padding: "12px 14px", borderRadius: 10, background: "#1a1a1a", color: A, border: `1px solid ${A}44` }}><BookOpen size={15} /> Program</button>
            </div>
            {workouts.length > 0 && <div style={{ color: "#333", fontSize: 11 }}>{workouts.length} workout{workouts.length !== 1 ? "s" : ""} logged</div>}
          </div>
        )}

        {/* LOG - Templates */}
        {tab === "log" && !current && showTemplates && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ fontSize: 17, fontWeight: 800 }}>Programs</div>
              <button onClick={() => { setShowTemplates(false); setSelectedTemplate(null); }} style={{ background: "none", border: "none", color: "#444", cursor: "pointer" }}><X size={17} /></button>
            </div>
            <div style={{ fontSize: 12, color: "#555", marginBottom: 12 }}>What I'd tell my 120 lb self to run. Tap a day to load it.</div>
            {TEMPLATES.map(t => (
              <div key={t.id} style={{ ...card, marginBottom: 8 }}>
                <div style={{ cursor: "pointer" }} onClick={() => setSelectedTemplate(selectedTemplate === t.id ? null : t.id)}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div><div style={{ fontWeight: 700, fontSize: 14 }}>{t.name}</div><div style={{ fontSize: 11, color: "#777", marginTop: 2 }}>{t.desc}</div></div>
                    <span style={badge(t.tag === "Beginner" ? "#4ade80" : A)}>{t.tag}</span>
                  </div>
                </div>
                {selectedTemplate === t.id && (
                  <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid #222" }}>
                    {t.days.map((day, di) => (
                      <button key={di} onClick={() => loadTemplate(t, di)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", background: "#111", border: "1px solid #1a1a1a", borderRadius: 8, padding: "9px 10px", marginBottom: 5, cursor: "pointer", color: "#ccc", textAlign: "left" }}>
                        <div><div style={{ fontWeight: 600, fontSize: 12 }}>{day.name}</div><div style={{ fontSize: 10, color: "#555" }}>{day.exercises.length} exercises</div></div>
                        <Play size={13} color={A} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* LOG - Active */}
        {tab === "log" && current && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, gap: 6 }}>
              <input value={current.name} onChange={e => setCurrent(w => ({ ...w, name: e.target.value }))} style={{ ...inp, fontSize: 16, fontWeight: 700, background: "transparent", border: "none", padding: 0, flex: 1 }} />
              <div style={{ display: "flex", gap: 4 }}>
                <button onClick={cancelWorkout} style={{ ...btnG, padding: "6px 9px", color: "#444" }}><X size={14} /></button>
                <button onClick={finishWorkout} style={{ ...btnP, padding: "6px 13px" }}><Check size={14} /> Done</button>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 12 }}>
              {[{ i: <Clock size={12} color={A} />, l: "Time", v: fmtDuration(Math.round((Date.now() - current.startTime) / 60000)) }, { i: <Target size={12} color={A} />, l: "Sets", v: totalSets }, { i: <Zap size={12} color={A} />, l: "Volume", v: totalVolume > 1000 ? `${(totalVolume / 1000).toFixed(1)}k` : `${totalVolume}` }].map((s, i) => (
                <div key={i} style={cardSm}><div style={{ display: "flex", alignItems: "center", gap: 3, marginBottom: 1 }}>{s.i}<span style={{ fontSize: 9, color: "#444" }}>{s.l}</span></div><div style={{ fontSize: 15, fontWeight: 700 }}>{s.v}</div></div>
              ))}
            </div>
            {current.exercises.map((ex, ei) => {
              const lt = getLastTime(ex.exerciseId);
              return (
                <div key={ei} style={{ ...card, marginBottom: 7 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{ex.exerciseName}</div>
                    <button onClick={() => removeExercise(ei)} style={{ background: "none", border: "none", color: "#333", cursor: "pointer", padding: 3 }}><Trash2 size={12} /></button>
                  </div>
                  {lt && <div style={{ fontSize: 10, color: "#444", marginBottom: 6, display: "flex", alignItems: "center", gap: 3 }}><RotateCcw size={9} /> Last: {lt.slice(0, 3).map(s => `${s.weight}x${s.reps}`).join(", ")}</div>}
                  {ex.templateReps && <div style={{ fontSize: 10, color: A, marginBottom: 6, fontWeight: 600 }}>Target: {ex.templateReps} reps</div>}
                  <div style={{ display: "grid", gridTemplateColumns: "26px 1fr 1fr 30px 30px", gap: 4, alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontSize: 8, color: "#333", textAlign: "center" }}>SET</span><span style={{ fontSize: 8, color: "#333", textAlign: "center" }}>LBS</span><span style={{ fontSize: 8, color: "#333", textAlign: "center" }}>REPS</span><span /><span />
                  </div>
                  {ex.sets.map((s, si) => (
                    <div key={si} style={{ display: "grid", gridTemplateColumns: "26px 1fr 1fr 30px 30px", gap: 4, alignItems: "center", marginBottom: 4 }}>
                      <span style={{ fontSize: 11, color: "#333", textAlign: "center", fontWeight: 600 }}>{si + 1}</span>
                      <input type="number" inputMode="numeric" value={s.weight || ""} placeholder="0" onChange={e => updateSet(ei, si, "weight", e.target.value)} style={{ ...numI }} />
                      <input type="number" inputMode="numeric" value={s.reps || ""} placeholder="0" onChange={e => updateSet(ei, si, "reps", e.target.value)} style={{ ...numI }} />
                      <button onClick={() => { updateSet(ei, si, "done", !s.done); if (!s.done) startRest(90); }}
                        style={{ width: 28, height: 28, borderRadius: 6, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", background: s.done ? "#166534" : "#1a1a1a", color: s.done ? "#4ade80" : "#333", transition: "all 0.15s" }}><Check size={14} /></button>
                      <button onClick={() => removeSet(ei, si)} style={{ width: 28, height: 28, borderRadius: 6, border: "none", background: "#1c1111", color: "#7f1d1d", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><X size={12} /></button>
                    </div>
                  ))}
                  <button onClick={() => addSet(ei)} style={{ ...btnG, width: "100%", marginTop: 2, justifyContent: "center", fontSize: 10, padding: "5px 8px" }}><Plus size={12} /> Add Set</button>
                </div>
              );
            })}
            {!showExPicker ? (
              <button onClick={() => setShowExPicker(true)} style={{ ...btnP, width: "100%", marginTop: 3, background: "#1a1a1a", color: A, border: `1px solid ${A}33` }}><Plus size={14} /> Add Exercise</button>
            ) : (
              <div style={{ ...card, marginTop: 3 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 12 }}>Add Exercise</span>
                  <button onClick={() => { setShowExPicker(false); setSearch(""); setCatFilter("All"); }} style={{ background: "none", border: "none", color: "#444", cursor: "pointer" }}><X size={14} /></button>
                </div>
                <div style={{ position: "relative", marginBottom: 5 }}><Search size={12} style={{ position: "absolute", left: 9, top: 9, color: "#444" }} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." style={{ ...inp, paddingLeft: 28, fontSize: 12 }} autoFocus /></div>
                <div style={{ display: "flex", gap: 4, marginBottom: 5, flexWrap: "wrap" }}>{CATEGORIES.map(c => <button key={c} onClick={() => setCatFilter(c)} style={{ padding: "3px 8px", borderRadius: 12, border: "none", cursor: "pointer", fontSize: 10, fontWeight: 600, background: catFilter === c ? A : "#1a1a1a", color: catFilter === c ? "#000" : "#666" }}>{c}</button>)}</div>
                <div style={{ maxHeight: 190, overflowY: "auto" }}>{filtered.map(ex => (
                  <button key={ex.id} onClick={() => addExercise(ex)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", background: "transparent", border: "none", borderBottom: "1px solid #111", padding: "7px 2px", cursor: "pointer", color: "#ccc", textAlign: "left" }}>
                    <div><div style={{ fontWeight: 600, fontSize: 12 }}>{ex.name}</div><div style={{ fontSize: 9, color: "#444" }}>{ex.muscles}</div></div><ChevronRight size={12} color="#333" />
                  </button>
                ))}</div>
              </div>
            )}
            {current.exercises.length > 0 && !showExPicker && (
              <div style={{ display: "flex", gap: 4, marginTop: 8, justifyContent: "center" }}>
                <span style={{ fontSize: 9, color: "#333", display: "flex", alignItems: "center", gap: 3 }}><Timer size={10} /> Rest:</span>
                {REST_PRESETS.map(s => <button key={s} onClick={() => startRest(s)} style={{ padding: "3px 7px", borderRadius: 4, border: "none", cursor: "pointer", fontSize: 10, fontWeight: 600, background: "#1a1a1a", color: "#666" }}>{s}s</button>)}
              </div>
            )}
          </div>
        )}

        {/* HISTORY */}
        {tab === "history" && (
          <div>
            <div style={{ fontSize: 17, fontWeight: 800, marginBottom: 2 }}>History</div>
            <div style={{ fontSize: 11, color: "#555", marginBottom: 12 }}>{workouts.length} workout{workouts.length !== 1 ? "s" : ""} in the books</div>
            {workouts.length === 0 ? <div style={{ ...card, textAlign: "center", padding: 32, color: "#444" }}><History size={26} style={{ marginBottom: 8, opacity: 0.4 }} /><div>Nothing here yet. Go train.</div></div> : workouts.map(w => (
              <div key={w.id} style={{ ...card, marginBottom: 7, cursor: "pointer" }} onClick={() => setExpandedWorkout(expandedWorkout === w.id ? null : w.id)}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 13 }}>{w.name}</div><div style={{ fontSize: 10, color: "#444", marginTop: 1 }}>{fmtDate(w.date)} · {fmtDuration(w.duration)} · {w.exercises.length} exercise{w.exercises.length !== 1 ? "s" : ""}</div></div>
                  <ChevronDown size={13} color="#333" style={{ transform: expandedWorkout === w.id ? "rotate(180deg)" : "none", transition: "0.2s" }} />
                </div>
                {expandedWorkout === w.id && (
                  <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid #1a1a1a" }}>
                    {w.exercises.map((ex, i) => <div key={i} style={{ marginBottom: 6 }}><div style={{ fontWeight: 600, fontSize: 11, color: A, marginBottom: 2 }}>{ex.exerciseName}</div>{ex.sets.map((s, si) => <div key={si} style={{ fontSize: 11, color: "#777", paddingLeft: 8 }}>{s.weight} x {s.reps} {s.weight > 0 && s.reps > 0 && <span style={{ color: "#333" }}>· e1RM {calc1RM(s.weight, s.reps)}</span>}</div>)}</div>)}
                    <button onClick={e => { e.stopPropagation(); deleteWorkout(w.id); }} style={{ ...btnG, fontSize: 10, color: "#ef4444", borderColor: "#ef444422", marginTop: 3, padding: "4px 8px" }}><Trash2 size={10} /> Delete</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* PROGRESS */}
        {tab === "progress" && (
          <div>
            <div style={{ fontSize: 17, fontWeight: 800, marginBottom: 2 }}>Progress</div>
            <div style={{ fontSize: 11, color: "#555", marginBottom: 12 }}>This is where the work shows up</div>
            <div style={{ display: "flex", gap: 5, marginBottom: 12 }}>{[{ id: "strength", l: "Strength" }, { id: "bodyweight", l: "Body Weight" }].map(m => <button key={m.id} onClick={() => setProgMode(m.id)} style={{ padding: "6px 14px", borderRadius: 7, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 600, background: progMode === m.id ? A : "#1a1a1a", color: progMode === m.id ? "#000" : "#777" }}>{m.l}</button>)}</div>
            {progMode === "strength" && (loggedExercises.length === 0 ? <div style={{ ...card, textAlign: "center", padding: 32, color: "#444" }}><TrendingUp size={26} style={{ marginBottom: 8, opacity: 0.4 }} /><div>Log some workouts first.</div></div> : <>
              <select value={progExercise} onChange={e => setProgExercise(e.target.value)} style={{ ...inp, marginBottom: 12, cursor: "pointer" }}>{loggedExercises.map(id => { const ex = EXERCISES.find(e => e.id === id); return <option key={id} value={id}>{ex?.name || id}</option>; })}</select>
              <div style={{ ...card, marginBottom: 8 }}><div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Estimated 1RM</div>{getProgress(progExercise).length > 1 ? <ResponsiveContainer width="100%" height={160}><AreaChart data={getProgress(progExercise)}><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={A} stopOpacity={0.3} /><stop offset="95%" stopColor={A} stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" /><XAxis dataKey="date" tick={{ fill: "#444", fontSize: 9 }} stroke="#1a1a1a" /><YAxis tick={{ fill: "#444", fontSize: 9 }} stroke="#1a1a1a" unit=" lbs" /><Tooltip contentStyle={{ background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 8, fontSize: 11 }} /><Area type="monotone" dataKey="est1rm" stroke={A} strokeWidth={2} fill="url(#g1)" dot={{ fill: A, r: 3 }} name="Est 1RM" /></AreaChart></ResponsiveContainer> : <div style={{ textAlign: "center", padding: 12, color: "#333", fontSize: 11 }}>Need 2+ sessions</div>}</div>
              <div style={card}><div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Volume per session</div>{getProgress(progExercise).length > 1 ? <ResponsiveContainer width="100%" height={160}><BarChart data={getProgress(progExercise)}><CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" /><XAxis dataKey="date" tick={{ fill: "#444", fontSize: 9 }} stroke="#1a1a1a" /><YAxis tick={{ fill: "#444", fontSize: 9 }} stroke="#1a1a1a" /><Tooltip contentStyle={{ background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 8, fontSize: 11 }} /><Bar dataKey="volume" fill={A} radius={[3, 3, 0, 0]} name="Volume" /></BarChart></ResponsiveContainer> : <div style={{ textAlign: "center", padding: 12, color: "#333", fontSize: 11 }}>Need 2+ sessions</div>}</div>
            </>)}
            {progMode === "bodyweight" && <>
              <div style={{ ...card, marginBottom: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Log your weight</div>
                <div style={{ display: "flex", gap: 5 }}><input type="number" inputMode="decimal" value={newWeight} onChange={e => setNewWeight(e.target.value)} placeholder="lbs" style={{ ...inp, flex: 1, fontSize: 15, fontWeight: 600 }} /><button onClick={addBodyWeight} style={{ ...btnP, padding: "8px 16px" }}><Plus size={14} /> Log</button></div>
                {bodyWeights.length > 0 && <div style={{ marginTop: 8, display: "flex", gap: 10 }}>
                  <div><span style={{ fontSize: 9, color: "#444" }}>Current</span><div style={{ fontSize: 16, fontWeight: 700 }}>{bodyWeights[0].weight} lbs</div></div>
                  {bodyWeights.length > 1 && <div><span style={{ fontSize: 9, color: "#444" }}>Change</span><div style={{ fontSize: 16, fontWeight: 700, color: bodyWeights[0].weight >= bodyWeights[bodyWeights.length - 1].weight ? "#4ade80" : "#ef4444" }}>{bodyWeights[0].weight >= bodyWeights[bodyWeights.length - 1].weight ? "+" : ""}{(bodyWeights[0].weight - bodyWeights[bodyWeights.length - 1].weight).toFixed(1)} lbs</div></div>}
                </div>}
              </div>
              {bwData.length > 1 ? <div style={card}><div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Weight over time</div><ResponsiveContainer width="100%" height={170}><AreaChart data={bwData}><defs><linearGradient id="gbw" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#4ade80" stopOpacity={0.3} /><stop offset="95%" stopColor="#4ade80" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" /><XAxis dataKey="date" tick={{ fill: "#444", fontSize: 9 }} stroke="#1a1a1a" /><YAxis domain={["dataMin - 2", "dataMax + 2"]} tick={{ fill: "#444", fontSize: 9 }} stroke="#1a1a1a" unit=" lbs" /><Tooltip contentStyle={{ background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 8, fontSize: 11 }} /><Area type="monotone" dataKey="weight" stroke="#4ade80" strokeWidth={2} fill="url(#gbw)" dot={{ fill: "#4ade80", r: 3 }} name="Weight" /></AreaChart></ResponsiveContainer></div>
              : <div style={{ ...card, textAlign: "center", padding: 28, color: "#444" }}><Scale size={24} style={{ marginBottom: 8, opacity: 0.4 }} /><div style={{ fontSize: 12 }}>Log a few times to see the chart.</div><div style={{ fontSize: 10, color: "#333", marginTop: 3 }}>Same time every day. Morning, after bathroom, before food.</div></div>}
            </>}
          </div>
        )}

        {/* PRs */}
        {tab === "prs" && (
          <div>
            <div style={{ fontSize: 17, fontWeight: 800, marginBottom: 2 }}>Personal Records</div>
            <div style={{ fontSize: 11, color: "#555", marginBottom: 12 }}>Your all-time bests. Keep breaking them.</div>
            {getPRsList().length === 0 ? <div style={{ ...card, textAlign: "center", padding: 32, color: "#444" }}><Trophy size={26} style={{ marginBottom: 8, opacity: 0.4 }} /><div>No PRs yet. Go set some.</div></div> : <div style={{ display: "grid", gap: 5 }}>{getPRsList().map((pr, i) => (
              <div key={pr.exerciseId} style={{ ...card, display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 12, flexShrink: 0, background: i === 0 ? "#fbbf24" : i === 1 ? "#94a3b8" : i === 2 ? "#cd7f32" : "#1a1a1a", color: i < 3 ? "#000" : "#444" }}>{i < 3 ? <Award size={15} /> : i + 1}</div>
                <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 700, fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{pr.exerciseName}</div><div style={{ fontSize: 9, color: "#444" }}>{fmtDate(pr.date)}</div></div>
                <div style={{ textAlign: "right", flexShrink: 0 }}><div style={{ fontWeight: 800, fontSize: 15, color: A }}>{pr.est1rm} <span style={{ fontSize: 9, color: "#555", fontWeight: 500 }}>lbs</span></div><div style={{ fontSize: 9, color: "#444" }}>{pr.weight} x {pr.reps}</div></div>
              </div>
            ))}</div>}
          </div>
        )}

        {/* EXERCISES */}
        {tab === "exercises" && (
          <div>
            <div style={{ fontSize: 17, fontWeight: 800, marginBottom: 2 }}>Exercise Library</div>
            <div style={{ fontSize: 11, color: "#555", marginBottom: 12 }}>Compounds first. This is what actually builds mass.</div>
            <div style={{ position: "relative", marginBottom: 7 }}><Search size={12} style={{ position: "absolute", left: 9, top: 9, color: "#444" }} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search exercises or muscles..." style={{ ...inp, paddingLeft: 28, fontSize: 12 }} /></div>
            <div style={{ display: "flex", gap: 4, marginBottom: 10, flexWrap: "wrap" }}>{CATEGORIES.map(c => <button key={c} onClick={() => setCatFilter(c)} style={{ padding: "5px 11px", borderRadius: 14, border: "none", cursor: "pointer", fontSize: 10, fontWeight: 600, background: catFilter === c ? A : "#1a1a1a", color: catFilter === c ? "#000" : "#666" }}>{c}</button>)}</div>
            <div style={{ display: "grid", gap: 5 }}>{filtered.map(ex => (
              <div key={ex.id} style={card}><div style={{ fontWeight: 700, fontSize: 13, marginBottom: 3 }}>{ex.name}</div><div style={{ display: "flex", gap: 4, marginBottom: 4 }}><span style={badge(A)}>{ex.category}</span></div><div style={{ fontSize: 10, color: "#777", marginBottom: 2 }}><strong style={{ color: "#999" }}>Muscles:</strong> {ex.muscles}</div><div style={{ fontSize: 10, color: "#444", fontStyle: "italic" }}>{ex.tips}</div></div>
            ))}</div>
            <div style={{ textAlign: "center", marginTop: 16, padding: 10, color: "#222", fontSize: 9 }}>Built by <a href={CONFIG.instagram} target="_blank" rel="noopener" style={{ color: "#333", textDecoration: "none" }}>@gunnercfit</a></div>
          </div>
        )}
      </div>

      {/* Tab Bar */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "rgba(10,10,10,0.95)", borderTop: "1px solid #151515", display: "flex", justifyContent: "space-around", padding: "6px 0 max(8px, env(safe-area-inset-bottom))", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", zIndex: 50 }}>
        {tabs.map(t => <button key={t.id} onClick={() => { setTab(t.id); setShowExPicker(false); setShowTemplates(false); setSelectedTemplate(null); setSearch(""); setCatFilter("All"); }}
          style={{ background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 1, color: tab === t.id ? A : "#333", transition: "color 0.15s", padding: "2px 6px" }}>{t.icon}<span style={{ fontSize: 8, fontWeight: 600 }}>{t.l}</span></button>)}
      </div>
    </div>
  );
}
