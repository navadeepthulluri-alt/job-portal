const API_URL = '/api';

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
    const search = document.getElementById('search-input').value;
    const type = document.getElementById('type-filter').value;
    const params = new URLSearchParams({ search, type });
    const res = await fetch(`${API_URL}/jobs?${params}`);
    const jobs = await res.json();

    const grid = document.getElementById('jobs-grid');
    if (jobs.length === 0) {
        grid.innerHTML = `<p style="color:#64748b; grid-column:1/-1; text-align:center;">No matching opportunities found.</p>`;
        return;
    }

    grid.innerHTML = jobs.map(job => {
        const skillsHtml = job.skills.split(',').map(s => `<span class="skill-tag">${s.trim()}</span>`).join('');
        return `
            <div class="job-card">
                <div>
                    <div class="job-header">
                        <div>
                            <div class="job-title">${job.title}</div>
                            <div class="job-company">${job.company}</div>
                        </div>
                        <span class="badge ${job.type}">${job.type}</span>
                    </div>
                    <div class="job-meta">
                        <span>📍 ${job.location}</span>
                        <span>💰 ${job.stipend_salary}</span>
                    </div>
                    <p class="job-desc">${job.description}</p>
                    <div class="skills-list">${skillsHtml}</div>
                </div>
                <button class="btn-primary" onclick="openApplyModal(${job.id}, '${job.title.replace(/'/g, "\\'")}', '${job.company.replace(/'/g, "\\'")}')">
                    Apply Now
                </button>
            </div>
        `;
    }).join('');
}

function openApplyModal(jobId, title, company) {
    document.getElementById('apply-job-id').value = jobId;
    document.getElementById('modal-job-title').innerText = title;
    document.getElementById('modal-company').innerText = `at ${company}`;
    document.getElementById('apply-modal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('apply-modal').style.display = 'none';
    document.getElementById('apply-form').reset();
}

async function submitApplication(e) {
    e.preventDefault();
    const payload = {
        job_id: document.getElementById('apply-job-id').value,
        applicant_name: document.getElementById('applicant-name').value,
        applicant_email: document.getElementById('applicant-email').value,
        resume_link: document.getElementById('applicant-resume').value,
        cover_note: document.getElementById('applicant-note').value
    };

    const res = await fetch(`${API_URL}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (res.ok) {
        alert('Application submitted!');
        closeModal();
        fetchApplications();
    } else {
        const err = await res.json();
        alert(err.error || 'Failed to apply.');
    }
}

async function fetchApplications() {
    const res = await fetch(`${API_URL}/applications`);
    const apps = await res.json();

    document.getElementById('app-count').innerText = apps.length;
    const list = document.getElementById('applications-list');

    if (apps.length === 0) {
        list.innerHTML = `<p style="color:#64748b;">You haven't applied to any roles yet.</p>`;
        return;
    }

    list.innerHTML = apps.map(app => `
        <div class="app-card">
            <div>
                <h3>${app.job_title} <span class="badge ${app.type}">${app.type}</span></h3>
                <p style="color:#64748b; font-size:0.9rem;">${app.company} • ${app.location}</p>
                <p style="font-size:0.85rem; margin-top:0.3rem;">
                    Applicant: <strong>${app.applicant_name}</strong> (${app.applicant_email}) • 
                    <a href="${app.resume_link}" target="_blank" style="color:#2563eb;">View Resume</a>
                </p>
            </div>
            <span class="status-pill">${app.status}</span>
        </div>
    `).join('');
}

async function submitNewJob(e) {
    e.preventDefault();
    const payload = {
        title: document.getElementById('job-title').value,
        company: document.getElementById('job-company').value,
        type: document.getElementById('job-type').value,
        location: document.getElementById('job-location').value,
        stipend_salary: document.getElementById('job-stipend').value,
        skills: document.getElementById('job-skills').value,
        description: document.getElementById('job-desc').value
    };

    const res = await fetch(`${API_URL}/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (res.ok) {
        alert('Job listing published!');
        document.getElementById('post-job-form').reset();
        fetchJobs();
        switchTab('browse', document.querySelector('.nav-btn'));
    } else {
        const err = await res.json();
        alert(err.error || 'Error posting job.');
    }
}
