const nodemailer = require("nodemailer");

// Reusable transporter using Gmail + an App Password.
// (See README Step 3 for how to generate EMAIL_PASS.)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildHtml(data) {
  const {
    firstName,
    lastName,
    jobTitle,
    email,
    phone,
    location,
    website,
    linkedin,
    github,
    summary,
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    submittedAt,
  } = data;

  const row = (label, value) =>
    value ? `<tr><td style="padding:4px 10px;color:#555;"><b>${label}</b></td><td style="padding:4px 10px;">${escapeHtml(value)}</td></tr>` : "";

  const expHtml = experience
    .map(
      (e) => `
      <li style="margin-bottom:10px;">
        <b>${escapeHtml(e.jobTitle)}</b> at ${escapeHtml(e.company)} ${e.location ? "(" + escapeHtml(e.location) + ")" : ""}<br/>
        <i>${escapeHtml(e.startDate)} – ${escapeHtml(e.endDate)}</i><br/>
        <span style="white-space:pre-wrap;">${escapeHtml(e.description)}</span>
      </li>`,
    )
    .join("");

  const eduHtml = education
    .map(
      (e) => `
      <li style="margin-bottom:10px;">
        <b>${escapeHtml(e.degree)}</b> — ${escapeHtml(e.institution)} ${e.location ? "(" + escapeHtml(e.location) + ")" : ""}<br/>
        ${e.year ? "Year: " + escapeHtml(e.year) + " " : ""}${e.gpa ? " | GPA: " + escapeHtml(e.gpa) : ""}<br/>
        ${e.honors ? escapeHtml(e.honors) : ""}
      </li>`,
    )
    .join("");

  const skillsHtml = skills
    .map((s) => `${escapeHtml(s.name)} (${escapeHtml(s.level)})`)
    .join(", ");

  const projectsHtml = projects
    .map(
      (p) => `
      <li style="margin-bottom:10px;">
        <b>${escapeHtml(p.name)}</b> ${p.tech ? "— " + escapeHtml(p.tech) : ""}<br/>
        ${p.url ? `<a href="${escapeHtml(p.url)}">${escapeHtml(p.url)}</a><br/>` : ""}
        ${escapeHtml(p.description)}
      </li>`,
    )
    .join("");

  const certsHtml = certifications
    .map(
      (c) => `
      <li style="margin-bottom:10px;">
        <b>${escapeHtml(c.name)}</b> ${c.org ? "— " + escapeHtml(c.org) : ""}<br/>
        ${c.date ? escapeHtml(c.date) : ""} ${c.credentialId ? " | ID: " + escapeHtml(c.credentialId) : ""}
      </li>`,
    )
    .join("");

  return `
  <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#222;">
    <h2 style="color:#7C3AED;">New ResumeForge Submission</h2>
    <p style="color:#777;font-size:13px;">Submitted: ${escapeHtml(new Date(submittedAt).toLocaleString())}</p>

    <h3 style="border-bottom:2px solid #7C3AED;padding-bottom:4px;">Personal Information</h3>
    <table>
      ${row("Name", `${firstName || ""} ${lastName || ""}`.trim())}
      ${row("Job Title", jobTitle)}
      ${row("Email", email)}
      ${row("Phone", phone)}
      ${row("Location", location)}
      ${row("Website", website)}
      ${row("LinkedIn", linkedin)}
      ${row("GitHub", github)}
    </table>

    ${summary ? `<h3 style="border-bottom:2px solid #7C3AED;padding-bottom:4px;">Summary</h3><p>${escapeHtml(summary)}</p>` : ""}

    ${experience.length ? `<h3 style="border-bottom:2px solid #7C3AED;padding-bottom:4px;">Experience</h3><ul>${expHtml}</ul>` : ""}

    ${education.length ? `<h3 style="border-bottom:2px solid #7C3AED;padding-bottom:4px;">Education</h3><ul>${eduHtml}</ul>` : ""}

    ${skills.length ? `<h3 style="border-bottom:2px solid #7C3AED;padding-bottom:4px;">Skills</h3><p>${skillsHtml}</p>` : ""}

    ${projects.length ? `<h3 style="border-bottom:2px solid #7C3AED;padding-bottom:4px;">Projects</h3><ul>${projectsHtml}</ul>` : ""}

    ${certifications.length ? `<h3 style="border-bottom:2px solid #7C3AED;padding-bottom:4px;">Certifications</h3><ul>${certsHtml}</ul>` : ""}
  </div>`;
}

/**
 * Sends one email containing the full resume data.
 * @param {object} data - the resume submission document (plain object)
 */
async function sendResumeEmail(data) {
  const to = process.env.NOTIFY_EMAIL;
  const fromName = "ResumeForge";

  const mailOptions = {
    from: `"${fromName}" <${process.env.EMAIL_USER}>`,
    to,
    subject: `New Resume Submission — ${data.firstName || ""} ${data.lastName || ""}`.trim(),
    html: buildHtml(data),
  };

  return transporter.sendMail(mailOptions);
}

module.exports = { sendResumeEmail };
