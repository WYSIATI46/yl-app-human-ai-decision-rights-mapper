// Same-origin shared Yellowlights.ai service; no provider credential or model in the browser.
export async function callAI<T>(action: string, data: unknown): Promise<T> {
  const body = JSON.stringify({action,data});
  if (new TextEncoder().encode(body).length > 12000) throw new Error('Your input is too long. Shorten it and try again.');
  let response: Response;
  try {
    response = await fetch('/api/ai', {method:'POST',headers:{'content-type':'application/json'},body,credentials:'same-origin',signal:AbortSignal.timeout(26000)});
  } catch { throw new Error('AI is temporarily unavailable. Your entries have not been changed.'); }
  let result: any;
  try { result = await response.json(); } catch { throw new Error('AI is temporarily unavailable.'); }
  if (!response.ok) {
    const code = result?.error?.code;
    throw new Error(code==='rate_limited'?'AI usage limit reached. Continue without AI or try later.':code==='invalid_request'||code==='request_too_large'?'Your input is incomplete or too long. Review it and try again.':'AI is temporarily unavailable. Continue without AI or try later.');
  }
  if (!result || typeof result !== 'object' || Array.isArray(result)) throw new Error('AI returned an incomplete response.');
  return result as T;
}
