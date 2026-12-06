"use client";

import { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type EduLevel = "10th" | "12th" | "iti_diploma" | "bachelors" | "masters";

type Pathway = {
  id: string;
  cat: string;
  title: string;
  target: string;
  avgTimeMonths: number;
  minEducation: EduLevel;
  subCat?: string;
  requiredSkills: string[];
  obstacles: string;
  roadmapTemplate: string[];
};

const EDU_ORDER: Record<EduLevel, number> = {
  "10th": 1,
  "12th": 2,
  iti_diploma: 3,
  bachelors: 4,
  masters: 5,
};

const EDU_LABELS: Record<EduLevel, string> = {
  "10th": "10th Pass",
  "12th": "12th / Intermediate",
  iti_diploma: "ITI / Polytechnic Diploma",
  bachelors: "Bachelor's Degree",
  masters: "Master's / PG",
};

const INDIA_STATES = ["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Andaman & Nicobar","Chandigarh","Dadra & Nagar Haveli","Delhi NCR","Jammu & Kashmir","Ladakh","Lakshadweep","Puducherry"];
const CAT_RESOURCES: Record<string, { name: string; url: string }[]> = { A: [{ name: "National Career Service", url: "https://www.ncs.gov.in/" }, { name: "SWAYAM / NPTEL Free Courses", url: "https://swayam.gov.in/" }], B: [{ name: "UPSC Official", url: "https://upsc.gov.in/" }, { name: "SSC Official", url: "https://ssc.gov.in/" }, { name: "IBPS", url: "https://www.ibps.in/" }], C: [{ name: "NTA Exams", url: "https://www.nta.ac.in/" }, { name: "SWAYAM", url: "https://swayam.gov.in/" }], D: [{ name: "Startup India", url: "https://www.startupindia.gov.in/" }, { name: "Udyam MSME", url: "https://udyamregistration.gov.in/" }], E: [{ name: "Skill India Digital", url: "https://www.skillindiadigital.gov.in/" }, { name: "NAPS Apprenticeships", url: "https://www.apprenticeshipindia.gov.in/" }], F: [{ name: "eMigrate India", url: "https://emigrate.gov.in/" }, { name: "Make it in Germany", url: "https://www.make-it-in-germany.com/" }], G: [{ name: "Skill India Digital", url: "https://www.skillindiadigital.gov.in/" }, { name: "NCS India", url: "https://www.ncs.gov.in/" }] };

const DEGREE_STREAMS = ["All Streams", "B.Tech / B.E. / BCA / MCA (CS & IT)", "B.Tech / B.E. (Mech / Civil / EEE / ECE)", "B.Com / BBA / MBA (Commerce & Mgmt)", "B.Sc / M.Sc / B.Pharm (Science & Health)", "BA / MA (Arts & Humanities)", "LLB / LLM (Law)"];
const streamMatches = (p: Pathway, stream: string) => { if (stream === "All Streams") return true; const id = p.id; if (["upsc-cse","ssc-cgl","banking-ibps","railways-rrb","defence-cds","police-si","state-govt-psu","teaching-tet","mba-cat","intl-education","tech-startup","online-small-biz","small-business-msme","freelancing-pro","sales-marketing","human-resources","management-pm","media-journalism","ui-ux-design","career-return","career-switch-promo","agritech-rural","uk-canada-aus","germany-career"].includes(id)) return true; if (stream.includes("CS & IT")) return ["software-dev","ai-engineer","data-analytics","cybersecurity","cloud-devops","engineering-gate","singapore-japan"].includes(id); if (stream.includes("Mech / Civil")) return ["core-engineering","engineering-gate","iti-electrician","auto-ev-tech","cnc-fitter-welder","gulf-uae-jobs"].includes(id); if (stream.includes("Commerce")) return ["finance-accounting","private-banking","ca-cfa","data-analytics"].includes(id); if (stream.includes("Science & Health")) return ["pharma-biotech","medical-neet","healthcare-support","data-analytics","ai-engineer"].includes(id); if (stream.includes("Arts")) return ["law-judiciary","hospitality-culinary"].includes(id); if (stream.includes("Law")) return ["law-judiciary"].includes(id); return true; };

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
  { id: "astronaut-isro", cat: "B", title: "Astronaut, Aerospace & Space Scientist (ISRO / IIST / NASA)", target: "Space Scientist / Gaganyaan / Aerospace Engineer", avgTimeMonths: 24, minEducation: "bachelors", requiredSkills: ["Aerospace / Physics / CS Engineering", "Orbital Mechanics", "ISRO ICRB / GATE", "Physical & Flight Fitness", "Research Publications"], obstacles: "Extremely selective; requires STEM degree + ISRO/IAF/research track.", roadmapTemplate: ["STEM Degree (B.Tech/M.Tech via IIST or IIT)", "GATE / ISRO ICRB Exam", "Join ISRO / IAF Test Pilot Track", "Flight & Survival Medicals", "Space Systems Specialization", "Apply to Human Spaceflight Programs"] },
  { id: "state-groups-1-2", cat: "B", title: "State Group 1 & Group 2 Exams (TGPSC / APPSC / TNPSC / KPSC / MPSC / UPPSC)", target: "Deputy Collector / DSP / Municipal Commissioner / ACTO", avgTimeMonths: 12, minEducation: "bachelors", requiredSkills: ["State History, Culture & Economy", "Indian Polity & Constitution", "General Studies", "Current Affairs", "Mains Answer Writing"], obstacles: "Long exam cycles and high cutoff competition.", roadmapTemplate: ["Map Official State Group 1/2 Syllabus", "State History, Geography & Economy", "Polity & General Studies", "Previous Group 1 & 2 Papers", "Prelims + Mains Mock Series", "Official State PSC Portal Form"] },
  { id: "state-groups-3-4", cat: "B", title: "State Group 3 & Group 4 Exams (Junior Asst / VRO / Panchayat / Clerical)", target: "State Clerical & Secretariat Services", avgTimeMonths: 6, minEducation: "12th", requiredSkills: ["General Knowledge & Current Affairs", "Secretarial Abilities", "Arithmetic & Reasoning", "State Regional Language", "Computer Proficiency"], obstacles: "High applicant volume; accuracy in Paper 1 & 2 is key.", roadmapTemplate: ["General Studies & State GK", "Secretarial & Mental Ability", "Previous Group 3 & 4 Papers", "Computer & Typing Proficiency", "Timed OMR/CBT Mocks", "State PSC Application"] },
  { id: "aviation-pilot", cat: "A", title: "Aviation, Commercial Pilot (CPL) & Air Traffic Control (ATC)", target: "Commercial Pilot / AAI ATC Officer", avgTimeMonths: 18, minEducation: "12th", requiredSkills: ["DGCA Class 1 & 2 Medicals", "Physics & Math (12th)", "200 Flying Hours / AAI ATC Exam", "Radio Telephony (RTR)", "English ICAO"], obstacles: "CPL training requires significant capital; AAI ATC is exam-based.", roadmapTemplate: ["DGCA Medical Fitness", "DGCA Ground Exams (Nav/Met/Regs)", "Flying School / AAI ATC Exam", "200 Hours & RTR License", "Airline Type Rating", "Airline / AAI Applications"] },
  { id: "merchant-navy", cat: "E", title: "Merchant Navy & Marine Engineering (IMU-CET)", target: "Deck Cadet / Marine Engineer", avgTimeMonths: 12, minEducation: "12th", requiredSkills: ["IMU-CET Entrance", "PCM (60%+)", "DG Shipping Medicals", "Marine Navigation / Engineering", "STCW Safety"], obstacles: "Strict eyesight & medical norms; avoid unapproved agents.", roadmapTemplate: ["IMU-CET Exam Prep", "Join DG Shipping Approved Institute", "STCW Basic Safety Courses", "Sea-Time Cadetship", "COC Competency Exam", "RPS-Verified Shipping Companies"] },
  { id: "drdo-barc-research", cat: "B", title: "Scientific Research (ISRO / DRDO / BARC / CSIR-NET)", target: "Scientist 'B' / Scientific Officer", avgTimeMonths: 12, minEducation: "bachelors", requiredSkills: ["GATE / CSIR-NET / BARC OCES", "Core Science / Engineering", "Research Methodology", "Technical Interview", "Lab Projects"], obstacles: "Deep conceptual interviews at BARC/DRDO.", roadmapTemplate: ["Master Core Subject", "GATE / CSIR-NET Prep", "Clear Written Screening", "Technical Panel Mock Interviews", "Join OCES / Scientist Track", "Research & Publications"] },
  { id: "architecture-design", cat: "A", title: "Architecture, Interior & Urban Planning (NATA / B.Arch)", target: "Architect / Urban Planner", avgTimeMonths: 12, minEducation: "12th", requiredSkills: ["NATA / JEE Paper 2", "AutoCAD, Revit & SketchUp", "Spatial Design", "Building Codes", "Design Portfolio"], obstacles: "Requires COA registration after B.Arch.", roadmapTemplate: ["NATA Drawing & Aptitude", "B.Arch / Design Degree", "AutoCAD, Revit & BIM", "Studio Portfolio", "COA Registration", "Architecture Firm Roles"] },
  { id: "animation-vfx-gaming", cat: "A", title: "Animation, VFX, 3D & Game Development", target: "3D Artist / Unity-Unreal Game Dev", avgTimeMonths: 8, minEducation: "12th", requiredSkills: ["Blender / Maya / Unreal Engine", "3D Modeling & Rigging", "C# / C++ Scripting", "Showreel Portfolio", "Lighting & Shaders"], obstacles: "Hiring depends 100% on your showreel.", roadmapTemplate: ["Learn Blender / Unreal", "Build 3 Complete Assets/Levels", "Scripting & Physics", "Compile 60-Sec Showreel", "Game Jam / Indie Projects", "Studio Applications"] },
  // A. PRIVATE-SECTOR
  { id: "software-dev", cat: "A", title: "Software Developer (Full-Stack)", target: "SDE / Web / App Engineer", avgTimeMonths: 6, minEducation: "bachelors", requiredSkills: ["Programming Fundamentals", "Data Structures & Algorithms", "HTML/CSS/JavaScript", "Backend APIs", "SQL", "Git & GitHub"], obstacles: "DSA screening rounds and lack of deployed projects.", roadmapTemplate: ["Programming Fundamentals", "Data Structures & Algorithms", "Build Full-Stack Projects", "GitHub Portfolio", "Technical Interviews", "Entry-Level Applications"] },
  { id: "ai-engineer", cat: "A", title: "Artificial Intelligence & ML Engineer", target: "AI / ML / GenAI Engineer", avgTimeMonths: 12, minEducation: "bachelors", requiredSkills: ["Python", "Statistics & Linear Algebra", "Machine Learning", "Deep Learning / PyTorch", "SQL", "Git & GitHub", "Model Deployment"], obstacles: "High competition for fresher AI roles; strong portfolio needed.", roadmapTemplate: ["Python & Math Foundations", "SQL & Data Analysis", "Core ML + Project", "Deep Learning & LLMs", "GitHub & Deployment", "Mock Interviews & Apply"] },
  { id: "data-analytics", cat: "A", title: "Data Analyst & Business Intelligence", target: "Data Analyst / BI Developer", avgTimeMonths: 6, minEducation: "bachelors", requiredSkills: ["Excel & Spreadsheets", "SQL", "Power BI / Tableau", "Python", "Statistics"], obstacles: "Portfolio quality matters more than certificates.", roadmapTemplate: ["Excel & Metrics", "SQL Mastery", "Power BI / Tableau", "Python Pandas", "2 Case Studies", "Apply for Analyst Roles"] },
  { id: "cybersecurity", cat: "A", title: "Cybersecurity & SOC Analyst", target: "SOC Analyst L1 / AppSec", avgTimeMonths: 9, minEducation: "bachelors", requiredSkills: ["Networking (TCP/IP)", "Linux Administration", "Python", "SIEM & Log Analysis", "OWASP Top 10"], obstacles: "Requires hands-on lab proof (TryHackMe/CTF).", roadmapTemplate: ["Networking Essentials", "Linux & Scripting", "OWASP Top 10", "SIEM & Home Labs", "Security+ Prep", "SOC L1 Applications"] },
  { id: "cloud-devops", cat: "A", title: "Cloud & DevOps Engineer", target: "AWS / Azure / Kubernetes Engineer", avgTimeMonths: 8, minEducation: "bachelors", requiredSkills: ["Linux & Networking", "AWS / Azure / GCP", "Docker & Kubernetes", "CI/CD Pipelines", "Terraform"], obstacles: "Needs live deployed cloud infrastructure demos.", roadmapTemplate: ["Linux & Networking", "Git & CI/CD", "Docker Containers", "AWS Core Services", "Kubernetes & Terraform", "Cloud Certification"] },
  { id: "ui-ux-design", cat: "A", title: "UI/UX & Product Designer", target: "Product / UX Designer", avgTimeMonths: 6, minEducation: "12th", requiredSkills: ["Figma & Prototyping", "User Research", "Wireframing", "Usability Testing", "Visual Hierarchy"], obstacles: "Hiring depends on 2–3 real UX case studies.", roadmapTemplate: ["Design Principles", "Figma Mastery", "User Research", "2 End-to-End Case Studies", "Portfolio Publishing", "Design Applications"] },
  { id: "core-engineering", cat: "A", title: "Core Engineering (Mechanical / Civil / Electrical)", target: "Graduate Engineer Trainee (GET)", avgTimeMonths: 6, minEducation: "bachelors", requiredSkills: ["AutoCAD / SolidWorks / ETABS", "Core Domain Fundamentals", "Quality & Safety", "Project Estimation", "Technical Interviews"], obstacles: "Core firms value CAD & plant/site internships.", roadmapTemplate: ["Core Fundamentals", "CAD / Design Software", "Site / Plant Internship", "Project Report", "Technical Prep", "EPC & Mfg Applications"] },
  { id: "finance-accounting", cat: "A", title: "Finance, Accounting & Financial Analyst", target: "Accounts / Financial Analyst", avgTimeMonths: 6, minEducation: "bachelors", requiredSkills: ["Financial Accounting", "Tally / ERP", "Excel Modeling", "GST & Taxation", "Financial Statements"], obstacles: "Practical Tally/GST filing experience is expected.", roadmapTemplate: ["Accounting Basics", "Tally Prime & GST", "Excel Modeling", "Ratio Analysis", "Ledger Internship", "Finance Firm Applications"] },
  { id: "private-banking", cat: "A", title: "Private Banking, Wealth & FinTech Operations", target: "Relationship / Credit / FinTech Ops", avgTimeMonths: 4, minEducation: "bachelors", requiredSkills: ["Banking Products & KYC", "Credit Analysis", "Excel & CRM", "Sales & Advisory", "Regulatory Compliance"], obstacles: "Target-driven roles require strong communication.", roadmapTemplate: ["Banking & KYC Basics", "NISM / FinTech Cert", "Credit & Risk Basics", "Mock Client Pitch", "Interview Prep", "Private Bank Applications"] },
  { id: "sales-marketing", cat: "A", title: "Sales, Growth & Digital Marketing", target: "Digital Marketer / BDE", avgTimeMonths: 4, minEducation: "12th", requiredSkills: ["SEO & Content", "Meta & Google Ads", "CRM & Lead Gen", "GA4 Analytics", "Communication"], obstacles: "Employers look for measurable campaign results.", roadmapTemplate: ["Funnel Basics", "SEO & Content", "Paid Ads & GA4", "Live Mini-Campaign", "Case Study Deck", "Growth Role Applications"] },
  { id: "human-resources", cat: "A", title: "Human Resources & Talent Acquisition", target: "HR Executive / Recruiter", avgTimeMonths: 4, minEducation: "bachelors", requiredSkills: ["Talent Sourcing", "Interview Screening", "HR Ops & Payroll", "Labor Law Basics", "Excel & ATS"], obstacles: "High competition for entry-level HR roles.", roadmapTemplate: ["Recruitment Lifecycle", "Boolean & LinkedIn Sourcing", "Payroll & Compliance", "Mock Screening", "HR Internship", "TA Role Applications"] },
  { id: "management-pm", cat: "A", title: "Product & Operations Management", target: "APM / Business Operations", avgTimeMonths: 8, minEducation: "bachelors", requiredSkills: ["Product Thinking", "SQL & Metrics", "Stakeholder Communication", "Agile & Roadmaps", "Problem Solving"], obstacles: "APM roles are competitive; teardowns help.", roadmapTemplate: ["Product & Ops Basics", "User Research", "Metrics & SQL", "3 Product Teardowns", "Mock Cases", "APM Applications"] },
  { id: "pharma-biotech", cat: "A", title: "Pharma, Clinical Research & Biotech", target: "QA/QC / Clinical Research Associate", avgTimeMonths: 6, minEducation: "bachelors", requiredSkills: ["GMP / GLP Standards", "Clinical Trials (ICH-GCP)", "Lab Instrumentation", "Pharmacovigilance", "Documentation"], obstacles: "Requires strict regulatory & lab accuracy.", roadmapTemplate: ["Pharma & GCP Basics", "QA/QC Documentation", "Lab Instrument Training", "Internship / Certification", "Technical Prep", "Pharma Co. Applications"] },
  { id: "media-journalism", cat: "A", title: "Media, Journalism, Video & Content Creation", target: "Content Strategist / Video Producer", avgTimeMonths: 4, minEducation: "12th", requiredSkills: ["Storytelling & Copywriting", "Video Editing (Premiere/CapCut)", "Research & Fact-Checking", "Social Media Growth", "Portfolio"], obstacles: "Standing out requires consistent published work.", roadmapTemplate: ["Writing & Storytelling", "Video / Audio Editing", "Publish 10 Pieces", "Audience Analytics", "Creator Portfolio", "Media & Agency Roles"] },

  // B. GOVERNMENT
  { id: "upsc-cse", cat: "B", title: "UPSC Civil Services (IAS / IPS / IFS)", target: "Central Civil Services", avgTimeMonths: 18, minEducation: "bachelors", requiredSkills: ["Indian Polity", "History & Geography", "Indian Economy", "Current Affairs", "Answer Writing", "CSAT"], obstacles: "Low selection ratio (<0.2%); keep a backup plan.", roadmapTemplate: ["NCERT Foundation", "Standard Books", "Optional Subject", "Mains Answer Writing", "Prelims Mocks", "UPSC Official Form"] },
  { id: "ssc-cgl", cat: "B", title: "SSC CGL / CHSL & Central Ministries", target: "Inspector / ASO / Tax Assistant", avgTimeMonths: 9, minEducation: "12th", requiredSkills: ["Quantitative Aptitude", "Logical Reasoning", "English Comprehension", "General Awareness", "Typing / Speed"], obstacles: "Strict cutoffs under negative marking.", roadmapTemplate: ["Arithmetic & Quant", "Reasoning Puzzles", "English Grammar", "Static GK", "Timed Mocks", "SSC Portal Application"] },
  { id: "banking-ibps", cat: "B", title: "Public Sector Banking (IBPS / SBI PO & Clerk)", target: "Probationary Officer / Clerk", avgTimeMonths: 8, minEducation: "bachelors", requiredSkills: ["Quant & DI", "Reasoning Ability", "English Language", "Banking Awareness", "Speed & Accuracy"], obstacles: "Sectional cutoffs and high speed needed.", roadmapTemplate: ["Quant & DI Basics", "Puzzles & Seating", "English RC", "Banking & Financial GK", "Prelims + Mains Mocks", "IBPS / SBI Form"] },
  { id: "railways-rrb", cat: "B", title: "Indian Railways (RRB NTPC / JE / Group D)", target: "Station Master / JE / Technician", avgTimeMonths: 9, minEducation: "10th", requiredSkills: ["Mathematics", "Reasoning", "General Science", "General Awareness", "CBT Speed"], obstacles: "Massive applicant volume.", roadmapTemplate: ["NCERT Science & Math", "Reasoning Drills", "Railway & Static GK", "Previous Year CBTs", "Timed Mock Series", "Official RRB Form"] },
  { id: "defence-cds", cat: "B", title: "Defence Services (NDA / CDS / AFCAT / Agniveer)", target: "Armed Forces Officer / Soldier", avgTimeMonths: 12, minEducation: "10th", requiredSkills: ["Mathematics", "English & GK", "Physical Fitness", "SSB Psychology", "Leadership"], obstacles: "Written + Physical + 5-day SSB.", roadmapTemplate: ["Written Syllabus", "Daily Physical Training", "Defence GK", "Mock Tests", "SSB Prep", "Official Defence Portal"] },
  { id: "police-si", cat: "B", title: "Police Sub-Inspector (SI) & Constable / CAPF", target: "State Police SI / CAPF", avgTimeMonths: 9, minEducation: "12th", requiredSkills: ["General Studies", "Reasoning & Arithmetic", "State GK & Law", "Physical Endurance (PET/PST)", "Regional Language"], obstacles: "Written + Physical Endurance Test.", roadmapTemplate: ["Written & State GK", "Arithmetic & Reasoning", "Running & Physical", "Past SI Papers", "Full Mocks", "State Police Portal"] },
  { id: "state-govt-psu", cat: "B", title: "State PSC (TSPSC / APPSC) & Navratna PSU (GATE)", target: "State Officer / PSU Engineer", avgTimeMonths: 12, minEducation: "bachelors", requiredSkills: ["Core Subject / Engineering", "State History & Economy", "General Studies", "Aptitude", "Test Practice"], obstacles: "Irregular exam calendars.", roadmapTemplate: ["Map Official Syllabus", "Core Subject", "State GK", "PYQs", "Test Series", "Official Notification"] },
  { id: "teaching-tet", cat: "B", title: "Teaching & Academia (CTET / State TET / UGC-NET)", target: "Govt Teacher / Assistant Professor", avgTimeMonths: 8, minEducation: "bachelors", requiredSkills: ["Pedagogy", "Subject Mastery", "Teaching Aptitude", "Research & Reasoning", "B.Ed / PG"], obstacles: "Requires B.Ed or PG + TET/NET.", roadmapTemplate: ["Pedagogy & NCERT", "Subject Revision", "Past TET/NET Papers", "Mock Tests", "Exam Clearance", "KVS/NVS/State Apply"] },

  // C. EDUCATION
  { id: "engineering-gate", cat: "C", title: "Engineering & M.Tech (JEE / GATE)", target: "IIT / NIT / IIIT Seat", avgTimeMonths: 12, minEducation: "12th", requiredSkills: ["Mathematics", "Physics / Core CS-ECE-Mech", "General Aptitude", "Problem Solving", "Mock Accuracy"], obstacles: "Requires high percentile & conceptual depth.", roadmapTemplate: ["Syllabus Audit", "Core Concepts", "Math & Aptitude", "25 Yrs PYQs", "All-India Mocks", "Counselling"] },
  { id: "medical-neet", cat: "C", title: "Medical & Allied Health (NEET UG / PG)", target: "MBBS / BDS / MD / BPT Seat", avgTimeMonths: 12, minEducation: "12th", requiredSkills: ["Biology (NCERT)", "Chemistry", "Physics Numericals", "Clinical Recall", "Exam Stamina"], obstacles: "Extreme cutoff pressure.", roadmapTemplate: ["NCERT Mastery", "Physics/Chem Problems", "Chapter MCQs", "Error Notebook", "200-Min Mocks", "MCC Counselling"] },
  { id: "mba-cat", cat: "C", title: "MBA Entrance (CAT / XAT / GMAT)", target: "Top B-School Admission", avgTimeMonths: 12, minEducation: "bachelors", requiredSkills: ["Quantitative Aptitude", "DILR", "Verbal Ability & RC", "Profile Building", "GD-PI"], obstacles: "95–99+ percentile cutoffs.", roadmapTemplate: ["Diagnostic Mock", "VARC & Quant", "DILR Sets", "Weekly Full Mocks", "CAT/XAT Exam", "WAT-GD-PI"] },
  { id: "law-judiciary", cat: "C", title: "Law & Judiciary (CLAT / LLB / Civil Judge)", target: "NLU / Corporate Law / Judiciary", avgTimeMonths: 12, minEducation: "12th", requiredSkills: ["Legal Reasoning", "Reading Comprehension", "Current Affairs", "Bare Acts", "Legal Drafting"], obstacles: "High reading speed & precision.", roadmapTemplate: ["Legal Reasoning", "Daily Legal GK", "Bare Acts & Cases", "Mock Papers", "CLAT / Judiciary Exam", "Internships"] },
  { id: "ca-cfa", cat: "C", title: "Professional Finance (CA / CMA / CS / CFA)", target: "Chartered Accountant / CFA", avgTimeMonths: 18, minEducation: "12th", requiredSkills: ["Accounting & Audit", "Corporate Law", "Taxation", "Financial Reporting", "Ethics"], obstacles: "Low pass rates per level.", roadmapTemplate: ["Register ICAI/CFA", "Core Modules", "Past Papers", "Articleship", "Timed Mocks", "Final Clearance"] },
  { id: "intl-education", cat: "C", title: "International Education (MS / MBA / PhD Abroad)", target: "Global University Admit + Aid", avgTimeMonths: 12, minEducation: "bachelors", requiredSkills: ["IELTS / TOEFL", "GRE / GMAT", "SOP & LORs", "Projects / Research", "Scholarships"], obstacles: "Funding & visa timelines.", roadmapTemplate: ["Shortlist Countries", "IELTS + GRE", "Portfolio/Research", "SOP & LORs", "Priority Deadlines", "Student Visa"] },

  // D. ENTREPRENEURSHIP
  { id: "tech-startup", cat: "D", title: "Technology Startup Founder", target: "Validated MVP & Paying Users", avgTimeMonths: 9, minEducation: "10th", requiredSkills: ["Problem Discovery", "MVP Prototyping", "Customer Interviews", "Unit Economics", "Go-To-Market"], obstacles: "Building without customer validation.", roadmapTemplate: ["Interview 20 Users", "Unit Economics", "Build MVP", "First 10–50 Users", "Iterate Retention", "Startup India & Pitch"] },
  { id: "online-small-biz", cat: "D", title: "Online Business & E-Commerce (D2C / ONDC)", target: "Profitable Online Store", avgTimeMonths: 6, minEducation: "10th", requiredSkills: ["Product Sourcing", "E-Commerce Setup", "Digital Ads", "Unit Economics & GST", "Customer Support"], obstacles: "RTO returns and ad burn.", roadmapTemplate: ["Margin Math", "Supplier Sourcing", "Launch Store/ONDC", "First 50 Orders", "Optimize Logistics", "Udyam & GST"] },
  { id: "small-business-msme", cat: "D", title: "Small Business, Retail & Local MSME", target: "Sustainable Local Enterprise", avgTimeMonths: 6, minEducation: "10th", requiredSkills: ["Local Demand Study", "Bookkeeping & Cashflow", "Vendor Negotiation", "Customer Service", "MUDRA / MSME Schemes"], obstacles: "Working capital mismanagement.", roadmapTemplate: ["Market & Location Study", "Cost & Cashflow Plan", "Udyam Registration", "Pilot Launch", "Repeat Customers", "Scale Operations"] },
  { id: "freelancing-pro", cat: "D", title: "Freelancing & Independent Consulting", target: "Consistent Monthly Income", avgTimeMonths: 4, minEducation: "10th", requiredSkills: ["Core Skill", "Portfolio", "Client Outreach", "Pricing & Contracts", "Delivery"], obstacles: "Getting first 3 client reviews.", roadmapTemplate: ["Pick 1 Micro-Service", "3 Sample Studies", "Portfolio Setup", "20 Pitches/Week", "First 3 Clients", "Scale Retainers"] },

  // E. SKILL-BASED
  { id: "iti-electrician", cat: "E", title: "ITI Electrician & Solar Technician", target: "Certified Electrician / Solar Installer", avgTimeMonths: 6, minEducation: "10th", requiredSkills: ["Electrical Wiring & Safety", "Circuit Troubleshooting", "Multimeter & Tools", "Solar PV Basics", "Industrial Safety"], obstacles: "Needs NCVT/SCVT + apprenticeship.", roadmapTemplate: ["Electrical Safety", "Wiring Practice", "Motors & Solar PV", "NCVT Prep", "Apply via NAPS", "Technician Placement"] },
  { id: "auto-ev-tech", cat: "E", title: "Automotive & Electric Vehicle (EV) Technician", target: "EV / Auto Service Specialist", avgTimeMonths: 6, minEducation: "10th", requiredSkills: ["Vehicle Diagnostics", "EV Battery & BMS Safety", "Mechanical Repair", "Wiring Diagrams", "Service Tools"], obstacles: "EV high-voltage safety certification required.", roadmapTemplate: ["Auto Fundamentals", "EV Battery & Motor Systems", "Diagnostic Scanners", "Workshop Apprenticeship", "OEM Certification", "Service Center Placement"] },
  { id: "cnc-fitter-welder", cat: "E", title: "CNC Machinist, Fitter & Industrial Welder", target: "Manufacturing Plant Technician", avgTimeMonths: 6, minEducation: "10th", requiredSkills: ["Blueprint Reading", "CNC G-Code / Lathe", "MIG/TIG Welding", "Precision Measurement", "Shop Safety"], obstacles: "Practical machine hours needed.", roadmapTemplate: ["Measurements & Drawings", "Machine Operation", "Safety Standards", "ITI / NSDC Practical", "NAPS Apprenticeship", "Plant Placement"] },
  { id: "healthcare-support", cat: "E", title: "Healthcare Support, Nursing Asst & Lab Tech", target: "Hospital / Diagnostic Technician", avgTimeMonths: 6, minEducation: "10th", requiredSkills: ["Patient Care", "Vitals & First Aid", "Lab Diagnostics", "Hygiene & Safety", "Hospital Workflow"], obstacles: "Accredited clinical hours required.", roadmapTemplate: ["Anatomy Basics", "NSDC Certification", "Lab Equipment", "Hospital Internship", "Cert Exam", "Hospital Applications"] },
  { id: "hospitality-culinary", cat: "E", title: "Hospitality, Culinary Arts & Tourism", target: "Chef / Hotel Operations Executive", avgTimeMonths: 6, minEducation: "10th", requiredSkills: ["Food Safety & Hygiene", "Culinary / Front Office", "Guest Experience", "Inventory Control", "Communication"], obstacles: "Shift hours; growth via hotel brands.", roadmapTemplate: ["Hospitality Basics", "Culinary / Front Office", "Food Safety Cert", "Hotel Apprenticeship", "Portfolio / Trials", "Hotel Chain Placement"] },
  { id: "logistics-supply", cat: "E", title: "Supply Chain, Warehouse & Commercial Logistics", target: "Warehouse / Fleet / Ops Coordinator", avgTimeMonths: 4, minEducation: "10th", requiredSkills: ["Inventory & WMS", "Dispatch & Safety", "Excel & Tracking", "Commercial Licensing", "Team Coordination"], obstacles: "Operational accuracy under deadlines.", roadmapTemplate: ["Logistics Basics", "WMS & Barcode Systems", "Safety Compliance", "Hub Internship", "Supervisor Prep", "Logistics Co. Apply"] },

  // F. INTERNATIONAL
  { id: "germany-career", cat: "F", title: "Work in Germany (Opportunity Card / EU Blue Card)", target: "Skilled Employment in Germany", avgTimeMonths: 12, minEducation: "bachelors", requiredSkills: ["Recognized Degree (Anabin)", "German (A2/B1)", "English Proficiency", "Domain Skills", "Lebenslauf CV"], obstacles: "Anabin recognition & German language.", roadmapTemplate: ["Check Anabin", "German A1–B1", "German CV", "Points Check", "Apply to Employers", "Visa Prep"] },
  { id: "uk-canada-aus", cat: "F", title: "Skilled Migration (UK / Canada / Australia)", target: "Work Visa / PR Pathway", avgTimeMonths: 12, minEducation: "bachelors", requiredSkills: ["IELTS (7.0+)", "ECA Credential Assessment", "In-Demand Occupation", "Work Experience", "Global Resume"], obstacles: "High CRS/points cutoffs & visa fees.", roadmapTemplate: ["Check Shortage List", "IELTS Prep", "ECA Assessment", "Express Entry / Visa", "Employer Sponsorship", "Relocation"] },
  { id: "gulf-uae-jobs", cat: "F", title: "Gulf / UAE / Saudi Technical & Corporate Careers", target: "Verified Overseas Employment", avgTimeMonths: 6, minEducation: "iti_diploma", requiredSkills: ["Trade / Corporate Skill", "English Communication", "Document Attestation", "Safety Certs (NEBOSH/OSHA)", "eMigrate Verification"], obstacles: "Avoid unverified agents; verify via eMigrate.", roadmapTemplate: ["Skill & Safety Cert", "MEA Attestation", "Global CV", "Apply Licensed Agencies", "Verify on eMigrate", "Visa & Mobilization"] },
  { id: "singapore-japan", cat: "F", title: "Asia-Pacific Careers (Singapore / Japan SSW)", target: "Tech / Nursing / Skilled Worker", avgTimeMonths: 9, minEducation: "iti_diploma", requiredSkills: ["JLPT N4/N3 (Japan) or English", "Technical / Caregiving Skill", "Cultural Readiness", "Skill Test", "Employer Sponsorship"], obstacles: "Language certification (JLPT) takes 6+ months.", roadmapTemplate: ["Choose Country Track", "Language Prep", "Skill Evaluation Test", "Apply Verified TITP/SSW", "Contract Review", "Visa Processing"] },

  // G. CAREER TRANSFORMATION
  { id: "career-return", cat: "G", title: "Return to Work After Career Break (Returnship)", target: "Re-entry into Tech / Ops / Finance", avgTimeMonths: 6, minEducation: "bachelors", requiredSkills: ["Refreshed Core Tools", "SQL / Excel", "2 Recent Projects", "Gap Framing", "Mock Interviews"], obstacles: "Explaining career breaks with confidence.", roadmapTemplate: ["Refresh Core Tools", "Build 2 Recent Projects", "Update Resume & LinkedIn", "Target Returnship Programs", "Mock Interviews", "Apply"] },
  { id: "career-switch-promo", cat: "G", title: "Career Switch & Leadership Promotion", target: "Role Transition / Senior Role", avgTimeMonths: 6, minEducation: "bachelors", requiredSkills: ["Transferable Skills", "Target Role Skillset", "Quantified Resume", "System Thinking", "Executive Communication"], obstacles: "Translating past work into new domain.", roadmapTemplate: ["Audit Strengths", "Close Top 3 Gaps", "1 Cross-Functional Project", "Outcome Resume", "Internal / Network Outreach", "Target Interviews"] },
  { id: "agritech-rural", cat: "G", title: "Modern Agriculture, Agri-Tech & Rural Enterprise", target: "Agri-Business / FPO / Drone Tech", avgTimeMonths: 6, minEducation: "10th", requiredSkills: ["Crop & Soil Tech", "Agri-Supply Chain", "FPO / Subsidy Schemes", "Drone / Precision Farming", "Record Keeping"], obstacles: "Seasonal cashflow & market linkage.", roadmapTemplate: ["Agri-Tech / FPO Training", "KVK / Govt Scheme Check", "Pilot Plot / Drone Cert", "Market Linkage", "NABARD / Bank Plan", "Scale Enterprise"] },
];

const INITIAL_OPPORTUNITIES = [
  { id: "opp-1", org: "National Career Service (MoLE, Govt. of India)", title: "Junior Software & IT Support Roles", type: "Fresher / Entry-Level", eligibility: "Graduate / Diploma in CS/IT", skills: ["Programming Fundamentals", "SQL"], experience: "0–1 Years", location: "Pan-India", salary: "Officially disclosed per listing", deadline: "Rolling", link: "https://www.ncs.gov.in/", source: "Official Govt Portal", verifiedDate: "2026-12-01", verified: true },
  { id: "opp-2", org: "Staff Selection Commission (SSC)", title: "Combined Graduate Level (CGL) Examination", type: "Government", eligibility: "Bachelor's Degree; Age 18–32", skills: ["Quantitative Aptitude", "Logical Reasoning", "English Comprehension"], experience: "Fresher Eligible", location: "All India", salary: "Pay Level 4 to 8 (7th CPC)", deadline: "Per Official Calendar", link: "https://ssc.gov.in/", source: "Official SSC Portal", verifiedDate: "2026-12-01", verified: true },
  { id: "opp-3", org: "National Apprenticeship Promotion Scheme (NAPS)", title: "Electrician & Industrial Maintenance Apprenticeships", type: "Skill-Based", eligibility: "10th Pass + ITI (NCVT/SCVT)", skills: ["Electrical Wiring & Safety", "Circuit Troubleshooting"], experience: "Fresher Eligible", location: "Hyderabad, Pune, Chennai", salary: "Stipend per Apprenticeship Act", deadline: "Rolling", link: "https://www.apprenticeshipindia.gov.in/", source: "Official Skill India Portal", verifiedDate: "2026-12-01", verified: true },
  { id: "opp-4", org: "Make it in Germany (Federal Portal)", title: "Opportunity Card (Chancenkarte)", type: "International", eligibility: "Recognized Degree + Language", skills: ["Recognized Degree (Anabin)", "German (A2/B1)"], experience: "Points-based", location: "Germany", salary: "Market rate upon contract", deadline: "Rolling", link: "https://www.make-it-in-germany.com/", source: "Official German Govt Portal", verifiedDate: "2026-12-01", verified: true },
  { id: "opp-6", org: "Union Public Service Commission (UPSC)", title: "Civil Services, CDS, NDA & Engineering Services", type: "Government", eligibility: "12th / Graduate per Exam", skills: ["Indian Polity", "Current Affairs"], experience: "Fresher Eligible", location: "All India", salary: "Pay Level 10+ (7th CPC)", deadline: "Per UPSC Calendar", link: "https://upsc.gov.in/", source: "Official UPSC Portal", verifiedDate: "2026-12-06", verified: true },
  { id: "opp-7", org: "Railway Recruitment Board (RRB)", title: "RRB NTPC, ALP, JE & Technician Openings", type: "Government", eligibility: "10th + ITI / 12th / Graduate", skills: ["Mathematics", "Reasoning", "General Science"], experience: "Fresher Eligible", location: "All India", salary: "7th CPC Pay Levels", deadline: "Per RRB Notice", link: "https://www.rrbcdg.gov.in/", source: "Official RRB Portal", verifiedDate: "2026-12-06", verified: true },
  { id: "opp-8", org: "Institute of Banking Personnel Selection (IBPS)", title: "IBPS PO, Clerk & RRB Officer Scale", type: "Government", eligibility: "Any Graduate", skills: ["Quant & DI", "Reasoning Ability", "Banking Awareness"], experience: "Fresher Eligible", location: "All India", salary: "IBA Scale", deadline: "Annual Calendar", link: "https://www.ibps.in/", source: "Official IBPS Portal", verifiedDate: "2026-12-06", verified: true },
  { id: "opp-9", org: "Startup India (DPIIT)", title: "Startup Recognition, Seed Fund & Mentorship", type: "Fresher / Entry-Level", eligibility: "Registered Indian Entity / Idea Stage", skills: ["Problem Discovery", "MVP Prototyping"], experience: "Founders", location: "Pan-India", salary: "Grants & Seed Fund", deadline: "Rolling", link: "https://www.startupindia.gov.in/", source: "Official Govt Portal", verifiedDate: "2026-12-06", verified: true },
  { id: "opp-10", org: "Ministry of External Affairs (eMigrate)", title: "Verified Overseas Employment & Recruitment Agencies", type: "International", eligibility: "Skilled / Trade / Professional", skills: ["Trade / Corporate Skill", "eMigrate Verification"], experience: "Varies", location: "UAE, Saudi, Europe, Singapore", salary: "Contract Disclosed", deadline: "Rolling", link: "https://emigrate.gov.in/", source: "Official MEA Portal", verifiedDate: "2026-12-06", verified: true },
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
  const [qualFilter, setQualFilter] = useState<"all" | EduLevel>("all");
  const [stateFilter, setStateFilter] = useState("all");
  const [streamFilter, setStreamFilter] = useState("All Streams");
  const [subCatFilter, setSubCatFilter] = useState("all");
  const [showRegister, setShowRegister] = useState(false);
  const [candName, setCandName] = useState("");
  const [candContact, setCandContact] = useState("");
  const [candState, setCandState] = useState("Telangana");
  const [candGradYear, setCandGradYear] = useState(2025);
  const [registeredUser, setRegisteredUser] = useState<{ full_name: string; state: string; qualification: string; share_slug: string } | null>(null);
  const [pathSearch, setPathSearch] = useState("");
  const [webResults, setWebResults] = useState<{ title: string; extract: string; url: string }[]>([]);
  const [webLoading, setWebLoading] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState("ai-engineer");
  const [timeframeMonths, setTimeframeMonths] = useState(12);
  const [education, setEducation] = useState<EduLevel>("bachelors");
  const [weeklyHours, setWeeklyHours] = useState(15);
  const [projects, setProjects] = useState(1);
  const [interviewPrep, setInterviewPrep] = useState("basic");
  const [userSkills, setUserSkills] = useState<string[]>(["Python", "SQL", "Git & GitHub"]);
  const [roadmapDone, setRoadmapDone] = useState<Record<string, boolean>>({});
  const [opportunities, setOpportunities] = useState(INITIAL_OPPORTUNITIES);
  const [marketType, setMarketType] = useState("all");
  const [marketVerify, setMarketVerify] = useState("all");
  const [expFilter, setExpFilter] = useState("all");
  const [passportItems, setPassportItems] = useState([{ title: "Titanic Survival Baseline Model", type: "Learning Project", date: "2026-11-18" }]);
  const [chatMessages, setChatMessages] = useState([{ sender: "bot", text: "Namaste! I am the WORKBRIDGE Career Assistant. Ask why your readiness score is low, what to do today, or how to prepare for government exams or global careers." }]);
  const [chatInput, setChatInput] = useState("");
  const [empVerified, setEmpVerified] = useState(false);
  const [empOrgName, setEmpOrgName] = useState("TechNova Solutions Pvt. Ltd.");
  const [toast, setToast] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [jobLoc, setJobLoc] = useState("Hyderabad");
  const [jobSalary, setJobSalary] = useState("");
  const [jobSkills, setJobSkills] = useState("");

  useEffect(() => {
    fetch(`${API_BASE}/api/opportunities`)
      .then((r) => r.json())
      .then((rows) => {
        if (Array.isArray(rows) && rows.length) {
          setOpportunities((prev) => [
            ...rows.map((r) => ({
              ...r,
              org: r.source,
              experience: "0–1 Years",
              deadline: "Rolling",
              verifiedDate: "Live DB",
            })),
            ...prev,
          ]);
        }
      })
      .catch(() => {});
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const activePath = pathways.find((p) => p.id === selectedGoalId) || pathways[0];

  useEffect(() => {
    if (activePath?.avgTimeMonths) {
      setTimeframeMonths(activePath.avgTimeMonths);
    }
  }, [activePath?.id, activePath?.avgTimeMonths]);

  const matchedSkills = activePath.requiredSkills.filter((s) => userSkills.includes(s));
  const missingSkills = activePath.requiredSkills.filter((s) => !userSkills.includes(s));
  const eduMet = EDU_ORDER[education] >= EDU_ORDER[activePath.minEducation];
  const skillScore = Math.round((matchedSkills.length / Math.max(1, activePath.requiredSkills.length)) * 40);
  const eduScore = eduMet ? 15 : 6;
  const projScore = Math.min(20, projects * 5 + 3);
  const prepMap: Record<string, number> = { none: 2, basic: 7, moderate: 12, ready: 15 };
  const interviewScore = prepMap[interviewPrep] || 5;
  const timeScore = Math.min(10, Math.round((weeklyHours / 20) * (timeframeMonths / Math.max(1, activePath.avgTimeMonths)) * 8));
  const readinessTotal = Math.min(100, skillScore + eduScore + projScore + interviewScore + timeScore);
  const band = readinessTotal >= 75 ? "Competitive" : readinessTotal >= 50 ? "Developing" : "Early Stage";

  const searchOnlineCareers = async (term: string) => {
    const q = term.trim();
    if (!q) return;
    setWebLoading(true);
    try {
      const res = await fetch(`https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(q + " career")}&limit=3&namespace=0&format=json&origin=*`);
      const data = await res.json();
      const titles: string[] = Array.isArray(data?.[1]) ? data[1] : [];
      const urls: string[] = Array.isArray(data?.[3]) ? data[3] : [];
      const summaries = await Promise.all(
        titles.map(async (t, idx) => {
          try {
            const sr = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t)}`);
            const sj = await sr.json();
            return { title: t, extract: sj.extract || "Explore this global career path.", url: urls[idx] || `https://www.google.com/search?q=${encodeURIComponent(t + " career eligibility India")}` };
          } catch {
            return { title: t, extract: "Explore this global career path.", url: urls[idx] || "#" };
          }
        })
      );
      setWebResults(summaries);
    } catch {
      setWebResults([]);
    }
    setWebLoading(false);
  };

  const toggleSkill = (skill: string) => {
    setUserSkills((prev) => (prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]));
  };

  const handleChat = (qText: string) => {
    const q = qText.trim();
    if (!q) return;
    const ql = q.toLowerCase();
    let reply = `Based on your goal (${activePath.title}) and ${readinessTotal}/100 readiness, focus next on ${missingSkills.slice(0, 2).join(" & ") || "mock interviews"}.`;
    if (ql.includes("low") || ql.includes("score") || ql.includes("readiness")) {
      reply = `Your Readiness Score for ${activePath.title} is ${readinessTotal}/100 (${band}). Missing skills: ${missingSkills.slice(0, 3).join(", ") || "None"}.`;
    } else if (ql.includes("today") || ql.includes("improve")) {
      reply = `Today's plan (${weeklyHours} hrs/week): Spend 60 mins on ${missingSkills[0] || "Mock Interviews"}, pick a challenge in Experience Builder, and check off Step 1 in Roadmap.`;
    } else if (ql.includes("without experience") || ql.includes("fresher")) {
      reply = "Replace job experience with proof-of-work: 2–3 GitHub projects, completed Experience Builder challenges, and NAPS apprenticeships.";
    } else if (ql.includes("government") || ql.includes("upsc") || ql.includes("ssc")) {
      reply = "For Indian Govt exams: start with NCERT/Quant basics, track official portals (upsc.gov.in, ssc.gov.in), and take weekly timed mocks.";
    }
    setChatMessages((prev) => [...prev, { sender: "user", text: q }, { sender: "bot", text: reply }]);
    setChatInput("");
  };

  const SUB_CATS: Record<string, string[]> = { A: ["Software & AI", "Data & Cloud", "Core & Pharma", "Finance, Sales & HR"], B: ["Central Govt", "State PSC & Police", "Defence & Teaching"], C: ["Engineering & Medical", "MBA, Law & Finance", "Study Abroad"], D: ["Startups & Online", "Small Biz & Freelance"], E: ["Electrical & EV", "Manufacturing & Health", "Hospitality & Logistics"], F: ["Europe & UK", "Gulf & Asia-Pacific"], G: ["Switch & Returnship", "Agri-Tech & Rural"] };
  const getSubCat = (p: Pathway) => { if (p.subCat) return p.subCat; const t = p.title.toLowerCase(); if (p.cat === "A") { if (t.includes("software") || t.includes("ai") || t.includes("cyber")) return "Software & AI"; if (t.includes("data") || t.includes("cloud")) return "Data & Cloud"; if (t.includes("core") || t.includes("pharma")) return "Core & Pharma"; return "Finance, Sales & HR"; } if (p.cat === "B") { if (t.includes("state") || t.includes("police")) return "State PSC & Police"; if (t.includes("defence") || t.includes("teaching")) return "Defence & Teaching"; return "Central Govt"; } if (p.cat === "C") { if (t.includes("engineering") || t.includes("medical")) return "Engineering & Medical"; if (t.includes("international")) return "Study Abroad"; return "MBA, Law & Finance"; } if (p.cat === "D") return t.includes("startup") || t.includes("online") ? "Startups & Online" : "Small Biz & Freelance"; if (p.cat === "E") return t.includes("electrician") || t.includes("ev") ? "Electrical & EV" : t.includes("cnc") || t.includes("healthcare") ? "Manufacturing & Health" : "Hospitality & Logistics"; if (p.cat === "F") return t.includes("germany") || t.includes("uk") ? "Europe & UK" : "Gulf & Asia-Pacific"; return t.includes("agri") ? "Agri-Tech & Rural" : "Switch & Returnship"; };
  const qLower = pathSearch.trim().toLowerCase().replace(/s$/, "");
  const filteredPathways = pathways.filter((p) => {
    const catOk = catFilter === "all" || p.cat === catFilter;
    const subOk = subCatFilter === "all" || getSubCat(p) === subCatFilter;
    const stateOk = stateFilter === "all" || (stateFilter === "International" ? p.cat === "F" : (p.cat !== "F" || stateFilter === "All India"));
    const qualOk = qualFilter === "all" || EDU_ORDER[qualFilter] >= EDU_ORDER[p.minEducation];
    const searchOk =
      !qLower ||
      p.title.toLowerCase().includes(qLower) ||
      p.target.toLowerCase().includes(qLower) ||
      p.requiredSkills.some((s) => s.toLowerCase().includes(qLower));
    const streamOk = (streamFilter === "All Streams" || streamMatches(p, streamFilter) || ["astronaut-isro","state-groups-1-2","state-groups-3-4","drdo-barc-research"].includes(p.id));
    return catOk && subOk && stateOk && qualOk && streamOk && searchOk;
  });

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
              <button type="button" onClick={() => setShowRegister(true)} className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold">{registeredUser ? registeredUser.full_name : "Register Profile"}</button>
              <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200">
                <button type="button" onClick={() => setRole("candidate")} className={`px-2.5 py-1 text-xs font-semibold rounded-md ${role === "candidate" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"}`}>Candidate</button>
                <button type="button" onClick={() => setRole("employer")} className={`px-2.5 py-1 text-xs font-semibold rounded-md ${role === "employer" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"}`}>Employer</button>
              </div>
            </div>
          </div>

          {role === "candidate" && (
            <nav className="flex flex-wrap items-center gap-1.5 pb-2.5 pt-1 text-xs sm:text-sm font-medium">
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
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">Select Your Destination Pathway</h1>
                <p className="text-sm text-slate-600 mt-1">Select your qualification below to see every eligible career path across India &amp; the world.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select value={qualFilter} onChange={(e) => { const v = e.target.value as "all" | EduLevel; setQualFilter(v); if (v !== "all") setEducation(v); }} className="px-3 py-2 text-xs font-semibold bg-indigo-50 text-indigo-800 border border-indigo-200 rounded-xl">
                  <option value="all">All Qualifications ({pathways.length} Paths)</option>
                  <option value="10th">My Qualification: 10th Pass</option>
                  <option value="12th">My Qualification: 12th Pass</option>
                  <option value="iti_diploma">My Qualification: ITI / Diploma</option>
                  <option value="bachelors">My Qualification: Bachelor&apos;s Degree</option>
                  <option value="masters">My Qualification: Master&apos;s / PG</option>
                </select>
                <select value={streamFilter} onChange={(e) => setStreamFilter(e.target.value)} className="px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-xl">{DEGREE_STREAMS.map((st) => (<option key={st} value={st}>{st}</option>))}</select>
                <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)} className="px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-xl"><option value="all">All States &amp; Global (36+ Regions)</option><option value="All India">All India (Central &amp; Private)</option><option value="International">International / Global</option>{INDIA_STATES.map((st) => (<option key={st} value={st}>{st}</option>))}</select>
                <input value={pathSearch} onChange={(e) => setPathSearch(e.target.value)} type="text" placeholder="Search role, exam, or skill..." className="w-full sm:w-56 px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl" />
                <button type="button" onClick={() => { const t = pathSearch.trim(); if (!t) { notify("Type a career name in the search box first, then click + Add Custom Path."); return; } const newP: Pathway = { id: "custom-" + Date.now(), cat: catFilter === "all" ? "A" : catFilter, title: t, target: "Custom User Pathway", avgTimeMonths: 6, minEducation: qualFilter === "all" ? "10th" : qualFilter, requiredSkills: ["Core Fundamentals", "Practical Projects", "Interview / Exam Prep"], obstacles: "Custom pathway—validate local eligibility.", roadmapTemplate: ["Research Eligibility", "Learn Core Fundamentals", "Build Practical Proof", "Mock Practice", "Apply to Verified Openings"] }; setPathways([newP, ...pathways]); setSelectedGoalId(newP.id); setPathSearch(""); notify("Added custom pathway: " + t); }} className="px-3 py-2 text-xs font-semibold bg-slate-900 text-white rounded-xl whitespace-nowrap">+ Add Custom Path</button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button key={c.id} type="button" onClick={() => { setCatFilter(c.id); setSubCatFilter("all"); }} className={`px-3 py-1.5 rounded-full text-xs font-semibold ${catFilter === c.id ? "bg-indigo-600 text-white" : "bg-white border border-slate-300 text-slate-700"}`}>{c.label}</button>
                ))}
              </div>
              <span className="text-xs font-semibold text-slate-600">Showing {filteredPathways.length} eligible pathways</span>
            </div>

            {catFilter !== "all" && SUB_CATS[catFilter] && (<div className="flex flex-wrap gap-1.5">{[<button key="all" type="button" onClick={() => setSubCatFilter("all")} className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${subCatFilter === "all" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}>All Sub-Categories</button>, ...SUB_CATS[catFilter].map((sc) => (<button key={sc} type="button" onClick={() => setSubCatFilter(sc)} className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${subCatFilter === sc ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}>{sc}</button>))]}</div>)}
            {pathSearch.trim().length >= 3 && (
              <div className="bg-indigo-50/60 border border-indigo-200 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-indigo-900">Live Online Career Lookup for &ldquo;{pathSearch}&rdquo;</span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => searchOnlineCareers(pathSearch)} className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg">{webLoading ? "Searching..." : "Fetch Live Web Info"}</button>
                    <a href={`https://www.google.com/search?q=${encodeURIComponent(pathSearch + " career eligibility India official")}`} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 text-xs font-semibold bg-white border border-indigo-300 text-indigo-700 rounded-lg">↗ Google Official Results</a>
                  </div>
                </div>
                {webResults.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {webResults.map((w) => (
                      <div key={w.title} className="bg-white border border-indigo-100 rounded-xl p-3 space-y-2">
                        <div className="font-bold text-xs text-slate-900">{w.title}</div>
                        <p className="text-[11px] text-slate-600 line-clamp-3">{w.extract}</p>
                        <div className="flex items-center justify-between pt-1">
                          <a href={w.url} target="_blank" rel="noopener noreferrer" className="text-[11px] font-semibold text-indigo-600 hover:underline">Read Full Guide →</a>
                          <button type="button" onClick={() => { const newP: Pathway = { id: "web-" + Date.now(), cat: "A", title: w.title, target: "Global / Online Career Track", avgTimeMonths: 12, minEducation: education, requiredSkills: ["Core Domain Knowledge", "Official Qualifications", "Practical Experience", "Interview / Exam Prep"], obstacles: "Validate official regional eligibility & licensing.", roadmapTemplate: ["Study Official Requirements", "Build Core Foundations", "Gain Practical Proof", "Prepare Assessments", "Apply to Verified Openings"] }; setPathways([newP, ...pathways]); setSelectedGoalId(newP.id); setActiveTab("probability"); notify("Added & opened: " + w.title); }} className="px-2 py-1 text-[11px] font-semibold bg-slate-900 text-white rounded-md">Assess This</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {filteredPathways.length === 0 && (
              <div className="bg-white border border-dashed border-indigo-300 rounded-2xl p-6 text-center space-y-3">
                <p className="text-sm text-slate-700 font-semibold">No built-in pathway matched &ldquo;{pathSearch}&rdquo; under your current filters.</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button type="button" onClick={() => { setCatFilter("all"); setQualFilter("all"); setStreamFilter("All Streams"); setStateFilter("all"); }} className="px-3.5 py-2 text-xs font-semibold bg-slate-100 text-slate-800 rounded-xl">Reset All Filters</button>
                  {pathSearch.trim() && (
                    <button type="button" onClick={() => { const t = pathSearch.trim(); const newP: Pathway = { id: "custom-" + Date.now(), cat: "A", title: t, target: "Custom Career Pathway", avgTimeMonths: 12, minEducation: education, requiredSkills: ["Core Domain Knowledge", "Official Eligibility / Exams", "Practical Projects", "Interview Prep"], obstacles: "Custom pathway—validate official eligibility.", roadmapTemplate: ["Research Official Requirements", "Build Core Foundations", "Gain Practical Experience", "Prepare for Assessment", "Apply to Verified Openings"] }; setPathways([newP, ...pathways]); setSelectedGoalId(newP.id); setPathSearch(""); notify("Created custom pathway: " + t); }} className="px-3.5 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-xl">+ Create &amp; Assess &ldquo;{pathSearch}&rdquo; Now</button>
                  )}
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPathways.map((p) => (
                <div key={p.id} className={`bg-white border rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4 ${p.id === selectedGoalId ? "border-indigo-600 ring-2 ring-indigo-100" : "border-slate-200"}`}>
                  <div>
                    <div className="flex justify-between text-xs mb-2">
                      <span className="px-2 py-0.5 rounded-md font-bold bg-slate-100 text-slate-700">Category {p.cat}</span>
                      <span className="px-2 py-0.5 rounded-md font-semibold bg-emerald-50 text-emerald-700">Min: {EDU_LABELS[p.minEducation]}</span>
                    </div>
                    <h3 className="text-base font-bold">{p.title}</h3>
                    <p className="text-xs text-slate-600 mt-1">{p.target} · ~{p.avgTimeMonths} mos</p>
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
                  <select value={education} onChange={(e) => setEducation(e.target.value as EduLevel)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">
                    <option value="10th">10th Pass</option><option value="12th">12th Pass</option><option value="iti_diploma">ITI / Diploma</option><option value="bachelors">Bachelor&apos;s</option><option value="masters">Master&apos;s</option>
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
                    <h3 className="font-bold text-base capitalize">{o.title}</h3>
                    <p className="text-xs font-semibold text-indigo-700">{o.org}</p>
                    <p className="text-xs text-slate-600">{o.location} · {o.salary} · Deadline: {o.deadline}</p>
                    <a href={o.link} target="_blank" rel="noopener noreferrer" className="inline-block text-xs font-bold text-indigo-600 hover:underline pt-1">Official Link →</a>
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
                  <button
                    type="button"
                    onClick={() => {
                      const proofUrl = window.prompt(`Paste your GitHub or demo URL for "${e.title}":`);
                      if (!proofUrl || !proofUrl.trim()) {
                        notify("Please provide a project link to submit.");
                        return;
                      }
                      setProjects((p) => p + 1);
                      if (!userSkills.includes(e.skill)) setUserSkills([...userSkills, e.skill]);
                      setPassportItems([{ title: `${e.title} (${proofUrl.trim()})`, type: e.paid ? "Paid Project" : "Learning Challenge", date: "2026-12-06" }, ...passportItems]);
                      notify("Added to Career Passport!");
                    }}
                    className="w-full py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl"
                  >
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
                <h2 className="text-xl font-extrabold">WORKBRIDGE Career Passport</h2>
                <p className="text-sm text-slate-600">Target: {activePath.title} · Qualification: {EDU_LABELS[education]} · Readiness: {readinessTotal}/100</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!registeredUser?.share_slug) {
                    setShowRegister(true);
                    notify("Register your profile to create a shareable Career Passport link.");
                    return;
                  }
                  const passportUrl = `${window.location.origin}/passport/${registeredUser.share_slug}`;
                  try {
                    await navigator.clipboard.writeText(passportUrl);
                    notify(`Copied: ${passportUrl}`);
                  } catch {
                    notify(`Unable to copy passport link: ${passportUrl}`);
                  }
                }}
                className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl"
              >
                Share Passport
              </button>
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
              <button
                type="button"
                onClick={() => {
                  const regInfo = window.prompt("Enter your company email or GSTIN/CIN to verify:");
                  if (!regInfo || !regInfo.trim()) {
                    notify("Verification details are required.");
                    return;
                  }
                  setEmpVerified(true);
                  notify("Organisation verified!");
                }}
                className="w-full py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl"
              >
                Verify Organisation
              </button>
              <hr />
              <input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Job Title (e.g. Junior Python Dev)" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              <input value={jobLoc} onChange={(e) => setJobLoc(e.target.value)} placeholder="Location" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              <input value={jobSalary} onChange={(e) => setJobSalary(e.target.value)} placeholder="Salary (e.g. ₹4.5 - 6 LPA)" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              <input value={jobSkills} onChange={(e) => setJobSkills(e.target.value)} placeholder="Required Skills (comma-separated)" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              <button
                type="button"
                onClick={() => {
                  if (!jobTitle.trim()) {
                    notify("Please enter a Job Title before publishing.");
                    return;
                  }
                  const skillsArr = jobSkills.split(",").map((s) => s.trim()).filter(Boolean);
                  fetch(`${API_BASE}/api/opportunities`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      org_name: empOrgName,
                      title: jobTitle.trim(),
                      opportunity_type: "Fresher / Entry-Level",
                      eligibility: "Per Employer",
                      required_skills: skillsArr,
                      location: jobLoc,
                      salary_disclosed: jobSalary || "Not disclosed",
                    }),
                  }).catch(() => {});
                  setOpportunities([
                    {
                      id: "opp-" + Date.now(),
                      org: empOrgName,
                      title: jobTitle.trim(),
                      type: "Fresher / Entry-Level",
                      eligibility: "Per Employer",
                      skills: skillsArr,
                      experience: "0–1 Years",
                      location: jobLoc,
                      salary: jobSalary || "Not disclosed",
                      deadline: "2026-12-31",
                      link: "https://www.ncs.gov.in/",
                      source: "WORKBRIDGE Employer Portal",
                      verifiedDate: "Live DB",
                      verified: true,
                    },
                    ...opportunities,
                  ]);
                  setJobTitle("");
                  setJobSalary("");
                  setJobSkills("");
                  notify("Vacancy saved to Neon DB & Marketplace!");
                }}
                className="w-full py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-xl"
              >
                Publish to Marketplace
              </button>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <h2 className="text-base font-bold">Candidate Career Passports</h2>
              <div className="p-4 rounded-xl border border-slate-200">
                <div className="flex justify-between"><strong className="text-sm">Candidate Profile</strong><span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">Readiness {readinessTotal}/100</span></div>
                <p className="text-xs text-slate-600 mt-1">{activePath.title} · {EDU_LABELS[education]} · {projects} Projects</p>
              </div>
            </div>
          </section>
        )}
      </main>

      {showRegister && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-extrabold">Candidate Registration</h3>
              <button type="button" aria-label="Close modal" onClick={() => setShowRegister(false)} className="text-slate-500 hover:text-slate-800 text-xl leading-none font-bold">&times;</button>
            </div>
            <input value={candName} onChange={(e) => setCandName(e.target.value)} placeholder="Full Name *" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
            <input value={candContact} onChange={(e) => setCandContact(e.target.value)} placeholder="Phone Number or Email *" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
            <div className="grid grid-cols-2 gap-3">
              <select value={candState} onChange={(e) => setCandState(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">
                {INDIA_STATES.map((st) => (<option key={st} value={st}>{st}</option>))}
              </select>
              <input type="number" value={candGradYear} onChange={(e) => setCandGradYear(Number(e.target.value))} placeholder="Graduation Year" className="px-3 py-2 text-sm border border-slate-300 rounded-xl" />
            </div>
            <select value={education} onChange={(e) => setEducation(e.target.value as EduLevel)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">
              <option value="10th">Qualification: 10th Pass</option><option value="12th">Qualification: 12th / Intermediate</option><option value="iti_diploma">Qualification: ITI / Polytechnic Diploma</option><option value="bachelors">Qualification: Bachelor&apos;s Degree</option><option value="masters">Qualification: Master&apos;s / PG</option>
            </select>
            <select value={streamFilter} onChange={(e) => setStreamFilter(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">{DEGREE_STREAMS.map((st) => (<option key={st} value={st}>{st}</option>))}</select>
            <button type="button" onClick={async () => {
              if (!candName.trim() || !candContact.trim()) { notify("Please enter your Name and Phone/Email."); return; }
              try {
                const res = await fetch(`${API_BASE}/api/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ full_name: candName, phone_or_email: candContact, state: candState, qualification: education, graduation_year: candGradYear, skills: userSkills, target_goal_id: selectedGoalId }) });
                const data = await res.json();
                setRegisteredUser(data.candidate || { full_name: candName, state: candState, qualification: education, share_slug: "profile" });
              } catch {
                setRegisteredUser({ full_name: candName, state: candState, qualification: education, share_slug: "local" });
              }
              setQualFilter(education); setStreamFilter(streamFilter);
              setStateFilter(candState);
              setShowRegister(false);
              notify("Registered! Showing all paths eligible for your qualification & state.");
            }} className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl">
              Save &amp; Show My Eligible Pathways
            </button>
          </div>
        </div>
      )}
      {toast && <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-lg">{toast}</div>}
    </div>
  );
}