"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type PassportData = {
  full_name: string;
  education_level: string;
  graduation_year: number;
  location: string;
  headline: string;
  skills: string[];
  share_slug: string;
};

export default function SharedPassportPage() {
  const params = useParams();
  const slug = String(params?.slug || "");
  const [data, setData] = useState<PassportData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;
    fetch(`${API_BASE}/api/passport/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Career Passport not found.");
        return res.json();
      })
      .then((d) => setData(d))
      .catch((err) => setError(err.message || "Unable to load passport."));
  }, [slug]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6 flex items-center justify-center">
      <div className="max-w-xl w-full bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <span className="font-extrabold text-indigo-600 text-sm tracking-wide">WORKBRIDGE · CAREER PASSPORT</span>
          <Link href="/" className="text-xs font-semibold text-slate-600 hover:text-indigo-600">← Open Platform</Link>
        </div>

        {error && <p className="text-sm font-semibold text-rose-600">{error}</p>}
        {!error && !data && <p className="text-sm text-slate-500">Loading verified Career Passport...</p>}

        {data && (
          <>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">{data.full_name}</h1>
              <p className="text-sm text-slate-600 mt-1">
                {data.headline} · Class of {data.graduation_year} · {data.location}
              </p>
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase text-slate-500 mb-2">Verified Skills</h2>
              <div className="flex flex-wrap gap-1.5">
                {data.skills.length > 0 ? (
                  data.skills.map((s) => (
                    <span key={s} className="px-2.5 py-1 rounded-full text-xs bg-indigo-50 text-indigo-800 font-medium">
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">No skills listed yet.</span>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}