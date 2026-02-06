import { useState, useEffect, useRef, useCallback } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Area, AreaChart
} from "recharts";
import {
  Dumbbell, History, TrendingUp, Trophy, BookOpen, Plus, Trash2,
  Play, Square, Timer, Download, Upload, Search, X, Check,
  Flame, ChevronRight, RotateCcw, Clock, Zap, Target, Award
} from "lucide-react";

// ─── Exercise Database (Hardgainer-Focused) ───────────────────────────
const EXERCISES = [
  { id: "bench-press", name: "Bench Press", category: "Push", muscles: "Chest, Triceps, Shoulders", tips: "Retract scapula, slight arch. THE upper body mass builder." },
  { id: "overhead-press", name: "Overhead Press", category: "Push", muscles: "Shoulders, Triceps", tips: "Brace core hard, press straight up. Builds boulder shoulders." },
  { id: "incline-bench", name: "Incline Bench Press", category: "Push", muscles: "Upper Chest, Shoulders", tips: "30-45° angle. Builds the upper chest shelf that shows in a t-shirt." },
  { id: "db-bench", name: "Dumbbell Bench Press", category: "Push", muscles: "Chest, Triceps", tips: "Greater ROM than barbell. Amazing for chest activation." },
  { id: "dips", name: "Weighted Dips", category: "Push", muscles: "Chest, Triceps, Shoulders", tips: "Lean forward for chest emphasis. Add weight when bodyweight gets easy." },
  { id: "close-grip-bench", name: "Close Grip Bench", category: "Push", muscles: "Triceps, Chest", tips: "Hands shoulder-width. Tricep mass builder for big arms." },
  { id: "lateral-raises", name: "Lateral Raises", category: "Push", muscles: "Side Delts", tips: "Light weight, high reps, slight lean. Builds width." },
  { id: "db-shoulder-press", name: "DB Shoulder Press", category: "Push", muscles: "Shoulders, Triceps", tips: "Seated or standing. Full range of motion." },
  { id: "deadlift", name: "Deadlift", category: "Pull", muscles: "Back, Hamstrings, Glutes, Traps", tips: "The king of mass builders. Brace hard, hinge at hips. Eat big, pull big." },
  { id: "barbell-row", name: "Barbell Row", category: "Pull", muscles: "Back, Biceps, Rear Delts", tips: "45° torso. Pull to lower chest. Builds back thickness." },
  { id: "pull-ups", name: "Pull-Ups / Weighted", category: "Pull", muscles: "Lats, Biceps, Forearms", tips: "Add weight when you hit 10+. Best lat builder period." },
  { id: "chin-ups", name: "Chin-Ups / Weighted", category: "Pull", muscles: "Lats, Biceps", tips: "Underhand grip. Hits biceps AND back. Hardgainer's best friend." },
  { id: "cable-rows", name: "Seated Cable Row", category: "Pull", muscles: "Back, Biceps", tips: "Squeeze at contraction. Slow negatives. Feel the back work." },
  { id: "face-pulls", name: "Face Pulls", category: "Pull", muscles: "Rear Delts, Rotator Cuff", tips: "Non-negotiable for shoulder health and posture. Do these every session." },
  { id: "barbell-curl", name: "Barbell Curl", category: "Pull", muscles: "Biceps", tips: "Strict form > heavy weight. No swinging. Feel every rep." },
  { id: "hammer-curl", name: "Hammer Curl", category: "Pull", muscles: "Biceps, Brachialis, Forearms", tips: "Builds arm thickness. Neutral grip targets the brachialis." },
  { id: "db-row", name: "Dumbbell Row", category: "Pull", muscles: "Back, Biceps", tips: "Big stretch at bottom, hard squeeze at top. Go heavy." },
  { id: "lat-pulldown", name: "Lat Pulldown", category: "Pull", muscles: "Lats, Biceps", tips: "Pull to upper chest. Great for building pull-up strength." },
  { id: "squat", name: "Barbell Squat", category: "Legs", muscles: "Quads, Glutes, Core", tips: "The foundation of every program. Parallel or below. This builds EVERYTHING." },
  { id: "front-squat", name: "Front Squat", category: "Legs", muscles: "Quads, Core", tips: "More quad-dominant. Keeps torso upright. Brutal but effective." },
  { id: "rdl", name: "Romanian Deadlift", category: "Legs", muscles: "Hamstrings, Glutes, Lower Back", tips: "Feel the stretch in hamstrings. Don't round your back." },
  { id: "leg-press", name: "Leg Press", category: "Legs", muscles: "Quads, Glutes", tips: "Load it up. Great for volume without spinal fatigue." },
  { id: "bulgarian-split", name: "Bulgarian Split Squat", category: "Legs", muscles: "Quads, Glutes", tips: "Fixes imbalances. If you're not doing these, start now." },
  { id: "leg-curl", name: "Leg Curl", category: "Legs", muscles: "Hamstrings", tips: "Squeeze at top, slow negative. Don't neglect hamstrings." },
  { id: "calf-raises", name: "Calf Raises", category: "Legs", muscles: "Calves", tips: "Full stretch at bottom, pause at top. 15-20 rep range." },
  { id: "hip-thrust", name: "Hip Thrust", category: "Legs", muscles: "Glutes, Hamstrings", tips: "Pause at top. Best glute isolation movement." },
  { id: "hanging-leg-raise", name: "Hanging Leg Raise", category: "Core", muscles: "Abs, Hip Flexors", tips: "No swinging. Control the movement. Feel every rep." },
  { id: "cable-crunch", name: "Cable Crunch", category: "Core", muscles: "Abs", tips: "Progressive overload your abs. They're a muscle — train them heavy." },
  { id: "ab-wheel", name: "Ab Wheel Rollout", category: "Core", muscles: "Abs, Serratus, Core", tips: "Start from knees. Progress to standing over months." },
  { id: "plank", name: "Weighted Plank", category: "Core", muscles: "Core, Shoulders", tips: "Add a plate on your back. Squeeze everything tight." },
];

const CATEGORIES = ["All", "Push", "Pull", "Legs", "Core"];
const REST_PRESETS = [60, 90, 120, 180];

// ─── Helpers ──────────────────────────────────────────────────────────
const calc1RM = (w, r) => (r <= 0 || w <= 0) ? 0 : r === 1 ? w : Math.round(w * (1 + r / 30));

const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const fmtDuration = (m) => m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`;

const SAMPLE_WORKOUTS = [
  {
    id: 1, date: new Date(Date.now() - 86400000 * 14).toISOString(), name: "Push Day", duration: 52,
    exercises: [
      { exerciseId: "bench-press", exerciseName: "Bench Press", sets: [{ weight: 135, reps: 8, done: true }, { weight: 155, reps: 6, done: true }, { weight: 155, reps: 5, done: true }] },
      { exerciseId: "overhead-press", exerciseName: "Overhead Press", sets: [{ weight: 95, reps: 8, done: true }, { weight: 95, reps: 7, done: true }] },
      { exerciseId: "dips", exerciseName: "Weighted Dips", sets: [{ weight: 25, reps: 10, done: true }, { weight: 25, reps: 8, done: true }] },
    ],
  },
  {
    id: 2, date: new Date(Date.now() - 86400000 * 12).toISOString(), name: "Pull Day", duration: 48,
    exercises: [
      { exerciseId: "deadlift", exerciseName: "Deadlift", sets: [{ weight: 225, reps: 5, done: true }, { weight: 245, reps: 3, done: true }, { weight: 265, reps: 1, done: true }] },
      { exerciseId: "barbell-row", exerciseName: "Barbell Row", sets: [{ weight: 135, reps: 8, done: true }, { weight: 155, reps: 6, done: true }] },
      { exerciseId: "pull-ups", exerciseName: "Pull-Ups / Weighted", sets: [{ weight: 0, reps: 10, done: true }, { weight: 10, reps: 8, done: true }] },
    ],
  },
  {
    id: 3, date: new Date(Date.now() - 86400000 * 10).toISOString(), name: "Leg Day", duration: 55,
    exercises: [
      { exerciseId: "squat", exerciseName: "Barbell Squat", sets: [{ weight: 185, reps: 8, done: true }, { weight: 205, reps: 5, done: true }, { weight: 225, reps: 3, done: true }] },
      { exerciseId: "rdl", exerciseName: "Romanian Deadlift", sets: [{ weight: 155, reps: 10, done: true }, { weight: 175, reps: 8, done: true }] },
      { exerciseId: "leg-press", exerciseName: "Leg Press", sets: [{ weight: 270, reps: 12, done: true }, { weight: 360, reps: 10, done: true }] },
    ],
  },
  {
    id: 4, date: new Date(Date.now() - 86400000 * 7).toISOString(), name: "Push Day", duration: 58,
    exercises: [
      { exerciseId: "bench-press", exerciseName: "Bench Press", sets: [{ weight: 145, reps: 8, done: true }, { weight: 160, reps: 5, done: true }, { weight: 165, reps: 4, done: true }] },
      { exerciseId: "overhead-press", exerciseName: "Overhead Press", sets: [{ weight: 100, reps: 7, done: true }, { weight: 100, reps: 6, done: true }] },
      { exerciseId: "incline-bench", exerciseName: "Incline Bench Press", sets: [{ weight: 115, reps: 8, done: true }, { weight: 125, reps: 6, done: true }] },
    ],
  },
  {
    id: 5, date: new Date(Date.now() - 86400000 * 5).toISOString(), name: "Pull Day", duration: 50,
    exercises: [
      { exerciseId: "deadlift", exerciseName: "Deadlift", sets: [{ weight: 235, reps: 5, done: true }, { weight: 255, reps: 3, done: true }, { weight: 275, reps: 1, done: true }] },
      { exerciseId: "barbell-row", exerciseName: "Barbell Row", sets: [{ weight: 145, reps: 8, done: true }, { weight: 160, reps: 5, done: true }] },
      { exerciseId: "chin-ups", exerciseName: "Chin-Ups / Weighted", sets: [{ weight: 10, reps: 8, done: true }, { weight: 15, reps: 6, done: true }] },
    ],
  },
  {
    id: 6, date: new Date(Date.now() - 86400000 * 3).toISOString(), name: "Leg Day", duration: 60,
    exercises: [
      { exerciseId: "squat", exerciseName: "Barbell Squat", sets: [{ weight: 195, reps: 8, done: true }, { weight: 215, reps: 5, done: true }, { weight: 235, reps: 2, done: true }] },
      { exerciseId: "rdl", exerciseName: "Romanian Deadlift", sets: [{ weight: 165, reps: 10, done: true }, { weight: 185, reps: 8, done: true }] },
      { exerciseId: "bulgarian-split", exerciseName: "Bulgarian Split Squat", sets: [{ weight: 40, reps: 10, done: true }, { weight: 50, reps: 8, done: true }] },
    ],
  },
  {
    id: 7, date: new Date(Date.now() - 86400000 * 1).toISOString(), name: "Push Day", duration: 62,
    exercises: [
      { exerciseId: "bench-press", exerciseName: "Bench Press", sets: [{ weight: 150, reps: 8, done: true }, { weight: 165, reps: 5, done: true }, { weight: 170, reps: 3, done: true }] },
      { exerciseId: "overhead-press", exerciseName: "Overhead Press", sets: [{ weight: 105, reps: 6, done: true }, { weight: 105, reps: 6, done: true }] },
      { exerciseId: "dips", exerciseName: "Weighted Dips", sets: [{ weight: 35, reps: 10, done: true }, { weight: 45, reps: 7, done: true }] },
    ],
  },
];

// ─── Main Component ───────────────────────────────────────────────────
export default function GunnercFitWorkoutLogger() {
  const [tab, setTab] = useState("log");
  const [workouts, setWorkouts] = useState([]);
  const [current, setCurrent] = useState(null);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [rest, setRest] = useState(0);
  const [resting, setResting] = useState(false);
  const [progExercise, setProgExercise] = useState("bench-press");
  const [expandedWorkout, setExpandedWorkout] = useState(null);
  const [showExPicker, setShowExPicker] = useState(false);
  const timerRef = useRef(null);
  const fileRef = useRef(null);

  // Rest timer
  useEffect(() => {
    if (resting && rest > 0) {
      timerRef.current = setTimeout(() => setRest((r) => r - 1), 1000);
    } else if (rest === 0 && resting) {
      setResting(false);
    }
    return () => clearTimeout(timerRef.current);
  }, [resting, rest]);

  const startRest = (s) => { setRest(s); setResting(true); };
  const stopRest = () => { setRest(0); setResting(false); };

  // Workout CRUD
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
    setWorkouts((w) => [{ ...current, duration: dur }, ...w]);
    setCurrent(null);
  };

  const deleteWorkout = (id) => setWorkouts((w) => w.filter((x) => x.id !== id));

  // PRs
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

  // Progress data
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

  // Export / Import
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
        if (d.workouts) setWorkouts(d.workouts);
      } catch {
        alert("Invalid file format");
      }
    };
    r.readAsText(f);
  };

  const loadSample = () => setWorkouts(SAMPLE_WORKOUTS);

  // Filtered exercises
  const filtered = EXERCISES.filter((ex) => {
    const ms = ex.name.toLowerCase().includes(search.toLowerCase()) || ex.muscles.toLowerCase().includes(search.toLowerCase());
    const mc = catFilter === "All" || ex.category === catFilter;
    return ms && mc;
  });

  // Workout stats
  const totalSets = current ? current.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0) : 0;
  const totalVolume = current ? current.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).reduce((b, s) => b + s.weight * s.reps, 0), 0) : 0;

  // Which exercises appear in history (for progress dropdown)
  const loggedExercises = [...new Set(workouts.flatMap((w) => w.exercises.map((e) => e.exerciseId)))];

  // ─── Styles ──────────────────────────────────────────────────────
  const bg = { background: "linear-gradient(180deg, #0a0a0a 0%, #111111 100%)", minHeight: "100vh", color: "#f5f5f5", fontFamily: "'Inter', -apple-system, sans-serif" };
  const card = { background: "#1a1a1a", borderRadius: 12, border: "1px solid #2a2a2a", padding: 16 };
  const cardSm = { ...card, padding: 12 };
  const accent = "#f97316";
  const accentDim = "#c2410c";
  const btnPrimary = { background: accent, color: "#000", border: "none", borderRadius: 8, padding: "10px 20px", fontWeight: 700, cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", gap: 6, justifyContent: "center" };
  const btnGhost = { background: "transparent", border: "1px solid #333", color: "#aaa", borderRadius: 8, padding: "8px 14px", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 4 };
  const inputStyle = { background: "#111", border: "1px solid #333", borderRadius: 8, color: "#fff", padding: "8px 12px", fontSize: 14, width: "100%", outline: "none" };
  const numInput = { ...inputStyle, width: 70, textAlign: "center", padding: "8px 4px" };
  const badge = (color) => ({ background: color + "22", color, borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 600, letterSpacing: 0.5 });

  // ─── Tab bar ─────────────────────────────────────────────────────
  const tabs = [
    { id: "log", icon: <Dumbbell size={16} />, label: "Log" },
    { id: "history", icon: <History size={16} />, label: "History" },
    { id: "progress", icon: <TrendingUp size={16} />, label: "Progress" },
    { id: "prs", icon: <Trophy size={16} />, label: "PRs" },
    { id: "exercises", icon: <BookOpen size={16} />, label: "Exercises" },
  ];

  return (
    <div style={bg}>
      {/* ─── Header ─────────────────────────────────────────── */}
      <div style={{ padding: "20px 20px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ background: accent, borderRadius: 10, width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Flame size={20} color="#000" />
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: -0.5 }}>GUNNERCFIT</div>
            <div style={{ fontSize: 11, color: "#666", fontWeight: 500, letterSpacing: 1 }}>WORKOUT LOGGER</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={exportData} style={btnGhost} title="Export data"><Download size={14} /></button>
          <button onClick={() => fileRef.current?.click()} style={btnGhost} title="Import data"><Upload size={14} /></button>
          <input ref={fileRef} type="file" accept=".json" onChange={importData} style={{ display: "none" }} />
        </div>
      </div>

      {/* ─── Rest Timer Banner ──────────────────────────────── */}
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
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 60, gap: 20 }}>
            <div style={{ width: 80, height: 80, borderRadius: 20, background: "#1a1a1a", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #2a2a2a" }}>
              <Dumbbell size={36} color={accent} />
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Ready to train?</div>
              <div style={{ color: "#666", fontSize: 14 }}>Every rep counts. Let's get to work.</div>
            </div>
            <button onClick={startWorkout} style={{ ...btnPrimary, padding: "14px 32px", fontSize: 16, borderRadius: 12 }}>
              <Play size={18} /> Start Workout
            </button>
            {workouts.length === 0 && (
              <button onClick={loadSample} style={{ ...btnGhost, marginTop: 8, fontSize: 12 }}>
                Load sample data to explore
              </button>
            )}
          </div>
        )}

        {tab === "log" && current && (
          <div>
            {/* Workout header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <input
                value={current.name}
                onChange={(e) => setCurrent((w) => ({ ...w, name: e.target.value }))}
                style={{ ...inputStyle, fontSize: 18, fontWeight: 700, background: "transparent", border: "none", padding: 0, width: "auto", flex: 1 }}
              />
              <button onClick={finishWorkout} style={{ ...btnPrimary, padding: "8px 16px" }}>
                <Check size={16} /> Finish
              </button>
            </div>

            {/* Live stats */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
              {[
                { icon: <Clock size={14} color={accent} />, label: "Duration", val: fmtDuration(Math.round((Date.now() - current.startTime) / 60000)) },
                { icon: <Target size={14} color={accent} />, label: "Sets", val: totalSets },
                { icon: <Zap size={14} color={accent} />, label: "Volume", val: totalVolume > 1000 ? `${(totalVolume / 1000).toFixed(1)}k` : totalVolume + " lbs" },
              ].map((s, i) => (
                <div key={i} style={cardSm}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 4 }}>{s.icon}<span style={{ fontSize: 11, color: "#666" }}>{s.label}</span></div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{s.val}</div>
                </div>
              ))}
            </div>

            {/* Exercises */}
            {current.exercises.map((ex, ei) => (
              <div key={ei} style={{ ...card, marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{ex.exerciseName}</div>
                  <button onClick={() => removeExercise(ei)} style={{ background: "none", border: "none", color: "#555", cursor: "pointer" }}><Trash2 size={14} /></button>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "36px 1fr 1fr 36px 36px", gap: 6, alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontSize: 11, color: "#555", textAlign: "center" }}>SET</span>
                  <span style={{ fontSize: 11, color: "#555", textAlign: "center" }}>LBS</span>
                  <span style={{ fontSize: 11, color: "#555", textAlign: "center" }}>REPS</span>
                  <span></span><span></span>
                </div>
                {ex.sets.map((s, si) => (
                  <div key={si} style={{ display: "grid", gridTemplateColumns: "36px 1fr 1fr 36px 36px", gap: 6, alignItems: "center", marginBottom: 6 }}>
                    <span style={{ fontSize: 13, color: "#555", textAlign: "center", fontWeight: 600 }}>{si + 1}</span>
                    <input type="number" value={s.weight || ""} placeholder="0" onChange={(e) => updateSet(ei, si, "weight", e.target.value)} style={{ ...numInput, width: "100%" }} />
                    <input type="number" value={s.reps || ""} placeholder="0" onChange={(e) => updateSet(ei, si, "reps", e.target.value)} style={{ ...numInput, width: "100%" }} />
                    <button
                      onClick={() => { updateSet(ei, si, "done", !s.done); if (!s.done) startRest(90); }}
                      style={{ width: 32, height: 32, borderRadius: 8, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                        background: s.done ? "#166534" : "#222", color: s.done ? "#4ade80" : "#555" }}
                    >
                      <Check size={16} />
                    </button>
                    <button onClick={() => removeSet(ei, si)} style={{ width: 32, height: 32, borderRadius: 8, border: "none", background: "#1c1111", color: "#7f1d1d", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <X size={14} />
                    </button>
                  </div>
                ))}
                <button onClick={() => addSet(ei)} style={{ ...btnGhost, width: "100%", marginTop: 6, justifyContent: "center", fontSize: 12 }}>
                  <Plus size={14} /> Add Set
                </button>
              </div>
            ))}

            {/* Add exercise */}
            {!showExPicker ? (
              <button onClick={() => setShowExPicker(true)} style={{ ...btnPrimary, width: "100%", marginTop: 4, background: "#222", color: accent, border: `1px solid ${accent}33` }}>
                <Plus size={16} /> Add Exercise
              </button>
            ) : (
              <div style={{ ...card, marginTop: 4 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span style={{ fontWeight: 700 }}>Add Exercise</span>
                  <button onClick={() => { setShowExPicker(false); setSearch(""); }} style={{ background: "none", border: "none", color: "#555", cursor: "pointer" }}><X size={16} /></button>
                </div>
                <div style={{ position: "relative", marginBottom: 10 }}>
                  <Search size={14} style={{ position: "absolute", left: 10, top: 11, color: "#555" }} />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search exercises..." style={{ ...inputStyle, paddingLeft: 32 }} />
                </div>
                <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
                  {CATEGORIES.map((c) => (
                    <button key={c} onClick={() => setCatFilter(c)}
                      style={{ padding: "4px 12px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600,
                        background: catFilter === c ? accent : "#222", color: catFilter === c ? "#000" : "#888" }}>
                      {c}
                    </button>
                  ))}
                </div>
                <div style={{ maxHeight: 240, overflowY: "auto" }}>
                  {filtered.map((ex) => (
                    <button key={ex.id} onClick={() => addExercise(ex)}
                      style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", background: "transparent", border: "none", borderBottom: "1px solid #222", padding: "10px 4px", cursor: "pointer", color: "#ddd", textAlign: "left" }}>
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

            {/* Rest timer presets */}
            {current.exercises.length > 0 && (
              <div style={{ display: "flex", gap: 6, marginTop: 12, justifyContent: "center" }}>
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
            <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Workout History</div>
            <div style={{ fontSize: 13, color: "#666", marginBottom: 16 }}>{workouts.length} workouts logged</div>
            {workouts.length === 0 ? (
              <div style={{ ...card, textAlign: "center", padding: 40, color: "#555" }}>
                <History size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
                <div>No workouts yet. Get after it!</div>
                <button onClick={loadSample} style={{ ...btnGhost, margin: "16px auto 0", fontSize: 12 }}>Load sample data</button>
              </div>
            ) : (
              workouts.map((w) => (
                <div key={w.id} style={{ ...card, marginBottom: 10, cursor: "pointer" }} onClick={() => setExpandedWorkout(expandedWorkout === w.id ? null : w.id)}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{w.name}</div>
                      <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>{fmtDate(w.date)} · {fmtDuration(w.duration)} · {w.exercises.length} exercises</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={badge(accent)}>
                        {w.exercises.reduce((a, e) => a + e.sets.length, 0)} sets
                      </span>
                      <button onClick={(e) => { e.stopPropagation(); deleteWorkout(w.id); }} style={{ background: "none", border: "none", color: "#444", cursor: "pointer" }}><Trash2 size={14} /></button>
                    </div>
                  </div>
                  {expandedWorkout === w.id && (
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #2a2a2a" }}>
                      {w.exercises.map((ex, i) => (
                        <div key={i} style={{ marginBottom: 10 }}>
                          <div style={{ fontWeight: 600, fontSize: 13, color: accent, marginBottom: 4 }}>{ex.exerciseName}</div>
                          {ex.sets.map((s, si) => (
                            <div key={si} style={{ fontSize: 13, color: "#999", paddingLeft: 12 }}>
                              Set {si + 1}: {s.weight} lbs × {s.reps} reps {s.weight > 0 && s.reps > 0 && <span style={{ color: "#555" }}>· est 1RM: {calc1RM(s.weight, s.reps)}</span>}
                            </div>
                          ))}
                        </div>
                      ))}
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
            <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Progress</div>
            <div style={{ fontSize: 13, color: "#666", marginBottom: 16 }}>Track your strength gains over time</div>
            {loggedExercises.length === 0 ? (
              <div style={{ ...card, textAlign: "center", padding: 40, color: "#555" }}>
                <TrendingUp size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
                <div>Log some workouts to see progress charts</div>
                <button onClick={loadSample} style={{ ...btnGhost, margin: "16px auto 0", fontSize: 12 }}>Load sample data</button>
              </div>
            ) : (
              <>
                <select value={progExercise} onChange={(e) => setProgExercise(e.target.value)} style={{ ...inputStyle, marginBottom: 16, cursor: "pointer" }}>
                  {loggedExercises.map((id) => {
                    const ex = EXERCISES.find((e) => e.id === id);
                    return <option key={id} value={id}>{ex ? ex.name : id}</option>;
                  })}
                </select>

                {/* Est 1RM Chart */}
                <div style={{ ...card, marginBottom: 12 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Estimated 1RM</div>
                  <div style={{ fontSize: 11, color: "#666", marginBottom: 12 }}>Strength progression over time</div>
                  {getProgress(progExercise).length > 1 ? (
                    <ResponsiveContainer width="100%" height={200}>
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
                        <Area type="monotone" dataKey="est1rm" stroke={accent} strokeWidth={2} fill="url(#g1rm)" dot={{ fill: accent, r: 4 }} name="Est 1RM" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div style={{ textAlign: "center", padding: 20, color: "#555", fontSize: 13 }}>Need 2+ sessions to show chart</div>
                  )}
                </div>

                {/* Volume Chart */}
                <div style={card}>
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Volume (lbs)</div>
                  <div style={{ fontSize: 11, color: "#666", marginBottom: 12 }}>Total weight moved per session</div>
                  {getProgress(progExercise).length > 1 ? (
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={getProgress(progExercise)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                        <XAxis dataKey="date" tick={{ fill: "#666", fontSize: 11 }} stroke="#333" />
                        <YAxis tick={{ fill: "#666", fontSize: 11 }} stroke="#333" />
                        <Tooltip contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 8, fontSize: 13 }} />
                        <Bar dataKey="volume" fill={accent} radius={[4, 4, 0, 0]} name="Volume" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div style={{ textAlign: "center", padding: 20, color: "#555", fontSize: 13 }}>Need 2+ sessions to show chart</div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* ═══ PRs TAB ═══════════════════════════════════════════ */}
        {tab === "prs" && (
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Personal Records</div>
            <div style={{ fontSize: 13, color: "#666", marginBottom: 16 }}>Your all-time bests</div>
            {getPRs().length === 0 ? (
              <div style={{ ...card, textAlign: "center", padding: 40, color: "#555" }}>
                <Trophy size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
                <div>No PRs yet. Time to set some records.</div>
                <button onClick={loadSample} style={{ ...btnGhost, margin: "16px auto 0", fontSize: 12 }}>Load sample data</button>
              </div>
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                {getPRs().map((pr, i) => (
                  <div key={pr.exerciseId} style={{ ...card, display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 16,
                      background: i === 0 ? "#fbbf24" : i === 1 ? "#94a3b8" : i === 2 ? "#cd7f32" : "#222",
                      color: i < 3 ? "#000" : "#666" }}>
                      {i < 3 ? <Award size={20} /> : i + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{pr.exerciseName}</div>
                      <div style={{ fontSize: 12, color: "#666" }}>{fmtDate(pr.date)}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: 800, fontSize: 18, color: accent }}>{pr.est1rm} <span style={{ fontSize: 12, color: "#888", fontWeight: 500 }}>lbs</span></div>
                      <div style={{ fontSize: 11, color: "#666" }}>{pr.weight} × {pr.reps}</div>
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
            <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Exercise Database</div>
            <div style={{ fontSize: 13, color: "#666", marginBottom: 16 }}>Hardgainer essentials — compounds first</div>
            <div style={{ position: "relative", marginBottom: 12 }}>
              <Search size={14} style={{ position: "absolute", left: 10, top: 11, color: "#555" }} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search exercises or muscles..." style={{ ...inputStyle, paddingLeft: 32 }} />
            </div>
            <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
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
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>{ex.name}</div>
                      <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
                        <span style={badge(accent)}>{ex.category}</span>
                      </div>
                      <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}><strong style={{ color: "#aaa" }}>Muscles:</strong> {ex.muscles}</div>
                      <div style={{ fontSize: 12, color: "#666", fontStyle: "italic" }}>{ex.tips}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ─── Tab Bar ────────────────────────────────────────── */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#0d0d0d", borderTop: "1px solid #1a1a1a", display: "flex", justifyContent: "space-around", padding: "8px 0 12px", backdropFilter: "blur(20px)" }}>
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, color: tab === t.id ? accent : "#555", transition: "color 0.2s" }}>
            {t.icon}
            <span style={{ fontSize: 10, fontWeight: 600 }}>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}