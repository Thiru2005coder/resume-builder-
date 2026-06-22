require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const ResumeSubmission = require("./models/ResumeSubmission");
const { sendResumeEmail } = require("./utils/mailer");

const app = express();
const PORT = process.env.PORT || 5000;

// ---------- MIDDLEWARE ----------
app.use(express.json({ limit: "1mb" }));
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*",
  }),
);

// ---------- DATABASE CONNECTION ----------
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
  });

// ---------- ROUTES ----------

// Health check — useful for confirming the server is alive after deploying
app.get("/", (req, res) => {
  res.json({ status: "ok", service: "ResumeForge backend" });
});

// Main route: receives resume data from the frontend,
// 1. saves it to MongoDB
// 2. emails it to NOTIFY_EMAIL
app.post("/api/submit-resume", async (req, res) => {
  try {
    const body = req.body || {};

    const submission = new ResumeSubmission({
      firstName: body.firstName,
      lastName: body.lastName,
      jobTitle: body.jobTitle,
      email: body.email,
      phone: body.phone,
      location: body.location,
      website: body.website,
      linkedin: body.linkedin,
      github: body.github,
      accentColor: body.accentColor,
      summary: body.summary,
      experience: body.experience || [],
      education: body.education || [],
      skills: body.skills || [],
      projects: body.projects || [],
      certifications: body.certifications || [],
      ipAddress: req.headers["x-forwarded-for"] || req.socket.remoteAddress,
      userAgent: req.headers["user-agent"],
    });

    await submission.save();

    // Send the email — if this fails we still keep the DB record,
    // we just report the email failure back to the client.
    try {
      await sendResumeEmail(submission.toObject());
    } catch (emailErr) {
      console.error("⚠️ Email send failed:", emailErr.message);
      return res.status(201).json({
        success: true,
        savedToDatabase: true,
        emailSent: false,
        message: "Saved, but the notification email failed to send.",
      });
    }

    res.status(201).json({
      success: true,
      savedToDatabase: true,
      emailSent: true,
      message: "Resume submission saved and emailed successfully.",
    });
  } catch (err) {
    console.error("❌ /api/submit-resume error:", err);
    res.status(500).json({
      success: false,
      message: "Something went wrong while saving your resume.",
    });
  }
});

// Optional: list recent submissions (handy for testing — remove or protect in production)
app.get("/api/submissions", async (req, res) => {
  try {
    const submissions = await ResumeSubmission.find()
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, submissions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ---------- START SERVER ----------
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
