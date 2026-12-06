import json
import os
import re
import uuid
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import psycopg

app = FastAPI(
    title="WORKBRIDGE API",
    description="Choose Your Path. Know Your Chances. Achieve Your Goals.",
    version="1.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATABASE_URL = os.getenv("DATABASE_URL")
CANDIDATES_DIR = os.path.join(os.path.dirname(__file__), "registered_candidates")
os.makedirs(CANDIDATES_DIR, exist_ok=True)


def get_conn():
    if not DATABASE_URL:
        return None
    return psycopg.connect(DATABASE_URL)


EDU_RANK = {"10th": 1, "12th": 2, "iti_diploma": 3, "bachelors": 4, "masters": 5}

PATHWAYS = [
    {"id": "ai-engineer", "category": "A", "title": "Artificial Intelligence & ML Engineer", "target": "Entry-Level AI/ML Role", "avg_time_months": 12, "min_education": "bachelors", "required_skills": ["Python", "Statistics & Linear Algebra", "Machine Learning", "Deep Learning / PyTorch", "SQL", "Git & GitHub", "Model Deployment"], "roadmap": ["Python & Math Foundations", "SQL & Data Analysis", "Core ML + Project", "Deep Learning & LLMs", "GitHub & Deployment", "Mock Interviews & Apply"]},
    {"id": "software-dev", "category": "A", "title": "Software Developer (Full-Stack)", "target": "Entry-Level SDE Role", "avg_time_months": 6, "min_education": "bachelors", "required_skills": ["Programming Fundamentals", "Data Structures & Algorithms", "HTML/CSS/JavaScript", "Backend APIs", "SQL", "Git & GitHub"], "roadmap": ["Programming Fundamentals", "Data Structures & Algorithms", "Full-Stack Projects", "GitHub Portfolio", "Technical Interviews", "Entry-Level Applications"]},
    {"id": "ssc-cgl", "category": "B", "title": "SSC CGL / CHSL", "target": "Central Ministries", "avg_time_months": 9, "min_education": "12th", "required_skills": ["Quantitative Aptitude", "Logical Reasoning", "English Comprehension", "General Awareness", "Speed & Accuracy"], "roadmap": ["Arithmetic & Quant", "Reasoning Puzzles", "English Grammar", "Static GK", "Timed Mocks", "SSC Portal Application"]},
    {"id": "iti-electrician", "category": "E", "title": "ITI Electrician & Solar Technician", "target": "Certified Technician", "avg_time_months": 6, "min_education": "10th", "required_skills": ["Electrical Wiring & Safety", "Circuit Troubleshooting", "Multimeter & Tools", "Solar PV Basics", "Industrial Safety"], "roadmap": ["Electrical Safety", "Wiring Practice", "Motors & Solar PV", "NCVT Prep", "Apply via NAPS", "Technician Placement"]},
]


class CandidateRegisterRequest(BaseModel):
    full_name: str
    phone_or_email: str
    state: str = "Telangana"
    qualification: str = "bachelors"
    graduation_year: int = 2025
    skills: List[str] = []
    target_goal_id: Optional[str] = None


class AssessmentRequest(BaseModel):
    goal_id: str
    timeframe_months: int = Field(12, ge=1, le=60)
    education: str = "bachelors"
    experience_years: float = Field(0, ge=0)
    weekly_hours: int = Field(15, ge=1, le=80)
    projects: int = Field(0, ge=0)
    certifications: int = Field(0, ge=0)
    interview_prep: str = "basic"
    skills: List[str] = []


class OpportunityCreate(BaseModel):
    org_name: str
    title: str
    opportunity_type: str = "Fresher / Entry-Level"
    eligibility: str = "Per Employer Specification"
    required_skills: List[str] = []
    location: str = "India"
    salary_disclosed: Optional[str] = None
    official_url: str = "https://www.ncs.gov.in/"


@app.get("/")
def health_check():
    db_status = "not_configured"
    if DATABASE_URL:
        try:
            with get_conn() as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT 1;")
            db_status = "connected"
        except Exception as e:
            db_status = f"error: {str(e)}"
    return {"app": "WORKBRIDGE", "status": "running", "database": db_status}


@app.post("/api/register")
def register_candidate(req: CandidateRegisterRequest):
    cand_id = uuid.uuid4()
    safe_name = re.sub(r"[^a-zA-Z0-9_-]+", "_", req.full_name.strip().lower()) or "candidate"
    slug = f"{safe_name}-{str(cand_id)[:8]}"

    record = {
        "id": str(cand_id),
        "full_name": req.full_name,
        "phone_or_email": req.phone_or_email,
        "state": req.state,
        "qualification": req.qualification,
        "graduation_year": req.graduation_year,
        "skills": req.skills,
        "target_goal_id": req.target_goal_id,
        "share_slug": slug,
    }

    # Save into local registered_candidates/ folder
    file_path = os.path.join(CANDIDATES_DIR, f"{slug}.json")
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(record, f, indent=2)

    # Save into Neon PostgreSQL when configured
    if DATABASE_URL:
        try:
            with get_conn() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        INSERT INTO users (id, full_name, phone_or_email, education_level, graduation_year, location, consent_passport_share)
                        VALUES (%s, %s, %s, %s, %s, %s, TRUE)
                        ON CONFLICT (phone_or_email) DO UPDATE
                        SET full_name = EXCLUDED.full_name,
                            education_level = EXCLUDED.education_level,
                            graduation_year = EXCLUDED.graduation_year,
                            location = EXCLUDED.location
                        RETURNING id;
                        """,
                        (cand_id, req.full_name, req.phone_or_email, req.qualification, req.graduation_year, req.state),
                    )
                    user_id = cur.fetchone()[0]
                    cur.execute(
                        """
                        INSERT INTO career_passports (user_id, headline, skills, share_slug)
                        VALUES (%s, %s, %s::jsonb, %s)
                        ON CONFLICT (user_id) DO UPDATE
                        SET headline = EXCLUDED.headline,
                            skills = EXCLUDED.skills;
                        """,
                        (user_id, f"{req.qualification} · {req.state}", json.dumps(req.skills), slug),
                    )
                conn.commit()
        except Exception as e:
            record["db_warning"] = str(e)

    return {"status": "registered", "candidate": record}


@app.get("/api/candidates")
def list_candidates():
    if DATABASE_URL:
        with get_conn() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT u.id, u.full_name, u.phone_or_email, u.education_level, u.graduation_year, u.location, p.skills, p.share_slug
                    FROM users u
                    LEFT JOIN career_passports p ON u.id = p.user_id
                    ORDER BY u.created_at DESC
                    LIMIT 100;
                    """
                )
                rows = cur.fetchall()
        return [
            {
                "id": str(r[0]),
                "full_name": r[1],
                "phone_or_email": r[2],
                "qualification": r[3],
                "graduation_year": r[4],
                "state": r[5],
                "skills": r[6] or [],
                "share_slug": r[7],
            }
            for r in rows
        ]
    files = []
    for fn in os.listdir(CANDIDATES_DIR):
        if fn.endswith(".json"):
            with open(os.path.join(CANDIDATES_DIR, fn), "r", encoding="utf-8") as f:
                files.append(json.load(f))
    return files


@app.get("/api/pathways")
def list_pathways(category: Optional[str] = None):
    if category:
        return [p for p in PATHWAYS if p["category"].lower() == category.lower()]
    return PATHWAYS


@app.post("/api/assess")
def assess_readiness(req: AssessmentRequest):
    pathway = next((p for p in PATHWAYS if p["id"] == req.goal_id), None)
    if not pathway:
        raise HTTPException(status_code=404, detail="Pathway not found")

    req_skills = pathway["required_skills"]
    matched = [s for s in req_skills if s in req.skills]
    missing = [s for s in req_skills if s not in req.skills]

    skill_score = round((len(matched) / max(1, len(req_skills))) * 40)
    edu_met = EDU_RANK.get(req.education, 1) >= EDU_RANK.get(pathway["min_education"], 1)
    edu_score = 15 if edu_met else 6
    proj_score = min(20, int(req.projects * 5 + req.certifications * 3 + req.experience_years * 4))
    prep_map = {"none": 2, "basic": 7, "moderate": 12, "ready": 15}
    interview_score = prep_map.get(req.interview_prep, 5)
    time_score = min(10, round((req.weekly_hours / 20) * (req.timeframe_months / max(1, pathway["avg_time_months"])) * 8))

    total = min(100, skill_score + edu_score + proj_score + interview_score + time_score)
    band = "Competitive" if total >= 75 else "Developing" if total >= 50 else "Early Stage"

    return {
        "goal": pathway["title"],
        "readiness_score": total,
        "band": band,
        "achievement_probability": None,
        "probability_notice": "Insufficient validated historical cohort outcome data. Showing deterministic Readiness Score out of 100.",
        "breakdown": {"skills": f"{skill_score}/40", "education": f"{eduScore if False else edu_score}/15", "projects_and_experience": f"{proj_score}/20", "interview_prep": f"{interview_score}/15", "time_adequacy": f"{time_score}/10"},
        "matched_skills": matched,
        "missing_skills": missing,
        "roadmap": pathway["roadmap"],
    }


@app.get("/api/opportunities")
def get_opportunities():
    if not DATABASE_URL:
        return []
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT id, title, opportunity_type, eligibility, required_skills, location, salary_disclosed, official_url, source_name, is_verified FROM opportunities ORDER BY last_verified_at DESC LIMIT 50;")
            rows = cur.fetchall()
    return [{"id": str(r[0]), "title": r[1], "type": r[2], "eligibility": r[3], "skills": r[4] or [], "location": r[5], "salary": r[6] or "Not officially disclosed", "link": r[7], "source": r[8], "verified": r[9]} for r in rows]


@app.post("/api/opportunities")
def create_opportunity(opp: OpportunityCreate):
    if not DATABASE_URL:
        raise HTTPException(status_code=503, detail="Database not configured")
    new_id = uuid.uuid4()
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "INSERT INTO opportunities (id, title, opportunity_type, eligibility, required_skills, location, salary_disclosed, official_url, source_name, is_verified) VALUES (%s, %s, %s, %s, %s::jsonb, %s, %s, %s, %s, TRUE);",
                (new_id, opp.title, opp.opportunity_type, opp.eligibility, json.dumps(opp.required_skills), opp.location, opp.salary_disclosed, opp.official_url, f"WORKBRIDGE Employer ({opp.org_name})"),
            )
        conn.commit()
    return {"id": str(new_id), "status": "published"}


@app.get("/api/passport/{slug}")
def get_passport(slug: str):
    if not DATABASE_URL:
        raise HTTPException(status_code=503, detail="Database not configured")
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT u.full_name, u.education_level, u.graduation_year, u.location,
                       p.headline, p.skills, p.share_slug
                FROM career_passports p
                JOIN users u ON u.id = p.user_id
                WHERE p.share_slug = %s
                LIMIT 1;
                """,
                (slug,),
            )
            row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Career Passport not found")
    return {
        "full_name": row[0],
        "education_level": row[1],
        "graduation_year": row[2],
        "location": row[3],
        "headline": row[4],
        "skills": row[5] if isinstance(row[5], list) else [],
        "share_slug": row[6],
    }