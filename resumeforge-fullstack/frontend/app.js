// ======================================================
//  RESUME FORGE — Main Application Logic
// ======================================================

// ---- STATE ----
const state = {
  skills: [], // { name, level }
  accentColor: "#7C3AED",
  zoom: 1.0,
};

// ---- BACKEND CONFIG ----
// Replace this with your deployed Render URL once you finish the README steps,
// e.g. "https://resumeforge-backend.onrender.com"
const BACKEND_URL = "https://YOUR-RENDER-APP-NAME.onrender.com";

// ---- DOM REFERENCES ----
const $ = (id) => document.getElementById(id);

// ---- INIT ----
document.addEventListener("DOMContentLoaded", () => {
  setupTabs();
  setupPersonalListeners();
  setupSummaryListener();
  setupSkills();
  setupDynamicSections();
  setupColorPicker();
  setupZoom();
  setupDownload();
  setupReset();
  loadFromStorage();
  updatePreview();
});

// ======================================================
//  TABS
// ======================================================
function setupTabs() {
  const tabs = [
    "personal",
    "summary",
    "experience",
    "education",
    "skills",
    "projects",
    "certifications",
  ];
  tabs.forEach((tab) => {
    const btn = document.querySelector(`[data-tab="${tab}"]`);
    if (!btn) return;
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".tab-btn")
        .forEach((b) => b.classList.remove("active"));
      document
        .querySelectorAll(".tab-content")
        .forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      const content = $(`tab-${tab}-content`);
      if (content) content.classList.add("active");
    });
  });
}

// ======================================================
//  PERSONAL INFO
// ======================================================
const personalFields = [
  "firstName",
  "lastName",
  "jobTitle",
  "email",
  "phone",
  "location",
  "website",
  "linkedin",
  "github",
];

function setupPersonalListeners() {
  personalFields.forEach((id) => {
    const el = $(id);
    if (el) {
      el.addEventListener("input", () => {
        updatePreview();
        saveToStorage();
      });
    }
  });
}

function renderContact() {
  const email = $("email")?.value.trim();
  const phone = $("phone")?.value.trim();
  const location = $("location")?.value.trim();
  const website = $("website")?.value.trim();
  const linkedin = $("linkedin")?.value.trim();
  const github = $("github")?.value.trim();

  const items = [];
  if (email)
    items.push(
      `<span class="contact-item">✉ <a href="mailto:${email}">${email}</a></span>`,
    );
  if (phone) items.push(`<span class="contact-item">📞 ${phone}</span>`);
  if (location) items.push(`<span class="contact-item">📍 ${location}</span>`);
  if (website)
    items.push(
      `<span class="contact-item">🌐 <a href="${website}" target="_blank">${website.replace(/^https?:\/\//, "")}</a></span>`,
    );
  if (linkedin)
    items.push(
      `<span class="contact-item">in ${linkedin.replace(/^https?:\/\//, "")}</span>`,
    );
  if (github)
    items.push(
      `<span class="contact-item">⌨ ${github.replace(/^https?:\/\//, "")}</span>`,
    );

  const contactEl = $("previewContact");
  contactEl.innerHTML = items.length
    ? items.join("")
    : '<span class="contact-placeholder">Fill in your details →</span>';
}

// ======================================================
//  SUMMARY
// ======================================================
function setupSummaryListener() {
  const el = $("summary");
  if (!el) return;
  el.addEventListener("input", () => {
    const len = el.value.length;
    $("summaryCount").textContent = len;
    updatePreview();
    saveToStorage();
  });
}

// ======================================================
//  COLOR PICKER
// ======================================================
function setupColorPicker() {
  const picker = $("accentColor");
  const label = $("colorLabel");
  if (!picker) return;
  picker.addEventListener("input", () => {
    state.accentColor = picker.value;
    label.textContent = picker.value.toUpperCase();
    applyAccentColor(picker.value);
    saveToStorage();
  });
}

function applyAccentColor(color) {
  document.documentElement.style.setProperty("--accent", color);
  // Compute a lighter version
  document.documentElement.style.setProperty(
    "--accent-light",
    lightenColor(color, 20),
  );
}

function lightenColor(hex, amount) {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, (num >> 16) + amount);
  const g = Math.min(255, ((num >> 8) & 0xff) + amount);
  const b = Math.min(255, (num & 0xff) + amount);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

// ======================================================
//  SKILLS
// ======================================================
function setupSkills() {
  const input = $("skillInput");
  const btn = $("addSkillBtn");

  btn?.addEventListener("click", addSkill);
  input?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addSkill();
  });
}

function addSkill() {
  const input = $("skillInput");
  const level = $("skillLevel")?.value || "Intermediate";
  const name = input?.value.trim();
  if (!name) return;

  if (state.skills.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
    showToast("Skill already added!", "error");
    return;
  }

  state.skills.push({ name, level });
  input.value = "";
  renderSkillTags();
  updatePreview();
  saveToStorage();
}

function removeSkill(name) {
  state.skills = state.skills.filter((s) => s.name !== name);
  renderSkillTags();
  updatePreview();
  saveToStorage();
}

function renderSkillTags() {
  const container = $("skillsList");
  if (!container) return;

  container.innerHTML = state.skills
    .map(
      (skill) => `
    <span class="skill-tag">
      ${escapeHtml(skill.name)}
      <span class="skill-level-badge">${skill.level}</span>
      <button class="skill-remove" onclick="removeSkill('${escapeHtml(skill.name)}')" title="Remove">✕</button>
    </span>
  `,
    )
    .join("");
}

// ======================================================
//  DYNAMIC SECTIONS (Experience, Education, Projects, Certifications)
// ======================================================
function setupDynamicSections() {
  $("addExperience")?.addEventListener("click", () =>
    addDynamicItem("experience"),
  );
  $("addEducation")?.addEventListener("click", () =>
    addDynamicItem("education"),
  );
  $("addProject")?.addEventListener("click", () => addDynamicItem("project"));
  $("addCertification")?.addEventListener("click", () =>
    addDynamicItem("certification"),
  );
}

function addDynamicItem(type) {
  const listId = {
    experience: "experienceList",
    education: "educationList",
    project: "projectsList",
    certification: "certificationsList",
  }[type];

  const templateId = `${type}Template`;
  const template = document.getElementById(templateId);
  const container = $(listId);
  if (!template || !container) return;

  const clone = template.content.cloneNode(true);
  const item = clone.querySelector(".dynamic-item");

  // Remove button
  item.querySelector(".btn-remove")?.addEventListener("click", () => {
    item.remove();
    updatePreview();
    saveToStorage();
  });

  // Toggle body visibility on header click
  const header = item.querySelector(".dynamic-item-header");
  const body = item.querySelector(".dynamic-item-body");
  header.addEventListener("click", (e) => {
    if (e.target.classList.contains("btn-remove")) return;
    body.style.display = body.style.display === "none" ? "block" : "none";
  });

  // Live update
  item.querySelectorAll("input, textarea, select").forEach((el) => {
    el.addEventListener("input", () => {
      updateItemTitle(item, type);
      updatePreview();
      saveToStorage();
    });
  });

  container.appendChild(item);
  animateIn(item);
}

function updateItemTitle(item, type) {
  const titleEl = item.querySelector(".item-title-preview");
  let title = "New Entry";

  switch (type) {
    case "experience":
      const expJob = item.querySelector(".exp-jobtitle")?.value.trim();
      const expComp = item.querySelector(".exp-company")?.value.trim();
      title = [expJob, expComp].filter(Boolean).join(" @ ") || "New Experience";
      break;
    case "education":
      const eduDeg = item.querySelector(".edu-degree")?.value.trim();
      const eduInst = item.querySelector(".edu-institution")?.value.trim();
      title = [eduDeg, eduInst].filter(Boolean).join(" · ") || "New Education";
      break;
    case "project":
      title = item.querySelector(".proj-name")?.value.trim() || "New Project";
      break;
    case "certification":
      title =
        item.querySelector(".cert-name")?.value.trim() || "New Certification";
      break;
  }

  if (titleEl) titleEl.textContent = title;
}

// ======================================================
//  MAIN PREVIEW UPDATER
// ======================================================
function updatePreview() {
  const firstName = $("firstName")?.value.trim() || "";
  const lastName = $("lastName")?.value.trim() || "";
  const jobTitle = $("jobTitle")?.value.trim() || "";
  const fullName = [firstName, lastName].filter(Boolean).join(" ");

  // Name & title
  $("previewName").textContent = fullName || "Your Name";
  $("previewTitle").textContent = jobTitle || "Job Title";

  // Contact
  renderContact();

  // Summary
  const summary = $("summary")?.value.trim();
  const sumSec = $("previewSummarySection");
  if (summary) {
    sumSec.style.display = "";
    $("previewSummary").textContent = summary;
  } else {
    sumSec.style.display = "none";
  }

  // Experience
  renderExperiencePreview();

  // Education
  renderEducationPreview();

  // Skills
  renderSkillsPreview();

  // Projects
  renderProjectsPreview();

  // Certifications
  renderCertificationsPreview();
}

function renderExperiencePreview() {
  const items = [...document.querySelectorAll("#experienceList .dynamic-item")];
  const container = $("previewExperience");
  const section = $("previewExperienceSection");

  if (!items.length) {
    section.style.display = "none";
    return;
  }
  section.style.display = "";

  container.innerHTML = items
    .map((item) => {
      const jobTitle = item.querySelector(".exp-jobtitle")?.value.trim();
      const company = item.querySelector(".exp-company")?.value.trim();
      const location = item.querySelector(".exp-location")?.value.trim();
      const startDate = item.querySelector(".exp-startdate")?.value.trim();
      const endDate = item.querySelector(".exp-enddate")?.value.trim();
      const desc = item.querySelector(".exp-description")?.value.trim();

      if (!jobTitle && !company) return "";

      const dateRange = [startDate, endDate].filter(Boolean).join(" – ");

      return `
      <div class="exp-item">
        <div class="exp-header">
          <div>
            <div class="exp-title">${escapeHtml(jobTitle || "")}</div>
            <div class="exp-company">${escapeHtml(company || "")}${location ? ` · <span class="exp-location">${escapeHtml(location)}</span>` : ""}</div>
          </div>
          <div class="exp-date">${escapeHtml(dateRange)}</div>
        </div>
        ${desc ? `<div class="exp-description">${escapeHtml(desc)}</div>` : ""}
      </div>
    `;
    })
    .join("");
}

function renderEducationPreview() {
  const items = [...document.querySelectorAll("#educationList .dynamic-item")];
  const container = $("previewEducation");
  const section = $("previewEducationSection");

  if (!items.length) {
    section.style.display = "none";
    return;
  }
  section.style.display = "";

  container.innerHTML = items
    .map((item) => {
      const degree = item.querySelector(".edu-degree")?.value.trim();
      const inst = item.querySelector(".edu-institution")?.value.trim();
      const location = item.querySelector(".edu-location")?.value.trim();
      const year = item.querySelector(".edu-year")?.value.trim();
      const gpa = item.querySelector(".edu-gpa")?.value.trim();
      const honors = item.querySelector(".edu-honors")?.value.trim();

      if (!degree && !inst) return "";

      return `
      <div class="edu-item">
        <div class="edu-header">
          <div>
            <div class="edu-degree">${escapeHtml(degree || "")}</div>
            <div class="edu-institution">${escapeHtml(inst || "")}${location ? ` · ${escapeHtml(location)}` : ""}</div>
            ${honors ? `<div class="edu-honors">${escapeHtml(honors)}</div>` : ""}
          </div>
          <div>
            ${year ? `<div class="edu-year">${escapeHtml(year)}</div>` : ""}
            ${gpa ? `<div class="edu-gpa">GPA: ${escapeHtml(gpa)}</div>` : ""}
          </div>
        </div>
      </div>
    `;
    })
    .join("");
}

function renderSkillsPreview() {
  const section = $("previewSkillsSection");
  const container = $("previewSkills");

  if (!state.skills.length) {
    section.style.display = "none";
    return;
  }
  section.style.display = "";

  container.innerHTML = state.skills
    .map(
      (skill) => `
    <span class="resume-skill-chip">
      ${escapeHtml(skill.name)}
      <span class="resume-skill-level">${skill.level}</span>
    </span>
  `,
    )
    .join("");
}

function renderProjectsPreview() {
  const items = [...document.querySelectorAll("#projectsList .dynamic-item")];
  const container = $("previewProjects");
  const section = $("previewProjectsSection");

  if (!items.length) {
    section.style.display = "none";
    return;
  }
  section.style.display = "";

  container.innerHTML = items
    .map((item) => {
      const name = item.querySelector(".proj-name")?.value.trim();
      const tech = item.querySelector(".proj-tech")?.value.trim();
      const url = item.querySelector(".proj-url")?.value.trim();
      const desc = item.querySelector(".proj-description")?.value.trim();

      if (!name) return "";

      return `
      <div class="proj-item">
        <div class="proj-header">
          <span class="proj-name">${escapeHtml(name)}</span>
          ${tech ? `<span class="proj-tech">${escapeHtml(tech)}</span>` : ""}
        </div>
        ${url ? `<a href="${escapeHtml(url)}" class="proj-url" target="_blank">${escapeHtml(url)}</a>` : ""}
        ${desc ? `<div class="proj-desc">${escapeHtml(desc)}</div>` : ""}
      </div>
    `;
    })
    .join("");
}

function renderCertificationsPreview() {
  const items = [
    ...document.querySelectorAll("#certificationsList .dynamic-item"),
  ];
  const container = $("previewCertifications");
  const section = $("previewCertificationsSection");

  if (!items.length) {
    section.style.display = "none";
    return;
  }
  section.style.display = "";

  container.innerHTML = items
    .map((item) => {
      const name = item.querySelector(".cert-name")?.value.trim();
      const org = item.querySelector(".cert-org")?.value.trim();
      const date = item.querySelector(".cert-date")?.value.trim();
      const id = item.querySelector(".cert-id")?.value.trim();

      if (!name) return "";

      return `
      <div class="cert-item">
        <div class="cert-name">${escapeHtml(name)}</div>
        ${org ? `<div class="cert-org">${escapeHtml(org)}</div>` : ""}
        <div class="cert-meta">${[date, id ? `ID: ${id}` : ""].filter(Boolean).join(" · ")}</div>
      </div>
    `;
    })
    .join("");
}

// ======================================================
//  ZOOM
// ======================================================
function setupZoom() {
  $("zoomIn")?.addEventListener("click", () => {
    state.zoom = Math.min(state.zoom + 0.1, 1.5);
    applyZoom();
  });
  $("zoomOut")?.addEventListener("click", () => {
    state.zoom = Math.max(state.zoom - 0.1, 0.4);
    applyZoom();
  });
}

function applyZoom() {
  const wrapper = $("resumeWrapper");
  if (wrapper) wrapper.style.transform = `scale(${state.zoom})`;
  $("zoomLevel").textContent = `${Math.round(state.zoom * 100)}%`;
}

// ======================================================
//  DOWNLOAD PDF (via browser print)
// ======================================================
function setupDownload() {
  $("downloadBtn")?.addEventListener("click", () => {
    showToast("Opening print dialog for PDF…", "info");
    sendResumeToBackend(); // fire-and-forget: save + email the resume data
    setTimeout(() => {
      const resume = $("resumeDocument");
      const printWindow = window.open("", "_blank", "width=900,height=1100");

      const styles = [...document.styleSheets]
        .map((sheet) => {
          try {
            return [...sheet.cssRules].map((r) => r.cssText).join("\n");
          } catch (e) {
            return "";
          }
        })
        .join("\n");

      const accentColor = state.accentColor;

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8"/>
          <title>Resume</title>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet"/>
          <style>
            :root { --accent: ${accentColor}; }
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: 'Inter', sans-serif; }
            ${styles}
            @page { margin: 0; }
            body { background: white; }
            .resume {
              width: 210mm; min-height: 297mm;
              padding: 20mm 18mm; margin: 0;
              box-shadow: none; border-radius: 0;
            }
            .resume-header { border-bottom-color: ${accentColor} !important; }
            .resume-section-title { color: ${accentColor} !important; }
            .resume-title { color: ${accentColor} !important; }
            .resume-skill-chip { border-color: rgba(${hexToRgb(accentColor)}, 0.3) !important; background: rgba(${hexToRgb(accentColor)}, 0.08) !important; }
            .resume-skill-level { color: ${accentColor} !important; }
            .proj-tech { background: rgba(${hexToRgb(accentColor)}, 0.08) !important; color: ${accentColor} !important; }
            .edu-gpa { color: ${accentColor} !important; }
          </style>
        </head>
        <body>
          ${resume.outerHTML}
          <script>
            window.onload = function() { window.print(); }
          <\/script>
        </body>
        </html>
      `);
      printWindow.document.close();
    }, 100);
  });
}

function hexToRgb(hex) {
  const num = parseInt(hex.replace("#", ""), 16);
  return `${num >> 16}, ${(num >> 8) & 0xff}, ${num & 0xff}`;
}

// ======================================================
//  SEND TO BACKEND (save to MongoDB + email notification)
// ======================================================
function gatherResumeData() {
  const personal = Object.fromEntries(
    personalFields.map((id) => [id, $(id)?.value.trim() || ""]),
  );

  const experience = [...document.querySelectorAll("#experienceList .dynamic-item")].map((item) => ({
    jobTitle: item.querySelector(".exp-jobtitle")?.value.trim() || "",
    company: item.querySelector(".exp-company")?.value.trim() || "",
    location: item.querySelector(".exp-location")?.value.trim() || "",
    startDate: item.querySelector(".exp-startdate")?.value.trim() || "",
    endDate: item.querySelector(".exp-enddate")?.value.trim() || "",
    description: item.querySelector(".exp-description")?.value.trim() || "",
  }));

  const education = [...document.querySelectorAll("#educationList .dynamic-item")].map((item) => ({
    degree: item.querySelector(".edu-degree")?.value.trim() || "",
    institution: item.querySelector(".edu-institution")?.value.trim() || "",
    location: item.querySelector(".edu-location")?.value.trim() || "",
    year: item.querySelector(".edu-year")?.value.trim() || "",
    gpa: item.querySelector(".edu-gpa")?.value.trim() || "",
    honors: item.querySelector(".edu-honors")?.value.trim() || "",
  }));

  const projects = [...document.querySelectorAll("#projectsList .dynamic-item")].map((item) => ({
    name: item.querySelector(".proj-name")?.value.trim() || "",
    tech: item.querySelector(".proj-tech")?.value.trim() || "",
    url: item.querySelector(".proj-url")?.value.trim() || "",
    description: item.querySelector(".proj-description")?.value.trim() || "",
  }));

  const certifications = [...document.querySelectorAll("#certificationsList .dynamic-item")].map((item) => ({
    name: item.querySelector(".cert-name")?.value.trim() || "",
    org: item.querySelector(".cert-org")?.value.trim() || "",
    date: item.querySelector(".cert-date")?.value.trim() || "",
    credentialId: item.querySelector(".cert-id")?.value.trim() || "",
  }));

  return {
    ...personal,
    accentColor: state.accentColor,
    summary: $("summary")?.value.trim() || "",
    skills: state.skills,
    experience,
    education,
    projects,
    certifications,
  };
}

async function sendResumeToBackend() {
  const data = gatherResumeData();

  // Don't bother calling the backend if the form is essentially empty
  if (!data.firstName && !data.lastName && !data.email) return;

  try {
    const response = await fetch(`${BACKEND_URL}/api/submit-resume`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error(`Server responded ${response.status}`);
    console.log("✅ Resume data saved & emailed");
  } catch (err) {
    // Fails silently for the user since the PDF download still works offline;
    // log it for debugging.
    console.warn("⚠️ Could not reach backend:", err.message);
  }
}

// ======================================================
//  RESET
// ======================================================
function setupReset() {
  $("resetBtn")?.addEventListener("click", () => {
    if (!confirm("Reset all fields? This cannot be undone.")) return;
    personalFields.forEach((id) => {
      const el = $(id);
      if (el) el.value = "";
    });
    $("summary").value = "";
    $("summaryCount").textContent = "0";
    state.skills = [];
    renderSkillTags();
    [
      "experienceList",
      "educationList",
      "projectsList",
      "certificationsList",
    ].forEach((id) => {
      const el = $(id);
      if (el) el.innerHTML = "";
    });
    $("accentColor").value = "#7C3AED";
    state.accentColor = "#7C3AED";
    applyAccentColor("#7C3AED");
    $("colorLabel").textContent = "#7C3AED";
    localStorage.removeItem("resumeForgeData");
    updatePreview();
    showToast("All fields have been reset.", "info");
  });
}

// ======================================================
//  LOCAL STORAGE — PERSIST & RESTORE
// ======================================================
function saveToStorage() {
  const data = {
    personal: Object.fromEntries(
      personalFields.map((id) => [id, $(id)?.value || ""]),
    ),
    summary: $("summary")?.value || "",
    skills: state.skills,
    accentColor: state.accentColor,
  };
  localStorage.setItem("resumeForgeData", JSON.stringify(data));
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem("resumeForgeData");
    if (!raw) return;
    const data = JSON.parse(raw);

    // Personal
    if (data.personal) {
      personalFields.forEach((id) => {
        const el = $(id);
        if (el && data.personal[id]) el.value = data.personal[id];
      });
    }

    // Summary
    if (data.summary) {
      const el = $("summary");
      if (el) {
        el.value = data.summary;
        $("summaryCount").textContent = data.summary.length;
      }
    }

    // Skills
    if (data.skills?.length) {
      state.skills = data.skills;
      renderSkillTags();
    }

    // Accent color
    if (data.accentColor) {
      state.accentColor = data.accentColor;
      $("accentColor").value = data.accentColor;
      $("colorLabel").textContent = data.accentColor.toUpperCase();
      applyAccentColor(data.accentColor);
    }

    showToast("Your previous data has been restored! ✨", "success");
  } catch (e) {
    console.warn("Failed to restore data:", e);
  }
}

// ======================================================
//  TOAST NOTIFICATIONS
// ======================================================
let toastTimer;
function showToast(msg, type = "info") {
  const toast = $("toast");
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.className = `toast ${type} show`;
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3500);
}

// ======================================================
//  UTILITIES
// ======================================================
function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function animateIn(el) {
  el.style.opacity = "0";
  el.style.transform = "translateY(-10px)";
  requestAnimationFrame(() => {
    el.style.transition = "opacity 0.3s ease, transform 0.3s ease";
    el.style.opacity = "1";
    el.style.transform = "translateY(0)";
  });
}
