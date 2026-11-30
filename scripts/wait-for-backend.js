const url = 'http://127.0.0.1:3020/api';
(async () => {
  const deadline = Date.now() + 45000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1500) });
      const body = await response.json();
      if (response.ok && body.success === true && body.message === 'REST APIs are working.') {
        console.log('Backend is ready.');
        return;
      }
    } catch { /* retry until deadline */ }
    await new Promise(resolve => setTimeout(resolve, 300));
  }
  console.error('Backend did not become ready at ' + url + '. Check Backend output and .env.');
  process.exitCode = 1;
})();
