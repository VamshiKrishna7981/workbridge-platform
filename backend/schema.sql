-- WORKBRIDGE Production PostgreSQL Schema

CREATE TABLE pathways (
    id TEXT PRIMARY KEY,
    category_code CHAR(1) NOT NULL, -- A..G
    title TEXT NOT NULL,
    target_role TEXT NOT NULL,
    avg_time_months INT NOT NULL,
    min_education TEXT NOT NULL,
    required_skills JSONB NOT NULL DEFAULT '[]',
    roadmap_template JSONB NOT NULL DEFAULT '[]',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
    id UUID PRIMARY KEY,
    full_name TEXT NOT NULL,
    phone_or_email TEXT UNIQUE NOT NULL,
    education_level TEXT,
    graduation_year INT,
    location TEXT,
    consent_passport_share BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE readiness_assessments (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    pathway_id TEXT NOT NULL REFERENCES pathways(id),
    timeframe_months INT NOT NULL,
    readiness_score INT NOT NULL CHECK (readiness_score BETWEEN 0 AND 100),
    factor_breakdown JSONB NOT NULL,
    missing_skills JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE career_passports (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    headline TEXT,
    skills JSONB NOT NULL DEFAULT '[]',
    projects JSONB NOT NULL DEFAULT '[]',
    certifications JSONB NOT NULL DEFAULT '[]',
    portfolio_url TEXT,
    share_slug TEXT UNIQUE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE employers (
    id UUID PRIMARY KEY,
    org_name TEXT NOT NULL,
    registration_id TEXT NOT NULL, -- CIN / GSTIN
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE opportunities (
    id UUID PRIMARY KEY,
    employer_id UUID REFERENCES employers(id),
    title TEXT NOT NULL,
    opportunity_type TEXT NOT NULL,
    eligibility TEXT NOT NULL,
    required_skills JSONB NOT NULL DEFAULT '[]',
    location TEXT NOT NULL,
    salary_disclosed TEXT,
    application_deadline DATE,
    official_url TEXT NOT NULL,
    source_name TEXT NOT NULL,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    last_verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);