// Some publishers serve the document on GET but reject HEAD, even with 404 or 500.
const retryWithGet = new Set([403, 404, 405, 500]);

export async function fetchOk(url, request = fetch) {
  const options = {
    redirect: 'follow',
    signal: AbortSignal.timeout(12000),
    headers: { 'user-agent': 'awesome-agent-experience-link-check/1.0' },
  };
  let response = await request(url, { ...options, method: 'HEAD' });
  if (retryWithGet.has(response.status)) {
    response = await request(url, { ...options, method: 'GET' });
    await response.body?.cancel();
  }
  return { ok: response.ok, status: response.status };
}
