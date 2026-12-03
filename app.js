// Supabase version: static site on GitHub Pages + shared Postgres database.
// Paste your own values from Supabase -> Project Settings -> API
const SUPABASE_URL = 'https://urmyigpvniejvppjfive.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_0hs-qaLGbhaKxG0aZ0tezQ_eMPRo9iK';

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let jobsCache = [];

function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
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

async function fetchJobs() {
    const search = document.getElementById('search-input').value.trim();
    const type = document.getElementById('type-filter').value;

    let query = sb.from('jobs').select('*').order('id', { ascending: false });
    if (type !== 'All') query = query.eq('type', type);
    if (search) {
        // strip characters that have special meaning inside a PostgREST .or() filter
        const term = search.replace(/[,()%*]/g, ' ');
        query = query.or(`title.ilike.%${term}%,company.ilike.%${term}%,skills.ilike.%${term}%,location.ilike.%${term}%`);
    }

    const grid = document.getElementById('jobs-grid');
    const { data: jobs, error } = await query;
    if (error) {
        grid.innerHTML = `<p style="color:#b91c1c; grid-column:1/-1; text-align:center;">Could not load jobs: ${esc(error.message)}</p>`;
        return;
    }
    jobsCache = jobs;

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
    const job = jobsCache.find(j => j.id === jobId);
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

async function submitApplication(e) {
    e.preventDefault();
    const { error } = await sb.from('applications').insert({
        job_id: parseInt(document.getElementById('apply-job-id').value, 10),
        applicant_name: document.getElementById('applicant-name').value,
        applicant_email: document.getElementById('applicant-email').value,
        resume_link: document.getElementById('applicant-resume').value,
        cover_note: document.getElementById('applicant-note').value || ''
    });

    if (error) {
        alert(error.message || 'Failed to apply.');
        return;
    }
    alert('Application submitted!');
    closeModal();
    fetchApplications();
}

async function fetchApplications() {
    const { data: apps, error } = await sb
        .from('applications')
        .select('*, jobs(title, company, type, location)')
        .order('id', { ascending: false });

    const list = document.getElementById('applications-list');
    if (error) {
        list.innerHTML = `<p style="color:#b91c1c;">Could not load applications: ${esc(error.message)}</p>`;
        return;
    }

    document.getElementById('app-count').innerText = apps.length;

    if (apps.length === 0) {
        list.innerHTML = `<p style="color:#64748b;">You haven't applied to any roles yet.</p>`;
        return;
    }

    list.innerHTML = apps.map(app => {
        const j = app.jobs || {};
        const safeLink = /^https?:\/\//i.test(app.resume_link) ? app.resume_link : '#';
        return `
        <div class="app-card">
            <div>
                <h3>${esc(j.title)} <span class="badge ${esc(j.type)}">${esc(j.type)}</span></h3>
                <p style="color:#64748b; font-size:0.9rem;">${esc(j.company)} • ${esc(j.location)}</p>
                <p style="font-size:0.85rem; margin-top:0.3rem;">
                    Applicant: <strong>${esc(app.applicant_name)}</strong> (${esc(app.applicant_email)}) • 
                    <a href="${esc(safeLink)}" target="_blank" rel="noopener" style="color:#2563eb;">View Resume</a>
                </p>
            </div>
            <span class="status-pill">${esc(app.status)}</span>
        </div>`;
    }).join('');
}

async function submitNewJob(e) {
    e.preventDefault();
    const { error } = await sb.from('jobs').insert({
        title: document.getElementById('job-title').value,
        company: document.getElementById('job-company').value,
        type: document.getElementById('job-type').value,
        location: document.getElementById('job-location').value,
        stipend_salary: document.getElementById('job-stipend').value,
        skills: document.getElementById('job-skills').value,
        description: document.getElementById('job-desc').value
    });

    if (error) {
        alert(error.message || 'Error posting job.');
        return;
    }
    alert('Job listing published!');
    document.getElementById('post-job-form').reset();
    fetchJobs();
    switchTab('browse', document.querySelector('.nav-btn'));
}
