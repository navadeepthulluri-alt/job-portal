// Static version for GitHub Pages: no backend, data is stored in the browser (localStorage).

const JOBS_KEY = 'nextstep_jobs';
const APPS_KEY = 'nextstep_apps';

const SEED_JOBS = [
    ["SDE Intern (Backend)", "Razorpay", "Bengaluru (Hybrid)", "Internship", "₹45,000 / month", "Node.js, SQL, REST APIs, Git", "Work with the core payments team to build scalable microservices and optimize database queries."],
    ["Frontend Developer Intern", "Zomato", "Gurugram (On-site)", "Internship", "₹35,000 / month", "HTML, CSS, JavaScript, React", "Build responsive UI components for web ordering flows and improve page load performance."],
    ["Data Engineering Intern", "Swiggy", "Bengaluru (Remote)", "Internship", "₹40,000 / month", "Python, Pandas, SQL, Web Scraping", "Assist in building ETL pipelines, cleaning raw data sources, and automating data ingestion."],
    ["Junior Software Engineer", "Zoho", "Chennai (On-site)", "Full-Time", "₹8.5 LPA", "C++, Java, Data Structures, Algorithms", "Design and develop enterprise SaaS modules with a focus on low-latency backend logic."],
    ["Full Stack Web Developer", "Freshworks", "Chennai (Hybrid)", "Full-Time", "₹11 LPA", "JavaScript, Node.js, React, SQLite/PostgreSQL", "Own end-to-end feature delivery across customer engagement web applications."],
    ["AI / ML Research Intern", "Sarvam AI", "Bengaluru (On-site)", "Internship", "₹50,000 / month", "Python, PyTorch, NLP, Data Processing", "Contribute to dataset curation, model evaluation, and fine-tuning pipelines for Indian languages."]
].map((j, i) => ({
    id: i + 1,
    title: j[0], company: j[1], location: j[2], type: j[3],
    stipend_salary: j[4], skills: j[5], description: j[6],
    posted_date: new Date().toISOString().slice(0, 10)
}));

function load(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
        return fallback;
    }
}

function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage blocked */ }
}

function getJobs() {
    let jobs = load(JOBS_KEY, null);
    if (!jobs) {
        jobs = SEED_JOBS;
        save(JOBS_KEY, jobs);
    }
    return jobs;
}

function getApps() {
    return load(APPS_KEY, []);
}

function esc(str) {
    return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

document.addEventListener('DOMContentLoaded', () => {
    fetchJobs();
    fetchApplications();
});

function switchTab(tabName, btnEl) {
    document.querySelectorAll('.tab-section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`tab-${tabName}`).classList.add('active');
    if (btnEl) btnEl.classList.add('active');
    if (tabName === 'applications') fetchApplications();
}

function fetchJobs() {
    const search = document.getElementById('search-input').value.trim().toLowerCase();
    const type = document.getElementById('type-filter').value;

    let jobs = getJobs().filter(job => {
        if (type !== 'All' && job.type !== type) return false;
        if (!search) return true;
        return [job.title, job.company, job.skills, job.location]
            .some(field => field.toLowerCase().includes(search));
    });
    jobs.sort((a, b) => b.id - a.id);

    const grid = document.getElementById('jobs-grid');
    if (jobs.length === 0) {
        grid.innerHTML = `<p style="color:#64748b; grid-column:1/-1; text-align:center;">No matching opportunities found.</p>`;
        return;
    }

    grid.innerHTML = jobs.map(job => {
        const skillsHtml = job.skills.split(',').map(s => `<span class="skill-tag">${esc(s.trim())}</span>`).join('');
        return `
            <div class="job-card">
                <div>
                    <div class="job-header">
                        <div>
                            <div class="job-title">${esc(job.title)}</div>
                            <div class="job-company">${esc(job.company)}</div>
                        </div>
                        <span class="badge ${esc(job.type)}">${esc(job.type)}</span>
                    </div>
                    <div class="job-meta">
                        <span>📍 ${esc(job.location)}</span>
                        <span>💰 ${esc(job.stipend_salary)}</span>
                    </div>
                    <p class="job-desc">${esc(job.description)}</p>
                    <div class="skills-list">${skillsHtml}</div>
                </div>
                <button class="btn-primary" onclick="openApplyModal(${job.id})">Apply Now</button>
            </div>
        `;
    }).join('');
}

function openApplyModal(jobId) {
    const job = getJobs().find(j => j.id === jobId);
    if (!job) return;
    document.getElementById('apply-job-id').value = jobId;
    document.getElementById('modal-job-title').innerText = job.title;
    document.getElementById('modal-company').innerText = `at ${job.company}`;
    document.getElementById('apply-modal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('apply-modal').style.display = 'none';
    document.getElementById('apply-form').reset();
}

function submitApplication(e) {
    e.preventDefault();
    const jobId = parseInt(document.getElementById('apply-job-id').value, 10);
    const job = getJobs().find(j => j.id === jobId);
    if (!job) { alert('Failed to apply.'); return; }

    const apps = getApps();
    const nextId = apps.length ? Math.max(...apps.map(a => a.id)) + 1 : 1;
    apps.push({
        id: nextId,
        job_id: jobId,
        applicant_name: document.getElementById('applicant-name').value,
        applicant_email: document.getElementById('applicant-email').value,
        resume_link: document.getElementById('applicant-resume').value,
        cover_note: document.getElementById('applicant-note').value,
        status: 'Applied',
        applied_date: new Date().toISOString().slice(0, 10),
        job_title: job.title,
        company: job.company,
        type: job.type,
        location: job.location
    });
    save(APPS_KEY, apps);

    alert('Application submitted!');
    closeModal();
    fetchApplications();
}

function fetchApplications() {
    const apps = getApps().slice().sort((a, b) => b.id - a.id);

    document.getElementById('app-count').innerText = apps.length;
    const list = document.getElementById('applications-list');

    if (apps.length === 0) {
        list.innerHTML = `<p style="color:#64748b;">You haven't applied to any roles yet.</p>`;
        return;
    }

    list.innerHTML = apps.map(app => {
        const safeLink = /^https?:\/\//i.test(app.resume_link) ? app.resume_link : '#';
        return `
        <div class="app-card">
            <div>
                <h3>${esc(app.job_title)} <span class="badge ${esc(app.type)}">${esc(app.type)}</span></h3>
                <p style="color:#64748b; font-size:0.9rem;">${esc(app.company)} • ${esc(app.location)}</p>
                <p style="font-size:0.85rem; margin-top:0.3rem;">
                    Applicant: <strong>${esc(app.applicant_name)}</strong> (${esc(app.applicant_email)}) • 
                    <a href="${esc(safeLink)}" target="_blank" rel="noopener" style="color:#2563eb;">View Resume</a>
                </p>
            </div>
            <span class="status-pill">${esc(app.status)}</span>
        </div>`;
    }).join('');
}

function submitNewJob(e) {
    e.preventDefault();
    const jobs = getJobs();
    const nextId = jobs.length ? Math.max(...jobs.map(j => j.id)) + 1 : 1;
    jobs.push({
        id: nextId,
        title: document.getElementById('job-title').value,
        company: document.getElementById('job-company').value,
        type: document.getElementById('job-type').value,
        location: document.getElementById('job-location').value,
        stipend_salary: document.getElementById('job-stipend').value,
        skills: document.getElementById('job-skills').value,
        description: document.getElementById('job-desc').value,
        posted_date: new Date().toISOString().slice(0, 10)
    });
    save(JOBS_KEY, jobs);

    alert('Job listing published!');
    document.getElementById('post-job-form').reset();
    fetchJobs();
    switchTab('browse', document.querySelector('.nav-btn'));
}
