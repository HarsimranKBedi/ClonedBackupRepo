// scripts/prSummary.js
// This script reads PR details from environment variables and prints them in GitHub Actions logs.

function getEnv(name) {
    const value = process.env[name];
    if (!value) return null;
    return value;
  }
  
  function parseReviewers(jsonString) {
    try {
      const arr = JSON.parse(jsonString); // JSON string -> JS array
      return arr.map((r) => r.login);     // extract usernames
    } catch {
      return [];
    }
  }
  
  function main() {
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
  }
  
  main();