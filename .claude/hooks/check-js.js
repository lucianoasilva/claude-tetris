// PostToolUse hook: syntax-check edited .js files with `node --check`.
// Exit 2 feeds the error back to Claude; anything else stays silent.
const { spawnSync } = require('child_process');

let input = '';
process.stdin.on('data', chunk => (input += chunk));
process.stdin.on('end', () => {
  let file;
  try {
    const data = JSON.parse(input);
    file = (data.tool_input && data.tool_input.file_path) || (data.tool_response && data.tool_response.filePath);
  } catch {
    process.exit(0);
  }
  if (!file || !/\.js$/i.test(file)) process.exit(0);

  const res = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (res.status !== 0) {
    process.stderr.write(`node --check failed for ${file}:\n${res.stderr}`);
    process.exit(2);
  }
});
