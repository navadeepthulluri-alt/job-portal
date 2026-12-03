const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'portal.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS jobs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            company TEXT NOT NULL,
            location TEXT NOT NULL,
            type TEXT NOT NULL,
            stipend_salary TEXT NOT NULL,
            skills TEXT NOT NULL,
            description TEXT NOT NULL,
            posted_date TEXT DEFAULT CURRENT_DATE
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            job_id INTEGER NOT NULL,
            applicant_name TEXT NOT NULL,
            applicant_email TEXT NOT NULL,
            resume_link TEXT NOT NULL,
            cover_note TEXT,
            status TEXT DEFAULT 'Applied',
            applied_date TEXT DEFAULT CURRENT_DATE,
            FOREIGN KEY (job_id) REFERENCES jobs(id)
        )
    `);

    db.get("SELECT COUNT(*) AS count FROM jobs", (err, row) => {
        if (row && row.count === 0) {
            const stmt = db.prepare(`
                INSERT INTO jobs (title, company, location, type, stipend_salary, skills, description)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `);

            const seedJobs = [
                ["SDE Intern (Backend)", "Razorpay", "Bengaluru (Hybrid)", "Internship", "₹45,000 / month", "Node.js, SQL, REST APIs, Git", "Work with the core payments team to build scalable microservices and optimize database queries."],
                ["Frontend Developer Intern", "Zomato", "Gurugram (On-site)", "Internship", "₹35,000 / month", "HTML, CSS, JavaScript, React", "Build responsive UI components for web ordering flows and improve page load performance."],
                ["Data Engineering Intern", "Swiggy", "Bengaluru (Remote)", "Internship", "₹40,000 / month", "Python, Pandas, SQL, Web Scraping", "Assist in building ETL pipelines, cleaning raw data sources, and automating data ingestion."],
                ["Junior Software Engineer", "Zoho", "Chennai (On-site)", "Full-Time", "₹8.5 LPA", "C++, Java, Data Structures, Algorithms", "Design and develop enterprise SaaS modules with a focus on low-latency backend logic."],
                ["Full Stack Web Developer", "Freshworks", "Chennai (Hybrid)", "Full-Time", "₹11 LPA", "JavaScript, Node.js, React, SQLite/PostgreSQL", "Own end-to-end feature delivery across customer engagement web applications."],
                ["AI / ML Research Intern", "Sarvam AI", "Bengaluru (On-site)", "Internship", "₹50,000 / month", "Python, PyTorch, NLP, Data Processing", "Contribute to dataset curation, model evaluation, and fine-tuning pipelines for Indian languages."]
            ];

            seedJobs.forEach(job => stmt.run(job));
            stmt.finalize();
            console.log("Database seeded with sample jobs & internships.");
        }
    });
});

module.exports = db;
