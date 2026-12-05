"use client";

import { useEffect, useState } from "react";

type Pathway = {
  id: string;
  category: string;
  title: string;
  target: string;
  avg_time_months: number;
  min_education: string;
  required_skills: string[];
  roadmap: string[];
};

type AssessmentResult = {
  goal: string;
  readiness_score: number;
  band: string;
  achievement_probability: number | null;
  probability_notice: string;
  breakdown: Record<string, string>;
  matched_skills: string[];
  missing_skills: string[];
  roadmap: string[];
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function Home() {
  const [pathways, setPathways] = useState<Pathway[]>([]);
  const [selectedId, setSelectedId] = useState("ai-engineer");
  const [skills, setSkills] = useState<string[]>(["Python", "SQL", "Git & GitHub"]);
  const [education, setEducation] = useState("bachelors");
  const [timeframe, setTimeframe] = useState(12);
  const [weeklyHours, setWeeklyHours] = useState(15);
  const [projects, setProjects] = useState(1);
  const [interviewPrep, setInterviewPrep] = useState("basic");
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_BASE}/api/pathways`)
      .then((res) => res.json())
      .then((data) => setPathways(data))
      .catch(() => setError("Connecting to WORKBRIDGE API..."));
  }, []);

  const activePath = pathways.find((p) => p.id === selectedId);

  const toggleSkill = (skill: string) => {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const runAssessment = async () => {
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/assess`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal_id: selectedId,
          timeframe_months: timeframe,
          education,
          experience_years: 0,
          weekly_hours: weeklyHours,
          projects,
          certifications: 1,
          interview_prep: interviewPrep,
          skills,
        }),
      });
      if (!res.ok) throw new Error("Assessment failed");
      const data: AssessmentResult = await res.json();
      setResult(data);
    } catch {
      setError("Backend is waking up on Render—please click again in 20 seconds.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-indigo-700">WORKBRIDGE</h1>
            <p className="text-sm text-slate-600">Choose Your Path. Know Your Chances. Achieve Your Goals.</p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 w-fit">
            Live Full-Stack MVP
          </span>
        </header>

        {error && <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800">{error}</div>}

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold">1. Select Goal &amp; Profile</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Target Pathway</label>
              <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">
                {pathways.map((p) => (
                  <option key={p.id} value={p.id}>[{p.category}] {p.title}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Education</label>
                <select value={education} onChange={(e) => setEducation(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">
                  <option value="10th_12th">10th / 12th</option>
                  <option value="iti_diploma">ITI / Diploma</option>
                  <option value="bachelors">Bachelor&apos;s</option>
                  <option value="masters">Master&apos;s</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Timeframe (Months)</label>
                <input type="number" value={timeframe} min={1} max={48} onChange={(e) => setTimeframe(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Weekly Prep Hours</label>
                <input type="number" value={weeklyHours} min={1} max={80} onChange={(e) => setWeeklyHours(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Completed Projects</label>
                <input type="number" value={projects} min={0} max={50} onChange={(e) => setProjects(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Interview / Exam Prep</label>
              <select value={interviewPrep} onChange={(e) => setInterviewPrep(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">
                <option value="none">Not Started</option>
                <option value="basic">Basic Practice</option>
                <option value="moderate">Mock Interviews / Tests</option>
                <option value="ready">Interview / Exam Ready</option>
              </select>
            </div>
            {activePath && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Required Skills (Click to toggle yours)</label>
                <div className="flex flex-wrap gap-1.5">
                  {activePath.required_skills.map((skill) => {
                    const active = skills.includes(skill);
                    return (
                      <button key={skill} type="button" onClick={() => toggleSkill(skill)} className={`px-2.5 py-1 rounded-full text-xs font-medium border ${active ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-700 border-slate-300"}`}>
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <button type="button" onClick={runAssessment} className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl transition">
              Calculate Readiness &amp; Roadmap
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold">2. Readiness &amp; Roadmap Output</h2>
            {!result ? (
              <p className="text-sm text-slate-500">Click &ldquo;Calculate Readiness &amp; Roadmap&rdquo; to call your live FastAPI backend.</p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-baseline justify-between">
                  <div>
                    <div className="text-xs uppercase font-semibold text-slate-500">Readiness Score</div>
                    <div className="text-4xl font-extrabold text-slate-900">{result.readiness_score}<span className="text-base font-medium text-slate-500"> / 100</span></div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">{result.band}</span>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  <strong>Probability Guardrail:</strong> {result.probability_notice}
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase text-slate-500 mb-1">Missing Skills</h3>
                  <p className="text-sm text-slate-700">{result.missing_skills.length > 0 ? result.missing_skills.join(", ") : "None — all core skills matched!"}</p>
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase text-slate-500 mb-1.5">Personalized Roadmap</h3>
                  <ol className="space-y-1.5 text-sm text-slate-700 list-decimal list-inside">
                    {result.roadmap.map((step, i) => <li key={i}>{step}</li>)}
                  </ol>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
