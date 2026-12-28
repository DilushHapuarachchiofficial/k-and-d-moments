/**
 * Verifies Cloudflare Turnstile CAPTCHA token when TURNSTILE_SECRET_KEY is configured.
 */
export async function verifyTurnstileToken(token, remoteIp) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return { ok: true, skipped: true };
  }

  if (!token || typeof token !== 'string') {
    return { ok: false, error: 'Security verification failed. Please complete the check and try again.' };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
      remoteip: remoteIp || '',
    });

    const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    const data = await resp.json();

    if (!data?.success) {
      return { ok: false, error: 'Security verification expired. Please try again.' };
    }
    return { ok: true, skipped: false };
  } catch {
    return { ok: false, error: 'Security verification unavailable. Please try again shortly.' };
  }
}
