const { spawnSync } = require('node:child_process');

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
  const headers = value.matchAll(
    /^\*\*\* (?:Add|Update|Delete|Move to):\s+(.+)$/gm
  );
  for (const header of headers) {
    if (sourcePath(header[1].trim())) return true;
  }
  return false;
}

function hasSourceTarget(value, key) {
  if (typeof value === 'string') {
    if (/patch/i.test(key || '') && patchTouchesSource(value)) return true;
    return /path|file|uri|target/i.test(key || '') && sourcePath(value.trim());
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
  const command = allStrings(input, []).join('\n');
  const touchesSource = /(^|[\s"'`])(?:\.\/)?src[\\/]/im.test(command);
  const directWrite =
    /\b(?:tee|Set-Content|Out-File|Add-Content|New-Item|Remove-Item|Move-Item|Copy-Item|apply_patch|git\s+(?:apply|restore|checkout)|sed\s+-i|perl\s+-i|cp|mv|rm)\b|(?:>>?\s*["']?(?:\.\/)?src[\\/])/i.test(
      command
    );
  const scriptedWrite =
    /\b(?:python(?:3)?|node)\b[\s\S]*(?:writeFile(?:Sync)?|write_text|open\s*\([^)]*['"]w|fs\.write)/i.test(
      command
    );
  return touchesSource && (directWrite || scriptedWrite);
}

function runNpm(args) {
  const result = spawnSync('npm', args, {
    encoding: 'utf8',
    shell: true,
    timeout: 170000,
  });
  return {
    args,
    status: result.status,
    output: `${result.stdout || ''}${result.stderr || ''}`.trim(),
    error: result.error,
  };
}

async function main() {
  const event = await readInput();
  const toolName = event.tool_name || event.toolName || '';
  const input = event.tool_input || event.toolArgs || {};
  const inputText = allStrings(input, []).join('\n');
  const sourceEditTool =
    /^(?:edit|create|apply_patch|str_replace_editor|Edit|Write|multi_edit)$/i.test(
      toolName
    );

  if (
    (!sourceEditTool && !hasShellSourceWrite(toolName, input)) ||
    (!hasSourceTarget(input, '') &&
      !patchTouchesSource(inputText) &&
      !hasShellSourceWrite(toolName, input))
  ) {
    process.stdout.write('{}');
    return;
  }

  const results = [runNpm(['run', 'typecheck']), runNpm(['run', 'lint'])];
  const failures = results.filter((result) => result.status !== 0);

  if (failures.length === 0) {
    process.stdout.write(
      JSON.stringify({
        additionalContext:
          'Post-edit checks passed: npm run typecheck and npm run lint.',
      })
    );
    return;
  }

  const details = failures
    .map((result) => {
      const error = result.error ? `\n${result.error.message}` : '';
      return `npm ${result.args.join(' ')} failed (exit ${result.status}).\n${result.output.slice(-2500)}${error}`;
    })
    .join('\n\n');
  process.stdout.write(
    JSON.stringify({
      additionalContext: `Post-edit checks failed. Fix the failures before continuing:\n${details}`,
    })
  );
}

main().catch((error) => {
  process.stderr.write(`AI SDLC post-tool hook failed: ${error.message}\n`);
  process.exitCode = 1;
});
