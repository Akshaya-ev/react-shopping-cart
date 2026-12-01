const fs = require('node:fs');
const path = require('node:path');

const root = process.cwd();
const planPath = path.join(root, 'docs', 'impl-plan.md');
const approvalsPath = path.join(root, 'docs', 'approvals.md');

function readInput() {
  let input = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => {
    input += chunk;
  });
  return new Promise((resolve, reject) => {
    process.stdin.on('end', () => {
      try {
        resolve(JSON.parse(input));
      } catch (error) {
        reject(error);
      }
    });
  });
}

function allStrings(value, output) {
  if (typeof value === 'string') {
    output.push(value);
  } else if (Array.isArray(value)) {
    value.forEach((item) => allStrings(item, output));
  } else if (value && typeof value === 'object') {
    Object.keys(value).forEach((key) => allStrings(value[key], output));
  }
  return output;
}

function sourcePath(value) {
  return /(^|[\\/])src[\\/]/i.test(value) || /^src[\\/]/i.test(value);
}

function patchTouchesSource(value) {
  const fileHeaders = value.matchAll(/^\*\*\* (?:Add|Update|Delete|Move to):\s+(.+)$/gm);
  for (const header of fileHeaders) {
    if (sourcePath(header[1].trim())) return true;
  }
  const diffHeaders = value.matchAll(/^\+\+\+\s+(?:b\/)?(.+)$/gm);
  for (const header of diffHeaders) {
    if (sourcePath(header[1].trim())) return true;
  }
  return false;
}

function hasSourceTarget(value, key) {
  if (typeof value === 'string') {
    if (/patch/i.test(key || '') && patchTouchesSource(value)) return true;
    if (/path|file|uri|target/i.test(key || '') && sourcePath(value.trim())) return true;
    return false;
  }
  if (Array.isArray(value)) {
    return value.some((item) => hasSourceTarget(item, key));
  }
  if (value && typeof value === 'object') {
    return Object.keys(value).some((childKey) =>
      hasSourceTarget(value[childKey], childKey)
    );
  }
  return false;
}

function hasShellSourceWrite(toolName, input) {
  if (!/^(bash|powershell|Bash)$/i.test(toolName)) return false;
  const commands = allStrings(input, [])
    .join('\n')
    .split(/(?:\r?\n|;|&&|\|\|)/);

  return commands.some((command) => {
    const sourcePath = /(?:^|[\s"'`])(?:\.\/)?src[\\/][^\s"'`]*/i.test(
      command
    );
    if (!sourcePath) return false;

    const directWrite =
      /\b(?:tee|Set-Content|Out-File|Add-Content|New-Item|Remove-Item|Move-Item|Copy-Item|apply_patch|git\s+(?:apply|restore|checkout)|sed\s+-i|perl\s+-i|cp|mv|rm)\b/i.test(
        command
      );
    const redirectedWrite =
      /(?:>>?|>\s*)\s*["']?(?:\.\/)?src[\\/]/i.test(command);
    const scriptedWrite =
      /\b(?:python(?:3)?|node)\b[\s\S]*(?:writeFile(?:Sync)?|write_text|open\s*\([^)]*['"]w|fs\.write)/i.test(
        command
      );

    return directWrite || redirectedWrite || scriptedWrite;
  });
}

function planIsApproved() {
  if (!fs.existsSync(planPath) || !fs.existsSync(approvalsPath)) return false;
  const plan = fs.readFileSync(planPath, 'utf8');
  const approvals = fs.readFileSync(approvalsPath, 'utf8');
  const hasStatus =
    /^Status: Approved by .+,\s*\d{4}-\d{2}-\d{2}\s*$/m.test(plan.split(/\r?\n/).slice(0, 5).join('\n'));
  const hasLedgerEntry =
    /^\|\s*Phase 4: Planning\s*\|\s*docs\/impl-plan\.md\s*\|\s*[^|]+\|\s*\d{4}-\d{2}-\d{2}\s*\|\s*Approved\s*\|/m.test(
      approvals
    );
  return hasStatus && hasLedgerEntry;
}

function deny(reason) {
  process.stdout.write(
    JSON.stringify({
      permissionDecision: 'deny',
      permissionDecisionReason: reason,
    })
  );
}

async function main() {
  const event = await readInput();
  const toolName = event.tool_name || event.toolName || '';
  const input = event.tool_input || event.toolArgs || {};
  const strings = allStrings(input, []);
  const text = strings.join('\n');
  const secretPatterns = [
    /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
    /\bAKIA[0-9A-Z]{16}\b/,
    /\bgh[pousr]_[A-Za-z0-9_]{30,}\b/,
    /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
    /\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}\b/,
    /\bsk_live_[A-Za-z0-9]{16,}\b/,
    /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/,
    /\b(?:api[_-]?key|secret|password|token)\s*[:=]\s*["']?[A-Za-z0-9+/=_-]{24,}/i,
  ];

  if (secretPatterns.some((pattern) => pattern.test(text))) {
    deny('A secret-like value was detected in the requested change. Remove it and use a safe placeholder or environment variable.');
    return;
  }

  const sourceEditTools =
    /^(?:edit|create|apply_patch|str_replace_editor|Edit|Write|multi_edit)$/i.test(
      toolName
    );
  const sourceChange =
    (sourceEditTools && hasSourceTarget(input, '')) ||
    patchTouchesSource(text) ||
    hasShellSourceWrite(toolName, input);

  if (sourceChange) {
    if (!planIsApproved()) {
      deny(
        'Phase 5 is locked. A human must approve docs/impl-plan.md, mark its status with their name and date, and record Phase 4 approval in docs/approvals.md before src/ can be edited.'
      );
    }
  }
}

main().catch((error) => {
  process.stderr.write(`AI SDLC pre-tool hook failed: ${error.message}\n`);
  process.exitCode = 1;
});
