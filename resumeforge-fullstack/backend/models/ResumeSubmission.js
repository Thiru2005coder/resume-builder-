const mongoose = require("mongoose");

// One sub-document shape per dynamic section.
// We keep these loose (Mixed-ish, but typed for clarity) since
// the user can leave most fields blank.

const experienceSchema = new mongoose.Schema(
  {
    jobTitle: String,
    company: String,
    location: String,
    startDate: String,
    endDate: String,
    description: String,
  },
  { _id: false },
);

const educationSchema = new mongoose.Schema(
  {
    degree: String,
    institution: String,
    location: String,
    year: String,
    gpa: String,
    honors: String,
  },
  { _id: false },
);

const projectSchema = new mongoose.Schema(
  {
    name: String,
    tech: String,
    url: String,
    description: String,
  },
  { _id: false },
);

const certificationSchema = new mongoose.Schema(
  {
    name: String,
    org: String,
    date: String,
    credentialId: String,
  },
  { _id: false },
);

const skillSchema = new mongoose.Schema(
  {
    name: String,
    level: String,
  },
  { _id: false },
);

const resumeSubmissionSchema = new mongoose.Schema(
  {
    // Personal
    firstName: String,
    lastName: String,
    jobTitle: String,
    email: String,
    phone: String,
    location: String,
    website: String,
    linkedin: String,
    github: String,
    accentColor: String,

    // Summary
    summary: String,

    // Sections
    experience: [experienceSchema],
    education: [educationSchema],
    skills: [skillSchema],
    projects: [projectSchema],
    certifications: [certificationSchema],

    // Metadata captured automatically by the backend
    submittedAt: { type: Date, default: Date.now },
    ipAddress: String,
    userAgent: String,
  },
  { timestamps: true },
);

module.exports = mongoose.model("ResumeSubmission", resumeSubmissionSchema);
