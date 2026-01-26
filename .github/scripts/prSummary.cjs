// scripts/prSummary.js
// Reads PR details from env variables, prints them in Actions logs,
// waits for SonarQube/SonarCloud metrics (retry),
// then sends email via SMTP (Nodemailer).

const nodemailer = require("nodemailer");

function getEnv(name, required = false) {
  const value = process.env[name];
  if (required && (!value || value.trim() === "")) {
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

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ✅ fetch sonar metrics for THIS PR (WITH WAIT + RETRY)
async function fetchSonarMetricsWithRetry() {
  const sonarHost = getEnv("SONAR_HOST_URL");        // ex: https://sonarcloud.io
  const sonarToken = getEnv("SONAR_TOKEN");          // secret token
  const projectKey = getEnv("SONAR_PROJECT_KEY");    // your project key
  const prNumber = getEnv("PR_NUMBER");              // from GitHub PR event

  // If Sonar not configured, skip silently
  if (!sonarHost || !sonarToken || !projectKey || !prNumber) {
    return null;
  }

  const metricKeys = [
    "coverage",
    "bugs",
    "vulnerabilities",
    "code_smells",
    "duplicated_lines_density",
    "security_hotspots",
  ];

  const base = sonarHost.replace(/\/$/, "");
  const url =
    `${base}/api/measures/component?component=${encodeURIComponent(projectKey)}` +
    `&metricKeys=${encodeURIComponent(metricKeys.join(","))}` +
    `&pullRequest=${encodeURIComponent(prNumber)}`;

  const authHeader = Buffer.from(`${sonarToken}:`).toString("base64");

  const MAX_TRIES = 12;   // 12 times
  const WAIT_MS = 10000;  // 10 sec each => 2 min total

  for (let attempt = 1; attempt <= MAX_TRIES; attempt++) {
    console.log(`🔄 Waiting for Sonar metrics... attempt ${attempt}/${MAX_TRIES}`);

    const res = await fetch(url, {
      headers: {
        Authorization: `Basic ${authHeader}`,
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Sonar API failed (${res.status}): ${text}`);
    }

    const data = await res.json();
    const measures = data?.component?.measures || [];

    // Convert array -> object { metric: value }
    const map = {};
    for (const m of measures) {
      map[m.metric] = m.value ?? "N/A";
    }

    // ✅ Check if Sonar has started returning real values
    if (Object.keys(map).length > 0) {
      console.log("✅ Sonar metrics ready!");
      return map;
    }

    console.log("⏳ Sonar not ready yet... sleeping 10 seconds...");
    await sleep(WAIT_MS);
  }

  console.log("⚠️ Sonar metrics still not ready after waiting.");
  return null;
}

async function sendEmail(subject, textBody) {
  const smtpHost = getEnv("SMTP_HOST", true);
  const smtpPort = parseInt(getEnv("SMTP_PORT", true), 10);
  const smtpUser = getEnv("SMTP_USER", true);
  const smtpPass = getEnv("SMTP_PASS", true);

  const emailFrom = getEnv("EMAIL_FROM", true);
  const emailTo = getEnv("EMAIL_TO", true);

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
    subject,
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

  // ✅ Wait for Sonar metrics
  let sonarMetrics = null;
  try {
    sonarMetrics = await fetchSonarMetricsWithRetry();
  } catch (err) {
    console.log("⚠️ Sonar fetch failed:", err.message);
  }

  const sonarText = sonarMetrics
    ? `
SonarQube PR Metrics:
Coverage (%)                : ${sonarMetrics.coverage ?? "N/A"}
Bugs                        : ${sonarMetrics.bugs ?? "N/A"}
Vulnerabilities             : ${sonarMetrics.vulnerabilities ?? "N/A"}
Code Smells                 : ${sonarMetrics.code_smells ?? "N/A"}
Security Hotspots           : ${sonarMetrics.security_hotspots ?? "N/A"}
Duplicated Lines Density %  : ${sonarMetrics.duplicated_lines_density ?? "N/A"}
`.trim()
    : "SonarQube PR Metrics: Not available / not configured / not ready";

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
  console.log("----------------------------------");
  console.log(sonarText);
  console.log("----------------------------------");

  // ✅ Email subject + body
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

${sonarText}
`.trim();

  // ✅ Send email only if SMTP variables exist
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