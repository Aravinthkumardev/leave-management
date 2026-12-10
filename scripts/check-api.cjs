// Read-only diagnostics; no leave records are changed.
const endpoints = ['employees', 'departments', 'leaveTypes', 'leaves'];
async function check(base, endpoint) {
  const url = base + '/api/' + endpoint;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Expected a JSON array');
    console.log('OK', url, '(' + data.length + ' records)');
    return true;
  } catch (error) {
    console.error('FAIL', url, error.message);
    return false;
  }
}
(async () => {
  let failed = false;
  for (const base of ['http://127.0.0.1:3000','http://127.0.0.1:4200']) {
    for (const endpoint of endpoints) if (!await check(base, endpoint)) failed = true;
  }
  if (failed) process.exitCode = 1;
})();
