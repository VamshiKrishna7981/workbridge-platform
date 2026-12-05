import json
import os
import uuid
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import psycopg

app = FastAPI(
    title="WORKBRIDGE API",
    description="Choose Your Path. Know Your Chances. Achieve Your Goals.",
    version="1.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATABASE_URL = os.getenv("DATABASE_URL")


def get_conn():
    if not DATABASE_URL:
        return None
    return psycopg.connect(DATABASE_URL)


EDU_RANK = {"10th_12th": 1, "iti_diploma": 2, "bachelors": 3, "masters": 4}

PATHWAYS = [
    {
        "id": "ai-engineer",
        "category": "A",
        "title": "Artificial Intelligence & ML Engineer",
        "target": "Entry-Level AI/ML Role (India)",
        "avg_time_months": 12,
        "min_education": "bachelors",
        "required_skills": [
            "Python", "Statistics & Linear Algebra", "Machine Learning",
            "Deep Learning / PyTorch", "SQL", "Git & GitHub", "Model Deployment"
        ],
        "roadmap": [
            "Python, NumPy, Pandas & Math Foundations",
            "SQL, Data Cleaning & Exploratory Analysis",
            "Core Machine Learning (Scikit-Learn) + 1 End-to-End Project",
            "Deep Learning (PyTorch) & NLP / LLM Fundamentals",
            "GitHub Portfolio, FastAPI Deployment & Resume",
            "Mock Technical Interviews & Verified Applications",
        ],
    },
    {
        "id": "software-dev",
        "category": "A",
        "title": "Software Developer (Full-Stack)",
        "target": "Entry-Level SDE Role (India)",
        "avg_time_months": 6,
        "min_education": "bachelors",
        "required_skills": [
            "Programming Fundamentals", "Data Structures & Algorithms",
            "HTML/CSS/JavaScript", "Backend APIs", "SQL", "Git & GitHub"
        ],
        "roadmap": [
            "Strengthen Programming Fundamentals",
            "Learn Data Structures & Algorithms",
            "Build Practical Full-Stack Projects",
            "Develop a Clean GitHub Portfolio",
            "Prepare for Technical Interviews",
            "Apply for Entry-Level Vacancies",
        ],
    },
    {
        "id": "ssc-banking",
        "category": "B",
        "title": "SSC CGL & IBPS Banking PO",
        "target": "Central Govt / Public Sector Bank",
        "avg_time_months": 9,
        "min_education": "bachelors",
        "required_skills": [
            "Quantitative Aptitude", "Logical Reasoning",
            "English Comprehension", "General Awareness", "Speed & Accuracy"
        ],
        "roadmap": [
            "Arithmetic & Quantitative Basics",
            "Reasoning Puzzles & Data Interpretation",
            "English Grammar, Reading & Vocabulary",
            "Banking / Static GK & Current Affairs",
            "Full-Length Timed Mock Tests",
            "Official SSC / IBPS Portal Applications",
        ],
    },
    {
        "id": "iti-electrician",
        "category": "E",
        "title": "ITI Electrician & Industrial Technician",
        "target": "Certified Technician / Apprenticeship",
        "avg_time_months": 6,
        "min_education": "10th_12th",
        "required_skills": [
            "Electrical Wiring & Safety", "Circuit Troubleshooting",
            "Multimeter & Tools", "PLC Basics", "Industrial Safety"
        ],
        "roadmap": [
            "Electrical Safety, Tools & Basic Circuits",
            "Domestic & Commercial Wiring Practice",
            "Motors, Transformers & Troubleshooting",
            "NCVT/ITI Practical Assessment Prep",
            "Apply via NAPS (apprenticeshipindia.gov.in)",
            "Full-Time Industrial Technician Placement",
        ],
    },
]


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

    breakdown = {
        "skills": f"{skill_score}/40",
        "education": f"{edu_score}/15",
        "projects_and_experience": f"{proj_score}/20",
        "interview_prep": f"{interview_score}/15",
        "time_adequacy": f"{time_score}/10",
    }

    return {
        "goal": pathway["title"],
        "readiness_score": total,
        "band": band,
        "achievement_probability": None,
        "probability_notice": (
            "Insufficient validated historical cohort outcome data to calculate a reliable probability. "
            "Showing deterministic Readiness Score out of 100 instead."
        ),
        "breakdown": breakdown,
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
            cur.execute(
                """
                SELECT id, title, opportunity_type, eligibility, required_skills,
                       location, salary_disclosed, official_url, source_name, is_verified
                FROM opportunities
                ORDER BY last_verified_at DESC
                LIMIT 50;
                """
            )
            rows = cur.fetchall()
    return [
        {
            "id": str(r[0]),
            "title": r[1],
            "type": r[2],
            "eligibility": r[3],
            "skills": r[4] or [],
            "location": r[5],
            "salary": r[6] or "Not officially disclosed",
            "link": r[7],
            "source": r[8],
            "verified": r[9],
        }
        for r in rows
    ]


@app.post("/api/opportunities")
def create_opportunity(opp: OpportunityCreate):
    if not DATABASE_URL:
        raise HTTPException(status_code=503, detail="Database not configured")
    new_id = uuid.uuid4()
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO opportunities (
                    id, title, opportunity_type, eligibility, required_skills,
                    location, salary_disclosed, official_url, source_name, is_verified
                )
                VALUES (%s, %s, %s, %s, %s::jsonb, %s, %s, %s, %s, TRUE);
                """,
                (
                    new_id,
                    opp.title,
                    opp.opportunity_type,
                    opp.eligibility,
                    json.dumps(opp.required_skills),
                    opp.location,
                    opp.salary_disclosed,
                    opp.official_url,
                    f"WORKBRIDGE Employer ({opp.org_name})",
                ),
            )
        conn.commit()
    return {"id": str(new_id), "status": "published"}
