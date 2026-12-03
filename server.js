const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/jobs', (req, res) => {
    const { search, type } = req.query;
    let query = "SELECT * FROM jobs WHERE 1=1";
    const params = [];

    if (type && type !== 'All') {
        query += " AND type = ?";
        params.push(type);
    }

    if (search) {
        query += " AND (title LIKE ? OR company LIKE ? OR skills LIKE ? OR location LIKE ?)";
        const term = `%${search}%`;
        params.push(term, term, term, term);
    }

    query += " ORDER BY id DESC";

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/jobs', (req, res) => {
    const { title, company, location, type, stipend_salary, skills, description } = req.body;
    if (!title || !company || !location || !type || !stipend_salary || !skills || !description) {
        return res.status(400).json({ error: "All fields are required." });
    }

    const query = `
        INSERT INTO jobs (title, company, location, type, stipend_salary, skills, description)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    db.run(query, [title, company, location, type, stipend_salary, skills, description], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, message: "Opportunity posted successfully!" });
    });
});

app.post('/api/applications', (req, res) => {
    const { job_id, applicant_name, applicant_email, resume_link, cover_note } = req.body;
    if (!job_id || !applicant_name || !applicant_email || !resume_link) {
        return res.status(400).json({ error: "Name, email, and resume link are required." });
    }

    const query = `
        INSERT INTO applications (job_id, applicant_name, applicant_email, resume_link, cover_note)
        VALUES (?, ?, ?, ?, ?)
    `;
    db.run(query, [job_id, applicant_name, applicant_email, resume_link, cover_note || ''], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, message: "Application submitted successfully!" });
    });
});

app.get('/api/applications', (req, res) => {
    const query = `
        SELECT a.*, j.title AS job_title, j.company, j.type, j.location
        FROM applications a
        JOIN jobs j ON a.job_id = j.id
        ORDER BY a.id DESC
    `;
    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
