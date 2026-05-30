-- Create Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    sport VARCHAR(50) NOT NULL,
    position VARCHAR(50) NOT NULL,
    experience_level VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Sessions Table (To store the AI Feedback)
CREATE TABLE sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    overall_score INTEGER NOT NULL,
    strengths TEXT,
    flaws TEXT,
    priority_fix TEXT NOT NULL,
    drill_suggestion TEXT NOT NULL,
    confidence_level VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
