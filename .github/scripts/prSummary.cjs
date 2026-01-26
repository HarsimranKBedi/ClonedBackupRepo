// scripts/prSummary.js
// Reads PR details from env variables, prints them in Actions logs,
// and sends an email using SMTP (Nodemailer).

const nodemailer = require("nodemailer");

function getEnv(name, required = false) {
  const value = process.env[name];
  if (required && !value) {
    throw new Error(`Missing required env variable: ${name}`);
  }
  return value || null;
}

function parseReviewers(jsonString) {
  try {
    const arr = JSON.parse(jsonString);
    return arr.map((r) => r.login);
  } catch {
    return [];
  }
}

async function sendEmail(subject, textBody) {
  // These will come from GitHub Secrets (or hardcode for testing - not recommended)
  const smtpHost = getEnv("SMTP_HOST", true);
  const smtpPort = parseInt(getEnv("SMTP_PORT", true), 10);
  const smtpUser = getEnv("SMTP_USER", true);
  const smtpPass = getEnv("SMTP_PASS", true);

  const emailFrom = getEnv("EMAIL_FROM", true); // ex: "harbedi13@gmail.com"
  const emailTo = getEnv("EMAIL_TO", true);     // ex: "harbedi13@gmail.com"

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465, // true only for 465, false for 587
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  await transporter.sendMail({
    from: emailFrom,
    to: emailTo,
    subject: subject,
    text: textBody,
  });
}

async function main() {
  // PR data
  const prNumber = getEnv("PR_NUMBER");
  const prTitle = getEnv("PR_TITLE");
  const prAuthor = getEnv("PR_AUTHOR");
  const prCreatedAt = getEnv("PR_CREATED_AT");
  const prHeadBranch = getEnv("PR_HEAD_BRANCH");
  const prBaseBranch = getEnv("PR_BASE_BRANCH");
  const prUrl = getEnv("PR_URL");

  const reviewersJson = process.env.PR_REVIEWERS_JSON || "[]";
  const reviewers = parseReviewers(reviewersJson);
  const reviewersText = reviewers.length ? reviewers.join(", ") : "None assigned";

  // ✅ Logs in Actions
  console.log("✅ PR SUMMARY (Logs in Actions)");
  console.log("----------------------------------");
  console.log(`PR Number     : #${prNumber}`);
  console.log(`PR Title      : ${prTitle}`);
  console.log(`Created By    : ${prAuthor}`);
  console.log(`Created At    : ${prCreatedAt}`);
  console.log(`From Branch   : ${prHeadBranch}`);
  console.log(`To Branch     : ${prBaseBranch}`);
  console.log(`Reviewers     : ${reviewersText}`);
  console.log(`PR Link       : ${prUrl}`);
  console.log("SMTP_USER:", process.env.SMTP_USER);
  console.log("SMTP_HOST:", process.env.SMTP_HOST);
  console.log("SMTP_PORT:", process.env.SMTP_PORT);
  console.log("----------------------------------");

  // ✅ Email subject + body
  //TESTING IF SONARQUBE WORKS
  const subject = `PR #${prNumber} - ${prTitle}`;
  const body = `
PR Summary

PR Number     : #${prNumber}
PR Title      : ${prTitle}
Created By    : ${prAuthor}
Created At    : ${prCreatedAt}
From Branch   : ${prHeadBranch}
To Branch     : ${prBaseBranch}
Reviewers     : ${reviewersText}
PR Link       : ${prUrl}
`.trim();

  // ✅ Send email only if SMTP variables exist
  // This helps you test without secrets first.
  const smtpHost = getEnv("SMTP_HOST");
  if (!smtpHost) {
    console.log("⚠️ SMTP not configured. Skipping email sending.");
    console.log("   (Add SMTP_* + EMAIL_* env variables in workflow to enable email)");
    return;
  }

  await sendEmail(subject, body);
  console.log("✅ Email sent successfully.");
}

main().catch((err) => {
  console.error("❌ Script failed:", err.message);
  process.exit(1);
});