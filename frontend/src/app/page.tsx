"use client";

import { useEffect, useState } from "react";
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type Pathway = {
  id: string;
  cat: string;
  title: string;
  target: string;
  avgTimeMonths: number;
  minEducation: string;
  requiredSkills: string[];
  obstacles: string;
  roadmapTemplate: string[];
};

const CATEGORIES = [
  { id: "all", label: "All Pathways" },
  { id: "A", label: "A. Private-Sector" },
  { id: "B", label: "B. Government" },
  { id: "C", label: "C. Education" },
  { id: "D", label: "D. Entrepreneurship" },
  { id: "E", label: "E. Skill-Based" },
  { id: "F", label: "F. International" },
  { id: "G", label: "G. Career Transformation" },
];

const INITIAL_PATHWAYS: Pathway[] = [
  {
    id: "ai-engineer", cat: "A", title: "Artificial Intelligence & ML Engineer",
    target: "Entry-Level AI/ML Role (India)", avgTimeMonths: 12, minEducation: "bachelors",
    requiredSkills: ["Python", "Statistics & Linear Algebra", "Machine Learning", "Deep Learning / PyTorch", "SQL", "Git & GitHub", "Model Deployment"],
    obstacles: "High competition for fresher AI roles; many companies expect strong portfolio projects or internships.",
    roadmapTemplate: ["Python, NumPy, Pandas & Math Foundations", "SQL, Data Cleaning & Exploratory Analysis", "Core Machine Learning (Scikit-Learn) + 1 End-to-End Project", "Deep Learning (PyTorch) & NLP / LLM Fundamentals", "GitHub Portfolio, FastAPI Deployment & Resume", "Mock Technical Interviews & Verified Applications"],
  },
  {
    id: "software-dev", cat: "A", title: "Software Developer (Full-Stack)",
    target: "Entry-Level SDE Role (India)", avgTimeMonths: 6, minEducation: "bachelors",
    requiredSkills: ["Programming Fundamentals", "Data Structures & Algorithms", "HTML/CSS/JavaScript", "Backend APIs", "SQL", "Git & GitHub"],
    obstacles: "DSA screening rounds and lack of deployed real-world projects.",
    roadmapTemplate: ["Strengthen Programming Fundamentals", "Learn Data Structures & Algorithms", "Build Practical Full-Stack Projects", "Develop a Clean GitHub Portfolio", "Prepare for Technical Interviews", "Apply for Suitable Entry-Level Vacancies"],
  },
  {
    id: "cybersecurity", cat: "A", title: "Cybersecurity Analyst",
    target: "SOC Analyst L1 (India)", avgTimeMonths: 9, minEducation: "bachelors",
    requiredSkills: ["Networking (TCP/IP)", "Linux Administration", "Python", "SIEM & Log Analysis", "OWASP Top 10"],
    obstacles: "Requires hands-on lab proof (TryHackMe/HackTheBox) for freshers.",
    roadmapTemplate: ["Computer Networking & TCP/IP Essentials", "Linux Command Line & Shell Scripting", "Web Security & OWASP Top 10", "SIEM Tools & Home Labs", "Security+ / Analyst Prep", "SOC L1 Applications & CTF Portfolio"],
  },
  {
    id: "upsc-cse", cat: "B", title: "UPSC Civil Services (IAS/IPS/IFS)",
    target: "UPSC CSE Prelims & Mains", avgTimeMonths: 18, minEducation: "bachelors",
    requiredSkills: ["Indian Polity & Constitution", "Modern History & Geography", "Indian Economy", "Current Affairs Analysis", "Answer Writing", "CSAT Aptitude"],
    obstacles: "Extremely low selection ratio (<0.2%); requires sustained 12–18 month discipline and backup plan.",
    roadmapTemplate: ["NCERT Foundation", "Standard Reference Books & Daily News", "Optional Subject Selection", "Mains Answer Writing & Ethics", "Prelims Mock Test Series", "Final Revision & UPSC Form"],
  },
  {
    id: "ssc-banking", cat: "B", title: "SSC CGL & IBPS Banking PO",
    target: "Central Govt / Public Sector Bank", avgTimeMonths: 9, minEducation: "bachelors",
    requiredSkills: ["Quantitative Aptitude", "Logical Reasoning", "English Comprehension", "General Awareness", "Speed & Accuracy"],
    obstacles: "Strict sectional cutoffs and high speed requirements under negative marking.",
    roadmapTemplate: ["Arithmetic & Quant Basics", "Reasoning & Data Interpretation", "English Grammar & RC", "Banking / Static GK", "Timed Mock Tests", "Official SSC / IBPS Applications"],
  },
  {
    id: "mba-cat", cat: "C", title: "MBA Entrance (CAT / XAT)",
    target: "Top Indian B-School Admission", avgTimeMonths: 12, minEducation: "bachelors",
    requiredSkills: ["Quantitative Aptitude", "Data Interpretation & LR", "Verbal Ability & RC", "Profile Building", "GD-PI Communication"],
    obstacles: "Percentile cutoffs (95–99+ for IIMs) and academic weightage.",
    roadmapTemplate: ["Diagnostic Mock & Syllabus", "VARC & Quant Fundamentals", "DILR Set Solving", "Weekly Full Mocks", "CAT & XAT Exams", "WAT-GD-PI Prep"],
  },
  {
    id: "tech-startup", cat: "D", title: "Technology Startup Founder",
    target: "Validated MVP & First Paying Users", avgTimeMonths: 9, minEducation: "10th_12th",
    requiredSkills: ["Problem Discovery", "MVP Prototyping", "Customer Interviews", "Unit Economics", "Go-To-Market"],
    obstacles: "Building without customer validation and running out of runway.",
    roadmapTemplate: ["Interview 20 Target Users", "Define Value & Unit Economics", "Build MVP", "Acquire First 10–50 Users", "Iterate on Retention", "Register Startup India & Pitch"],
  },
  {
    id: "iti-electrician", cat: "E", title: "ITI Electrician & Industrial Technician",
    target: "Certified Technician / Apprenticeship", avgTimeMonths: 6, minEducation: "10th_12th",
    requiredSkills: ["Electrical Wiring & Safety", "Circuit Troubleshooting", "Multimeter & Tools", "PLC Basics", "Industrial Safety"],
    obstacles: "Need NCVT/SCVT certification and practical apprenticeship hours.",
    roadmapTemplate: ["Electrical Safety & Circuits", "Domestic & Commercial Wiring", "Motors & Troubleshooting", "NCVT Practical Prep", "Apply via NAPS", "Industrial Technician Placement"],
  },
  {
    id: "germany-career", cat: "F", title: "Work in Germany (Opportunity Card / EU Blue Card)",
    target: "Skilled Employment in Germany", avgTimeMonths: 12, minEducation: "bachelors",
    requiredSkills: ["Recognized Degree (Anabin)", "German Language (A2/B1)", "English Proficiency", "Domain Technical Skills", "CV (Lebenslauf) Format"],
    obstacles: "Degree recognition (ZAB/Anabin), German language barrier, and visa timelines.",
    roadmapTemplate: ["Verify Degree on Anabin", "German A1–B1 Certification", "EU-Standard CV & Portfolio", "Opportunity Card Points Check", "Apply to German Employers", "Visa & Relocation Prep"],
  },
  {
    id: "career-return", cat: "G", title: "Return to Work / Career Switch (Data Analytics)",
    target: "Junior Data Analyst Role", avgTimeMonths: 6, minEducation: "bachelors",
    requiredSkills: ["Excel & Spreadsheets", "SQL", "Power BI / Tableau", "Python", "Business Storytelling"],
    obstacles: "Explaining career gaps and translating past domain experience.",
    roadmapTemplate: ["Advanced Excel & Metrics", "SQL Querying Mastery", "Power BI / Tableau Dashboards", "2 Analytics Case Studies", "Returnship Applications", "Mock Case Interviews"],
  },
  {
    id: "data-analytics", cat: "A", title: "Data Analyst & Business Intelligence",
    target: "Entry-Level Data Analyst (India)", avgTimeMonths: 6, minEducation: "bachelors",
    requiredSkills: ["Excel & Spreadsheets", "SQL", "Power BI / Tableau", "Python", "Statistics"],
    obstacles: "Portfolio quality matters more than certificates.",
    roadmapTemplate: ["Excel & Business Metrics", "SQL Joins & Window Functions", "Power BI / Tableau Dashboards", "Python Pandas Cleaning", "2 Case Studies on GitHub", "Apply for Analyst Roles"],
  },
  {
    id: "finance-accounting", cat: "A", title: "Finance, Accounting & Financial Analyst",
    target: "Financial Analyst / Accounts Executive", avgTimeMonths: 6, minEducation: "bachelors",
    requiredSkills: ["Financial Accounting", "Tally / ERP", "Excel Modeling", "GST & Taxation", "Financial Statements"],
    obstacles: "Practical Tally/GST filing experience is often expected.",
    roadmapTemplate: ["Accounting & Balance Sheet Basics", "Tally Prime & GST Compliance", "Excel Financial Modeling", "Valuation & Ratio Analysis", "Internship / Practical Ledger Project", "Apply to Finance & Audit Firms"],
  },
  {
    id: "sales-marketing", cat: "A", title: "Sales, Growth & Digital Marketing",
    target: "Digital Marketer / Business Development", avgTimeMonths: 4, minEducation: "10th_12th",
    requiredSkills: ["SEO & Content", "Meta & Google Ads", "CRM & Lead Generation", "Analytics (GA4)", "Communication"],
    obstacles: "Employers look for measurable campaign or outreach results.",
    roadmapTemplate: ["Marketing & Funnel Basics", "SEO, Content & Social Media", "Paid Ads & GA4 Tracking", "Run a Live Mini-Campaign", "Build Case Study Deck", "Apply for Growth / BDE Roles"],
  },
  {
    id: "human-resources", cat: "A", title: "Human Resources & Talent Acquisition",
    target: "HR Executive / Technical Recruiter", avgTimeMonths: 4, minEducation: "bachelors",
    requiredSkills: ["Talent Sourcing", "Interview Screening", "HR Operations & Payroll", "Labor Law Basics", "Excel & ATS"],
    obstacles: "High competition for entry-level generalist roles.",
    roadmapTemplate: ["Recruitment Lifecycle & Sourcing", "Boolean Search & LinkedIn Recruiting", "HRMS, Payroll & Compliance", "Mock Candidate Screening", "HR Internship / Project", "Apply for HR & TA Roles"],
  },
  {
    id: "management-pm", cat: "A", title: "Management & Product / Operations",
    target: "Associate Product / Operations Manager", avgTimeMonths: 8, minEducation: "bachelors",
    requiredSkills: ["Product Thinking", "SQL & Metrics", "Stakeholder Communication", "Agile & Roadmaps", "Problem Solving"],
    obstacles: "APM roles are competitive; strong product teardowns help.",
    roadmapTemplate: ["Product & Ops Fundamentals", "User Research & Wireframing", "Metrics, SQL & A/B Testing", "Publish 3 Product Teardowns", "Mock Product Cases", "Apply for APM / Ops Roles"],
  },
  {
    id: "railways-rrb", cat: "B", title: "Railways Recruitment (RRB NTPC / JE)",
    target: "Indian Railways Technical & Non-Technical", avgTimeMonths: 9, minEducation: "10th_12th",
    requiredSkills: ["Mathematics", "General Intelligence & Reasoning", "General Science", "General Awareness", "Speed & Accuracy"],
    obstacles: "Massive applicant volume; CBT speed and accuracy are decisive.",
    roadmapTemplate: ["NCERT Science & Math Basics", "Reasoning & Arithmetic Drills", "Static GK & Railway Updates", "Previous Year CBT Papers", "Timed Mock Series", "Official RRB Portal Application"],
  },
  {
    id: "defence-cds", cat: "B", title: "Defence Services (NDA / CDS / AFCAT)",
    target: "Indian Armed Forces Officer Entry", avgTimeMonths: 12, minEducation: "bachelors",
    requiredSkills: ["Mathematics", "English & GK", "Physical Fitness", "SSB Psychological Tests", "OLQ & Interview"],
    obstacles: "Clearing both written exam and 5-day SSB interview.",
    roadmapTemplate: ["Written Exam Syllabus (Math/English/GK)", "Daily Physical & Running Routine", "Current Affairs & Defence GK", "Written Mock Tests", "SSB OIR, PPDT & GTO Prep", "Official UPSC / Join Indian Army Portal"],
  },
  {
    id: "state-govt-psu", cat: "B", title: "State Govt (TSPSC/APPSC) & PSU (GATE)",
    target: "State Civil Services / Navratna PSU", avgTimeMonths: 12, minEducation: "bachelors",
    requiredSkills: ["Core Engineering / Subject", "State History & Economy", "General Studies", "Aptitude", "Test Practice"],
    obstacles: "Irregular exam calendars; keep a parallel skill backup.",
    roadmapTemplate: ["Map Official State / GATE Syllabus", "Core Subject Mastery", "State-Specific GK & Current Affairs", "Previous Year Question Papers", "Full-Length Test Series", "Official Notification Application"],
  },
  {
    id: "engineering-mtech", cat: "C", title: "Engineering & M.Tech (GATE / Higher Studies)",
    target: "IIT / NIT M.Tech or Research Admission", avgTimeMonths: 12, minEducation: "bachelors",
    requiredSkills: ["Engineering Mathematics", "Core CS/ECE/Mech Subjects", "General Aptitude", "Problem Solving", "Research Basics"],
    obstacles: "Requires high GATE score and consistent conceptual depth.",
    roadmapTemplate: ["Syllabus & Weightage Audit", "Core Subject Concept Building", "Engineering Math & Aptitude", "25 Years GATE PYQs", "All-India Mock Series", "COAP / CCMT Counselling"],
  },
  {
    id: "medical-neet", cat: "C", title: "Medical Education (NEET UG / PG)",
    target: "MBBS / MD / Allied Medical Seat", avgTimeMonths: 12, minEducation: "10th_12th",
    requiredSkills: ["Biology (NCERT Mastery)", "Chemistry", "Physics Numericals", "Clinical Recall", "Exam Stamina"],
    obstacles: "Extreme cutoff pressure; NCERT line-by-line accuracy required.",
    roadmapTemplate: ["NCERT Line-by-Line Revision", "Physics & Chemistry Problem Sets", "Chapter-Wise MCQs", "Error Notebook Review", "Full 200-Min Mock Tests", "MCC / State Counselling"],
  },
  {
    id: "intl-education", cat: "C", title: "International Education (MS / MBA Abroad)",
    target: "Global University Admit + Scholarship", avgTimeMonths: 12, minEducation: "bachelors",
    requiredSkills: ["IELTS / TOEFL", "GRE / GMAT", "SOP & LORs", "Academic Projects", "Scholarship Research"],
    obstacles: "Tuition cost and visa timelines; target DAAD/Chevening/Fulbright.",
    roadmapTemplate: ["Shortlist Countries & Target Universities", "IELTS / TOEFL + GRE/GMAT Prep", "Build Research / Work Portfolio", "Draft SOP & Secure LORs", "Apply Before Priority Deadlines", "Funding & Student Visa"],
  },
  {
    id: "ca-cfa", cat: "C", title: "Professional Qualifications (CA / CMA / CFA)",
    target: "Chartered Accountant / CFA Charter", avgTimeMonths: 18, minEducation: "10th_12th",
    requiredSkills: ["Accounting & Audit", "Corporate Law", "Taxation", "Financial Reporting", "Ethics & Valuation"],
    obstacles: "Low pass rates per level; requires disciplined revision cycles.",
    roadmapTemplate: ["Register with ICAI / CFA Institute", "Complete Core Modules", "Solve Past Exam Papers", "Articleship / Practical Training", "Mock Exams Under Time Limit", "Final Level Clearance"],
  },
  {
    id: "online-small-biz", cat: "D", title: "Online Business & E-Commerce (D2C / MSME)",
    target: "Profitable Online Store / Small Business", avgTimeMonths: 6, minEducation: "10th_12th",
    requiredSkills: ["Product Sourcing", "E-Commerce Setup (ONDC/Shopify)", "Digital Ads", "Unit Economics & GST", "Customer Support"],
    obstacles: "High return rates (RTO) and ad spend burn without margin control.",
    roadmapTemplate: ["Niche & Margin Calculation", "Supplier Sourcing & Sample Test", "Launch Store / ONDC / Amazon", "Acquire First 50 Orders", "Optimize Logistics & Retention", "MSME / Udyam & GST Registration"],
  },
  {
    id: "freelancing-pro", cat: "D", title: "Freelancing & Independent Consulting",
    target: "Consistent Monthly Freelance Income", avgTimeMonths: 4, minEducation: "10th_12th",
    requiredSkills: ["Core Deliverable Skill", "Portfolio & Case Studies", "Client Outreach", "Pricing & Contracts", "Delivery Quality"],
    obstacles: "Finding initial clients without reviews.",
    roadmapTemplate: ["Pick 1 High-Demand Micro-Service", "Build 3 Sample Case Studies", "Set Up Portfolio & LinkedIn", "Send 20 Personalized Pitches/Week", "Deliver First 3 Paid Projects", "Scale Retainers & Referrals"],
  },
  {
    id: "healthcare-support", cat: "E", title: "Healthcare Support & Paramedical Technician",
    target: "Lab Tech / Nursing Assistant / EMT", avgTimeMonths: 6, minEducation: "10th_12th",
    requiredSkills: ["Patient Care Basics", "Vital Signs & First Aid", "Lab Diagnostics", "Hygiene & Safety", "Hospital Workflow"],
    obstacles: "Requires accredited clinical training hours.",
    roadmapTemplate: ["Anatomy & Patient Care Basics", "NSDC / Paramedical Certification", "Clinical Lab & Equipment Training", "Hospital Internship", "Certification Exam", "Apply to Hospitals & Diagnostics"],
  },
  {
    id: "hospitality-logistics", cat: "E", title: "Hospitality, Supply Chain & Logistics",
    target: "Hospitality Executive / Warehouse & Ops Lead", avgTimeMonths: 4, minEducation: "10th_12th",
    requiredSkills: ["Inventory & WMS", "Customer Service", "Safety & Dispatch", "Excel & Tracking", "Team Coordination"],
    obstacles: "Shift-based schedules; growth depends on ops efficiency.",
    roadmapTemplate: ["Operations & Service Basics", "Inventory / Hospitality Software", "Skill India / Sector Certification", "On-the-Job Apprenticeship", "Build Supervisor Skills", "Apply to Logistics & Hotel Chains"],
  },
  {
    id: "intl-overseas-jobs", cat: "F", title: "Overseas Employment (UK / UAE / Singapore / Canada)",
    target: "Verified Work Visa & Global Role", avgTimeMonths: 9, minEducation: "bachelors",
    requiredSkills: ["In-Demand Technical/Trade Skill", "English (IELTS)", "Global Resume Format", "Credential Verification", "Visa Compliance"],
    obstacles: "Beware of fake recruitment agents; use only official eMigrate & employer portals.",
    roadmapTemplate: ["Check Official Country Shortage Lists", "Verify Credentials & Passport", "IELTS / Language Qualification", "Apply Directly to Licensed Employers", "Verify Job Offer on eMigrate", "Work Visa & Relocation"],
  },
  {
    id: "career-switch-promotion", cat: "G", title: "Career Switch & Leadership Promotion",
    target: "Role Transition or Senior Promotion", avgTimeMonths: 6, minEducation: "bachelors",
    requiredSkills: ["Transferable Domain Skills", "New Target Skillset", "Quantified Impact Resume", "System / Strategy Thinking", "Executive Communication"],
    obstacles: "Translating old experience into the new role's vocabulary.",
    roadmapTemplate: ["Audit Transferable Strengths", "Close Top 3 Target Skill Gaps", "Build 1 Cross-Functional Project", "Rewrite Resume Around Outcomes", "Internal Mobility / Network Outreach", "Target Interviews"],
  },];

  {
    id: "police-si", cat: "B", title: "Police Sub-Inspector (SI) & State Uniformed Services",
    target: "State Police SI / Constable / CAPF", avgTimeMonths: 9, minEducation: "bachelors",
    requiredSkills: ["General Studies", "Reasoning & Arithmetic", "State GK & Law", "Physical Endurance (PET/PST)", "Hindi / Regional Language"],
    obstacles: "Requires clearing both CBT written exam and physical efficiency tests.",
    roadmapTemplate: ["Written Exam Syllabus & State GK", "Arithmetic & Reasoning Practice", "Daily Running & Physical Endurance", "Previous Year SI Papers", "Full Timed Mock Tests", "Official State Police Recruitment Form"],
  },
  {
    id: "teaching-tet", cat: "B", title: "Teaching & Academia (CTET / State TET / UGC-NET)",
    target: "Govt School Teacher / Assistant Professor", avgTimeMonths: 8, minEducation: "bachelors",
    requiredSkills: ["Child Development & Pedagogy", "Subject Mastery", "Teaching Aptitude", "Research & Reasoning", "B.Ed / Eligibility"],
    obstacles: "Requires B.Ed or Master's + clearing TET/NET eligibility.",
    roadmapTemplate: ["Pedagogy & NCERT Mastery", "Core Subject Revision", "Past CTET / NET Papers", "Mock Test Series", "Official Exam Clearance", "KVS / NVS / State Teacher Applications"],
  },
  {
    id: "ui-ux-design", cat: "A", title: "UI/UX & Product Designer",
    target: "Entry-Level Product Designer (India)", avgTimeMonths: 6, minEducation: "10th_12th",
    requiredSkills: ["Figma & Prototyping", "User Research", "Wireframing & Design Systems", "Usability Testing", "Visual Hierarchy"],
    obstacles: "Hiring depends heavily on 2–3 real case studies, not just Dribbble shots.",
    roadmapTemplate: ["Design Principles & Typography", "Figma Mastery & Components", "User Research & Flows", "Build 2 End-to-End Case Studies", "Publish Portfolio (Behance/Notion)", "Apply for Product Design Roles"],
  },
  {
    id: "cloud-devops", cat: "A", title: "Cloud & DevOps Engineer (AWS / Docker / K8s)",
    target: "Junior Cloud / DevOps Engineer", avgTimeMonths: 8, minEducation: "bachelors",
    requiredSkills: ["Linux & Networking", "AWS / Azure / GCP", "Docker & Kubernetes", "CI/CD (GitHub Actions)", "Terraform & Scripting"],
    obstacles: "Needs live deployed infrastructure projects on GitHub.",
    roadmapTemplate: ["Linux, Bash & Networking", "Git & CI/CD Pipelines", "Docker Containers & Compose", "AWS Core Services (EC2, S3, IAM)", "Kubernetes & Terraform Basics", "Cloud Certification + Portfolio"],
  },
  {
    id: "law-judiciary", cat: "C", title: "Law & Judiciary (CLAT / LLB / Judicial Services)",
    target: "NLU Admission / Civil Judge / Corporate Law", avgTimeMonths: 12, minEducation: "10th_12th",
    requiredSkills: ["Constitutional & Legal Reasoning", "Reading Comprehension", "Current Affairs & GK", "Case Law Analysis", "Legal Drafting"],
    obstacles: "High reading speed and legal precision required.",
    roadmapTemplate: ["Legal Reasoning & Constitution", "Daily Editorial & Legal GK", "Bare Acts & Landmark Judgments", "Mock Papers & Answer Writing", "CLAT / State Judiciary Exam", "Internships & Bar Enrollment"],
  },
  {
    id: "core-engineering", cat: "A", title: "Core Engineering (Mechanical / Civil / Electrical)",
    target: "Graduate Engineer Trainee (GET)", avgTimeMonths: 6, minEducation: "bachelors",
    requiredSkills: ["AutoCAD / SolidWorks / ETABS", "Core Domain Fundamentals", "Quality & Safety Standards", "Project Estimation", "Technical Interviews"],
    obstacles: "Core manufacturing/infra firms value CAD/site internships.",
    roadmapTemplate: ["Core Subject Fundamentals", "Industry CAD / Design Tool", "Industrial Plant / Site Internship", "Technical Project Report", "Aptitude & Technical Prep", "Apply to Core EPC & Manufacturing Firms"],
  },];

const INITIAL_OPPORTUNITIES = [
  { id: "opp-1", org: "National Career Service (MoLE, Govt. of India)", title: "Junior Software & IT Support Roles", type: "Fresher / Entry-Level", eligibility: "Graduate / Diploma in CS/IT", skills: ["Programming Fundamentals", "SQL"], experience: "0–1 Years", location: "Pan-India", salary: "Officially disclosed per listing", deadline: "Rolling", link: "https://www.ncs.gov.in/", source: "Official Govt Portal", verifiedDate: "2026-12-01", verified: true },
  { id: "opp-2", org: "Staff Selection Commission (SSC)", title: "Combined Graduate Level (CGL) Examination", type: "Government", eligibility: "Bachelor's Degree; Age 18–32", skills: ["Quantitative Aptitude", "Logical Reasoning", "English Comprehension"], experience: "Fresher Eligible", location: "All India", salary: "Pay Level 4 to 8 (7th CPC)", deadline: "Per Official Calendar", link: "https://ssc.gov.in/", source: "Official SSC Portal", verifiedDate: "2026-12-01", verified: true },
  { id: "opp-3", org: "National Apprenticeship Promotion Scheme (NAPS)", title: "Electrician & Industrial Maintenance Apprenticeships", type: "Skill-Based", eligibility: "10th Pass + ITI (NCVT/SCVT)", skills: ["Electrical Wiring & Safety", "Circuit Troubleshooting"], experience: "Fresher Eligible", location: "Hyderabad, Pune, Chennai", salary: "Stipend per Apprenticeship Act", deadline: "Rolling", link: "https://www.apprenticeshipindia.gov.in/", source: "Official Skill India Portal", verifiedDate: "2026-12-01", verified: true },
  { id: "opp-4", org: "Make it in Germany (Federal Portal)", title: "Opportunity Card (Chancenkarte)", type: "International", eligibility: "Recognized Degree + Language", skills: ["Recognized Degree (Anabin)", "German Language (A2/B1)"], experience: "Points-based", location: "Germany", salary: "Market rate upon contract", deadline: "Rolling", link: "https://www.make-it-in-germany.com/", source: "Official German Govt Portal", verifiedDate: "2026-12-01", verified: true },
  { id: "opp-5", org: "Aggregator Feed (Third-Party Sample)", title: "Remote Junior Data Analyst (Contract)", type: "Remote / WFH", eligibility: "Any Graduate", skills: ["Excel & Spreadsheets", "SQL"], experience: "0–2 Years", location: "Remote (India)", salary: "Not officially disclosed", deadline: "2026-12-28", link: "https://www.ncs.gov.in/", source: "Third-Party Aggregator", verifiedDate: "2026-11-28", verified: false },
];

const EXPERIENCE_ITEMS = [
  { id: "exp-1", title: "Student Dropout Risk Predictor (Python + Scikit-Learn)", category: "learning", paid: false, stipend: "", skill: "Machine Learning", duration: "2 Weeks", desc: "Guided ML project with dataset cleaning, model evaluation, and GitHub README." },
  { id: "exp-2", title: "REST API for Local Kirana Inventory Tracker", category: "learning", paid: false, stipend: "", skill: "Backend APIs", duration: "10 Days", desc: "Build CRUD endpoints, SQL schema, and unit tests." },
  { id: "exp-3", title: "SQL Sales Dashboard Challenge (Indian Retail)", category: "learning", paid: false, stipend: "", skill: "SQL", duration: "1 Week", desc: "Write 10 analytical queries and build a 1-page visual summary." },
  { id: "exp-4", title: "Employer Challenge: Accessible Web UI Audit", category: "paid", paid: true, stipend: "₹5,000 Bounty", skill: "HTML/CSS/JavaScript", duration: "2 Weeks", desc: "Verified paid micro-project for top 3 submissions with Career Passport badge." },
  { id: "exp-5", title: "Verified Freelance: Static Performance Migration", category: "paid", paid: true, stipend: "₹8,500 Fixed", skill: "HTML/CSS/JavaScript", duration: "1 Week", desc: "Paid freelance opportunity for verified candidates." },
];

export default function Home() {
  const [role, setRole] = useState<"candidate" | "employer">("candidate");
  const [activeTab, setActiveTab] = useState("pathways");
  const [pathways, setPathways] = useState<Pathway[]>(INITIAL_PATHWAYS);
  const [catFilter, setCatFilter] = useState("all");
  const [pathSearch, setPathSearch] = useState("");
  const [selectedGoalId, setSelectedGoalId] = useState("ai-engineer");
  const [timeframeMonths, setTimeframeMonths] = useState(12);
  const [education, setEducation] = useState("bachelors");
  const [experience, setExperience] = useState(0);
  const [weeklyHours, setWeeklyHours] = useState(15);
  const [projects, setProjects] = useState(1);
  const [certs, setCerts] = useState(1);
  const [location, setLocation] = useState("Hyderabad / Bengaluru, India");
  const [interviewPrep, setInterviewPrep] = useState("basic");
  const [userSkills, setUserSkills] = useState<string[]>(["Python", "SQL", "Git & GitHub"]);
  const [roadmapDone, setRoadmapDone] = useState<Record<string, boolean>>({});
  const [opportunities, setOpportunities] = useState(INITIAL_OPPORTUNITIES);
  const [marketType, setMarketType] = useState("all");
  const [marketVerify, setMarketVerify] = useState("all");
  const [expFilter, setExpFilter] = useState("all");
  const [passportItems, setPassportItems] = useState([{ title: "Titanic Survival Baseline Model", type: "Learning Project", date: "2026-11-18" }]);
  const [chatMessages, setChatMessages] = useState([{ sender: "bot", text: "Namaste! I am the WORKBRIDGE Career Assistant. Ask why your readiness score is low, what to do today, or how to prepare for government exams or Germany." }]);
  const [chatInput, setChatInput] = useState("");
  const [empVerified, setEmpVerified] = useState(false);
  const [empOrgName, setEmpOrgName] = useState("TechNova Solutions Pvt. Ltd.");
  const [toast, setToast] = useState("");
  useEffect(() => { fetch(`${API_BASE}/api/opportunities`).then(r => r.json()).then(rows => { if (Array.isArray(rows) && rows.length) setOpportunities(prev => [...rows.map((r: any) => ({ ...r, org: r.source, experience: "0–1 Years", deadline: "Rolling", verifiedDate: "Live DB" })), ...prev]); }).catch(() => {}); }, []);
  const [jobTitle, setJobTitle] = useState("");
  const [jobLoc, setJobLoc] = useState("Hyderabad");
  const [jobSalary, setJobSalary] = useState("");
  const [jobSkills, setJobSkills] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const activePath = pathways.find((p) => p.id === selectedGoalId) || pathways[0];
  const matchedSkills = activePath.requiredSkills.filter((s) => userSkills.includes(s));
  const missingSkills = activePath.requiredSkills.filter((s) => !userSkills.includes(s));
  const eduMap: Record<string, number> = { "10th_12th": 1, iti_diploma: 2, bachelors: 3, masters: 4 };
  const eduMet = (eduMap[education] || 1) >= (eduMap[activePath.minEducation] || 1);
  const skillScore = Math.round((matchedSkills.length / Math.max(1, activePath.requiredSkills.length)) * 40);
  const eduScore = eduMet ? 15 : 6;
  const projScore = Math.min(20, projects * 5 + certs * 3 + Math.round(experience * 4));
  const prepMap: Record<string, number> = { none: 2, basic: 7, moderate: 12, ready: 15 };
  const interviewScore = prepMap[interviewPrep] || 5;
  const timeScore = Math.min(10, Math.round((weeklyHours / 20) * (timeframeMonths / Math.max(1, activePath.avgTimeMonths)) * 8));
  const readinessTotal = Math.min(100, skillScore + eduScore + projScore + interviewScore + timeScore);
  const band = readinessTotal >= 75 ? "Competitive" : readinessTotal >= 50 ? "Developing" : "Early Stage";

  const toggleSkill = (skill: string) => {
    setUserSkills((prev) => (prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]));
  };

  const handleChat = (qText: string) => {
    const q = qText.trim();
    if (!q) return;
    const ql = q.toLowerCase();
    let reply = `Based on your goal (${activePath.title}) and ${readinessTotal}/100 readiness, focus next on ${missingSkills.slice(0, 2).join(" & ") || "mock interviews"}.`;
    if (ql.includes("low") || ql.includes("score") || ql.includes("readiness")) {
      reply = `Your Readiness Score for ${activePath.title} is ${readinessTotal}/100 (${band}). Missing skills: ${missingSkills.slice(0, 3).join(", ") || "None"}. Complete 1 project in Experience Builder to raise your score.`;
    } else if (ql.includes("today") || ql.includes("improve")) {
      reply = `Today's plan (${weeklyHours} hrs/week): Spend 60 mins on ${missingSkills[0] || "Mock Interviews"}, pick a challenge in Experience Builder, and check off Month 1 in Roadmap.`;
    } else if (ql.includes("without experience") || ql.includes("fresher")) {
      reply = "Replace prior job experience with proof-of-work: 2–3 GitHub projects, completed Experience Builder challenges, and NAPS apprenticeships in Opportunities.";
    } else if (ql.includes("government") || ql.includes("upsc") || ql.includes("ssc")) {
      reply = "For Indian Govt exams (UPSC/SSC/IBPS): start with NCERT/Quant basics, track only official portals (upsc.gov.in, ssc.gov.in), and take weekly timed mocks.";
    } else if (ql.includes("germany")) {
      reply = "Germany requires degree recognition (Anabin), German A1–B1 (or English for tech), and qualifying for the Opportunity Card or EU Blue Card via make-it-in-germany.com.";
    }
    setChatMessages((prev) => [...prev, { sender: "user", text: q }, { sender: "bot", text: reply }]);
    setChatInput("");
  };

  const completedSteps = activePath.roadmapTemplate.filter((_, idx) => roadmapDone[`${activePath.id}-${idx}`]).length;
  const roadmapPct = Math.round((completedSteps / Math.max(1, activePath.roadmapTemplate.length)) * 100);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-extrabold text-lg">W</div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold tracking-tight text-slate-900 text-lg leading-none">WORKBRIDGE</span>
                  <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">India-First · Global</span>
                </div>
                <p className="text-[11px] text-slate-500 hidden md:block">Choose Your Path. Know Your Chances. Achieve Your Goals.</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                <span>Readiness:</span>
                <span className="font-bold">{readinessTotal}/100</span>
              </div>
              <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200">
                <button type="button" onClick={() => setRole("candidate")} className={`px-2.5 py-1 text-xs font-semibold rounded-md ${role === "candidate" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"}`}>Candidate</button>
                <button type="button" onClick={() => setRole("employer")} className={`px-2.5 py-1 text-xs font-semibold rounded-md ${role === "employer" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"}`}>Employer</button>
              </div>
            </div>
          </div>

          {role === "candidate" && (
            <nav className="flex items-center gap-1.5 flex-wrap pb-2.5 pt-1 text-xs sm:text-sm font-medium">
              {[
                ["pathways", "Pathways"],
                ["probability", "Readiness & Chances"],
                ["roadmap", "Roadmap"],
                ["marketplace", "Opportunities"],
                ["experience", "Experience Builder"],
                ["passport", "Career Passport"],
                ["assistant", "AI Assistant"],
              ].map(([id, label]) => (
                <button key={id} type="button" onClick={() => setActiveTab(id)} className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition ${activeTab === id ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
                  {label}
                </button>
              ))}
            </nav>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {role === "candidate" && (
          <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">End-to-End Career Journey</span>
              <span className="text-xs text-slate-600">Active Goal: <strong className="text-indigo-700">{activePath.title} ({timeframeMonths} Months)</strong></span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-center text-xs font-semibold">
              {["1. Ambition", "2. Assessment", "3. Readiness", "4. Roadmap", "5. Action", "6. Opportunities", "7. Achievement"].map((step, i) => (
                <div key={step} className={`px-2 py-1.5 rounded-lg border ${i < 3 ? "bg-indigo-50 text-indigo-800 border-indigo-200" : "bg-slate-100 text-slate-700 border-slate-200"}`}>{step}</div>
              ))}
            </div>
          </div>
        )}

        {role === "candidate" && activeTab === "pathways" && (
          <section className="space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">Select Your Destination Pathway</h1>
                <p className="text-sm text-slate-600 mt-1">Extensible career taxonomy built for India&apos;s youth, graduates, freshers, and global career builders.</p>
              </div>
              <div className="flex gap-2"><input value={pathSearch} onChange={(e) => setPathSearch(e.target.value)} type="text" placeholder="Search role, exam, or skill..." className="w-full sm:w-64 px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl" /><button type="button" onClick={() => { const t = pathSearch.trim(); if (!t) { notify("Type a career name in the search box first, then click + Add Custom Path."); return; } const newP: Pathway = { id: "custom-" + Date.now(), cat: catFilter === "all" ? "A" : catFilter, title: t, target: "Custom User Pathway", avgTimeMonths: 6, minEducation: "10th_12th", requiredSkills: ["Core Fundamentals", "Practical Projects", "Interview / Exam Prep"], obstacles: "Custom pathway—validate local eligibility and official requirements.", roadmapTemplate: ["Research Eligibility & Syllabus", "Learn Core Fundamentals", "Build Practical Proof-of-Work", "Mock Practice & Portfolio", "Apply to Verified Openings"] }; setPathways([newP, ...pathways]); setSelectedGoalId(newP.id); setPathSearch(""); notify("Added custom pathway: " + t); }} className="px-3 py-2 text-xs font-semibold bg-slate-900 text-white rounded-xl whitespace-nowrap">+ Add Custom Path</button></div>
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button key={c.id} type="button" onClick={() => setCatFilter(c.id)} className={`px-3 py-1.5 rounded-full text-xs font-semibold ${catFilter === c.id ? "bg-indigo-600 text-white" : "bg-white border border-slate-300 text-slate-700"}`}>{c.label}</button>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pathways
                .filter((p) => (catFilter === "all" || p.cat === catFilter) && (!pathSearch || (p.title.toLowerCase().includes(pathSearch.toLowerCase()) || p.target.toLowerCase().includes(pathSearch.toLowerCase()) || p.requiredSkills.some((s) => s.toLowerCase().includes(pathSearch.toLowerCase())))))
                .map((p) => (
                  <div key={p.id} className={`bg-white border rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4 ${p.id === selectedGoalId ? "border-indigo-600 ring-2 ring-indigo-100" : "border-slate-200"}`}>
                    <div>
                      <div className="flex justify-between text-xs mb-2">
                        <span className="px-2 py-0.5 rounded-md font-bold bg-slate-100 text-slate-700">Category {p.cat}</span>
                        <span className="text-slate-500">~{p.avgTimeMonths} mos typical</span>
                      </div>
                      <h3 className="text-base font-bold">{p.title}</h3>
                      <p className="text-xs text-slate-600 mt-1">{p.target}</p>
                      <div className="flex flex-wrap gap-1 mt-3">
                        {p.requiredSkills.slice(0, 4).map((s) => (
                          <span key={s} className="px-2 py-0.5 rounded-full text-[11px] bg-indigo-50 text-indigo-700 font-medium">{s}</span>
                        ))}
                      </div>
                    </div>
                    <button type="button" onClick={() => { setSelectedGoalId(p.id); setActiveTab("probability"); notify("Goal updated!"); }} className={`w-full py-2 rounded-xl text-xs font-semibold text-white ${p.id === selectedGoalId ? "bg-indigo-600" : "bg-slate-900 hover:bg-slate-800"}`}>
                      {p.id === selectedGoalId ? "Selected Goal · View Readiness" : "Choose This Path"}
                    </button>
                  </div>
                ))}
            </div>
          </section>
        )}

        {role === "candidate" && activeTab === "probability" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <h2 className="text-lg font-bold">Goal &amp; Profile Assessment</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Target Goal</label>
                  <select value={selectedGoalId} onChange={(e) => setSelectedGoalId(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">
                    {pathways.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Timeframe</label>
                  <select value={timeframeMonths} onChange={(e) => setTimeframeMonths(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">
                    <option value={6}>6 Months</option><option value={12}>12 Months</option><option value={18}>18 Months</option><option value={24}>24 Months</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Education</label>
                  <select value={education} onChange={(e) => setEducation(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">
                    <option value="10th_12th">10th / 12th Pass</option><option value="iti_diploma">ITI / Diploma</option><option value="bachelors">Bachelor&apos;s</option><option value="masters">Master&apos;s</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Weekly Prep Hours</label>
                  <input type="number" value={weeklyHours} min={1} max={80} onChange={(e) => setWeeklyHours(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Completed Projects</label>
                  <input type="number" value={projects} min={0} max={50} onChange={(e) => setProjects(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Interview / Exam Prep</label>
                  <select value={interviewPrep} onChange={(e) => setInterviewPrep(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">
                    <option value="none">Not Started</option><option value="basic">Basic Practice</option><option value="moderate">Mock Tests</option><option value="ready">Exam / Interview Ready</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Your Existing Skills (Click to toggle)</label>
                <div className="flex flex-wrap gap-1.5">
                  {activePath.requiredSkills.map((skill) => (
                    <button key={skill} type="button" onClick={() => toggleSkill(skill)} className={`px-2.5 py-1 rounded-full text-xs font-medium border ${userSkills.includes(skill) ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-700 border-slate-300"}`}>
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase text-slate-500">Current Readiness Score</span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">{band}</span>
                  </div>
                  <div className="mt-2 text-4xl font-extrabold">{readinessTotal} <span className="text-sm font-semibold text-slate-500">/ 100</span></div>
                  <p className="text-xs text-slate-600 mt-2">Skills ({skillScore}/40) + Education ({eduScore}/15) + Projects ({projScore}/20) + Prep ({interviewScore}/15) + Time ({timeScore}/10)</p>
                </div>
                <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-sm">
                  <div className="text-xs font-semibold uppercase text-slate-300">Achievement Probability</div>
                  <div className="mt-2 text-lg font-bold text-amber-300">Insufficient Validated Outcome Data</div>
                  <p className="text-xs text-slate-300 mt-1.5">Readiness Score is not an arbitrary AI probability. Calibrated probabilities require verified historical cohort outcomes.</p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
                <h3 className="text-sm font-bold">Readiness Dimension Breakdown</h3>
                {[
                  ["Skills Match", skillScore, 40, "bg-indigo-600"],
                  ["Eligibility", eduScore, 15, "bg-sky-500"],
                  ["Projects & Exp", projScore, 20, "bg-emerald-500"],
                  ["Interview / Exam Prep", interviewScore, 15, "bg-amber-500"],
                  ["Time Adequacy", timeScore, 10, "bg-violet-500"],
                ].map(([label, val, max, color]) => (
                  <div key={String(label)}>
                    <div className="flex justify-between text-xs font-semibold mb-1"><span>{label}</span><span>{val}/{max}</span></div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5"><div className={`${color} h-2.5 rounded-full`} style={{ width: `${Math.round((Number(val) / Number(max)) * 100)}%` }} /></div>
                  </div>
                ))}
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900">
                <strong>Potential Obstacles &amp; Disclaimer:</strong> {activePath.obstacles} WORKBRIDGE never guarantees employment or exam selection.
              </div>
            </div>
          </section>
        )}

        {role === "candidate" && activeTab === "roadmap" && (
          <section className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold">Personalized Action Roadmap</h2>
                <p className="text-sm text-slate-600">{activePath.title} · {timeframeMonths} Months</p>
              </div>
              <div className="text-lg font-extrabold text-indigo-600">{roadmapPct}% Complete</div>
            </div>
            {activePath.roadmapTemplate.map((step, idx) => {
              const key = `${activePath.id}-${idx}`;
              const done = Boolean(roadmapDone[key]);
              return (
                <div key={key} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={done} onChange={(e) => setRoadmapDone({ ...roadmapDone, [key]: e.target.checked })} className="w-4 h-4 accent-indigo-600" />
                    <span className={`text-sm font-bold ${done ? "line-through text-slate-400" : "text-slate-900"}`}>Step {idx + 1}: {step}</span>
                  </label>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${done ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{done ? "Completed" : "Pending"}</span>
                </div>
              );
            })}
          </section>
        )}

        {role === "candidate" && activeTab === "marketplace" && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold">Employment &amp; Opportunity Discovery</h2>
              <div className="flex gap-2">
                <select value={marketType} onChange={(e) => setMarketType(e.target.value)} className="px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-xl">
                  <option value="all">All Types</option><option value="Fresher / Entry-Level">Fresher</option><option value="Government">Government</option><option value="Skill-Based">Skill-Based</option><option value="International">International</option><option value="Remote / WFH">Remote</option>
                </select>
                <select value={marketVerify} onChange={(e) => setMarketVerify(e.target.value)} className="px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-xl">
                  <option value="all">All Sources</option><option value="verified">Verified Only</option><option value="third-party">Third-Party</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {opportunities
                .filter((o) => (marketType === "all" || o.type === marketType) && (marketVerify === "all" || (marketVerify === "verified" ? o.verified : !o.verified)))
                .map((o) => (
                  <div key={o.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className={`px-2.5 py-0.5 rounded-full font-bold ${o.verified ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{o.verified ? "Verified Official Source" : "Third-Party / Unverified"}</span>
                      <span className="text-slate-500">{o.type}</span>
                    </div>
                    <h3 className="font-bold text-base">{o.title}</h3>
                    <p className="text-xs font-semibold text-indigo-700">{o.org}</p>
                    <p className="text-xs text-slate-600">{o.location} · {o.salary} · Deadline: {o.deadline}</p>
                    <a href={o.link} target="_blank" rel="noreferrer" className="inline-block text-xs font-bold text-indigo-600 hover:underline pt-1">Official Link →</a>
                  </div>
                ))}
            </div>
          </section>
        )}

        {role === "candidate" && activeTab === "experience" && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold">Practical Experience Builder</h2>
              <div className="flex gap-2">
                {[["all", "All"], ["learning", "Unpaid Learning"], ["paid", "Paid Projects"]].map(([id, lbl]) => (
                  <button key={id} type="button" onClick={() => setExpFilter(id)} className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${expFilter === id ? "bg-slate-900 text-white" : "bg-white border border-slate-300"}`}>{lbl}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {EXPERIENCE_ITEMS.filter((e) => expFilter === "all" || e.category === expFilter).map((e) => (
                <div key={e.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-3">
                  <div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${e.paid ? "bg-emerald-100 text-emerald-800" : "bg-sky-100 text-sky-800"}`}>{e.paid ? `Paid · ${e.stipend}` : "Unpaid Learning Exercise"}</span>
                    <h3 className="font-bold text-sm mt-2">{e.title}</h3>
                    <p className="text-xs text-slate-600 mt-1">{e.desc}</p>
                  </div>
                  <button type="button" onClick={() => { setProjects((p) => p + 1); if (!userSkills.includes(e.skill)) setUserSkills([...userSkills, e.skill]); setPassportItems([{ title: e.title, type: e.paid ? "Paid Project" : "Learning Challenge", date: "2026-12-05" }, ...passportItems]); notify("Added to Career Passport!"); }} className="w-full py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl">
                    Submit Work &amp; Add to Passport
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {role === "candidate" && activeTab === "passport" && (
          <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-xl font-extrabold">Aarav Kumar — Career Passport</h2>
                <p className="text-sm text-slate-600">Target: {activePath.title} · {location} · Readiness: {readinessTotal}/100</p>
              </div>
              <button type="button" onClick={() => notify("Shareable Career Passport link copied!")} className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl">Share Passport</button>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">Verified Skills</h3>
              <div className="flex flex-wrap gap-1.5">{userSkills.map((s) => <span key={s} className="px-2.5 py-1 rounded-full text-xs bg-indigo-50 text-indigo-800 font-medium">{s}</span>)}</div>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">Completed Challenges &amp; Projects</h3>
              <div className="space-y-2">{passportItems.map((it, i) => <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold">{it.title} <span className="font-normal text-slate-500">({it.type} · {it.date})</span></div>)}</div>
            </div>
          </section>
        )}

        {role === "candidate" && activeTab === "assistant" && (
          <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col h-[480px]">
            <div className="px-5 py-3 bg-slate-900 text-white flex justify-between items-center">
              <span className="text-sm font-bold">WORKBRIDGE Career Assistant</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">Deterministic Ready</span>
            </div>
            <div className="px-4 py-2 bg-slate-50 border-b flex gap-2 overflow-x-auto">
              {["Why is my readiness score low?", "What should I do today?", "Can I get a job without experience?", "How to prepare for government exams?"].map((q) => (
                <button key={q} type="button" onClick={() => handleChat(q)} className="shrink-0 px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-full hover:border-indigo-500">{q}</button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-sm">
              {chatMessages.map((m, i) => (
                <div key={i} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm ${m.sender === "user" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-800"}`}>{m.text}</div>
                </div>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); handleChat(chatInput); }} className="p-3 border-t flex gap-2">
              <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Ask about your career path, skills, or readiness..." className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              <button type="submit" className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl">Send</button>
            </form>
          </section>
        )}

        {role === "employer" && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex justify-between items-center">
                <h2 className="text-base font-bold">Employer Verification &amp; Job Posting</h2>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${empVerified ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{empVerified ? "Verified" : "Pending"}</span>
              </div>
              <input value={empOrgName} onChange={(e) => setEmpOrgName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              <button type="button" onClick={() => { setEmpVerified(true); notify("Organisation verified!"); }} className="w-full py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl">Verify Organisation</button>
              <hr />
              <input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Job Title (e.g. Junior Python Dev)" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              <input value={jobLoc} onChange={(e) => setJobLoc(e.target.value)} placeholder="Location" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              <input value={jobSalary} onChange={(e) => setJobSalary(e.target.value)} placeholder="Salary (e.g. ₹4.5 - 6 LPA)" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              <input value={jobSkills} onChange={(e) => setJobSkills(e.target.value)} placeholder="Required Skills (comma-separated)" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              <button type="button" onClick={() => { if (!jobTitle) return; const skillsArr = jobSkills.split(",").map((s) => s.trim()).filter(Boolean); fetch(`${API_BASE}/api/opportunities`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ org_name: empOrgName, title: jobTitle, opportunity_type: "Fresher / Entry-Level", eligibility: "Per Employer", required_skills: skillsArr, location: jobLoc, salary_disclosed: jobSalary || "Not disclosed" }) }).catch(() => {}); setOpportunities([{ id: "opp-" + Date.now(), org: empOrgName, title: jobTitle, type: "Fresher / Entry-Level", eligibility: "Per Employer", skills: skillsArr, experience: "0–1 Years", location: jobLoc, salary: jobSalary || "Not disclosed", deadline: "2026-12-31", link: "https://www.ncs.gov.in/", source: "WORKBRIDGE Employer Portal", verifiedDate: "Live DB", verified: true }, ...opportunities]); setJobTitle(""); notify("Vacancy published to Opportunities!"); }} className="w-full py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-xl">
                Publish to Marketplace
              </button>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <h2 className="text-base font-bold">Candidate Career Passports</h2>
              <div className="p-4 rounded-xl border border-slate-200">
                <div className="flex justify-between"><strong className="text-sm">Aarav Kumar</strong><span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">Readiness {readinessTotal}/100</span></div>
                <p className="text-xs text-slate-600 mt-1">{activePath.title} · {location} · {projects} Projects</p>
              </div>
            </div>
          </section>
        )}
      </main>

      {toast && <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-lg">{toast}</div>}
    </div>
  );
}



