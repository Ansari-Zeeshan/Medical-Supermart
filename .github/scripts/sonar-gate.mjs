import fs from 'node:fs';

const token = process.env.SONAR_TOKEN || '';
const hostUrl = (process.env.SONAR_HOST_URL || 'https://sonarcloud.io').replace(/\/$/, '');
const prNumber = process.env.PR_NUMBER || '';
const branchName = process.env.BRANCH_NAME || 'main';
const projectKey = 'Ansari-Zeeshan_Medical-Supermart';

const authHeader = `Basic ${Buffer.from(`${token}:`).toString('base64')}`;

async function sonarGet(path) {
  const res = await fetch(`${hostUrl}${path}`, {
    headers: token ? { Authorization: authHeader } : {}
  });
  if (!res.ok) {
    throw new Error(`Sonar API ${path} failed with ${res.status} ${res.statusText}`);
  }
  return res.json();
}

async function waitForTask() {
  const reportPath = '.scannerwork/report-task.txt';
  if (!fs.existsSync(reportPath)) return;
  const content = fs.readFileSync(reportPath, 'utf8');
  const match = content.match(/^ceTaskId=(.+)$/m);
  const taskId = match?.[1]?.trim();
  if (!taskId) return;

  for (let i = 0; i < 30; i++) {
    const data = await sonarGet(`/api/ce/task?id=${encodeURIComponent(taskId)}`);
    const status = data.task?.status || '';
    if (status === 'SUCCESS') return;
    if (status === 'FAILED' || status === 'CANCELED') {
      console.error(`::error::SonarCloud background analysis task ${status}`);
      process.exit(1);
    }
    await new Promise(resolve => setTimeout(resolve, 3000));
  }
}

async function main() {
  await waitForTask();

  const scopeParam = prNumber
    ? `pullRequest=${encodeURIComponent(prNumber)}`
    : `branch=${encodeURIComponent(branchName)}`;

  const critData = await sonarGet(
    `/api/issues/search?componentKeys=${projectKey}&resolved=false&severities=BLOCKER,CRITICAL&ps=20&${scopeParam}`
  );
  const warnData = await sonarGet(
    `/api/issues/search?componentKeys=${projectKey}&resolved=false&severities=MAJOR,MINOR,INFO&ps=1&${scopeParam}`
  );

  const critCount = critData.total ?? 0;
  const warnCount = warnData.total ?? 0;

  console.log(`SonarCloud Summary -> Critical/Blocker: ${critCount}, Warnings (Major/Minor/Info): ${warnCount}`);

  if (warnCount > 0) {
    console.log(`::warning::${warnCount} non-critical Sonar warnings found (allowed to merge/deploy).`);
  }

  if (critCount > 0) {
    console.error(`::error::${critCount} Critical/Blocker Sonar issues found! Fix these before merging or deploying:`);
    for (const issue of critData.issues || []) {
      console.error(`- [${issue.severity}] ${issue.component}:${issue.line || '?'} — ${issue.message} (${issue.rule})`);
    }
    process.exit(1);
  }
}

try {
  await main();
} catch (err) {
  console.error('::error::Sonar gate check failed:', err?.message || err);
  process.exit(1);
}
