import type { APIRoute } from 'astro';

// S'executa al servidor (no es genera com a pàgina estàtica)
export const prerender = false;

/*
 * Variables d'entorn (al fitxer .env del servidor, mai al codi):
 *   RESEND_API_KEY  clau de l'API de Resend (obligatòria)
 *   CONTACT_TO      on arriben els missatges (per defecte rosa@castelldemejanell.com)
 *   CONTACT_FROM    remitent; ha de ser d'un domini verificat a Resend
 *                   (per defecte "Torre de Mejanell <web@castelldemejanell.com>")
 */
const env = (key: string) => process.env[key] ?? (import.meta.env[key] as string | undefined);

const LIMITS = { name: 120, email: 200, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeHtml = (value: string) =>
	value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const POST: APIRoute = async ({ request, redirect }) => {
	const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
	const back = (status: 'sent' | 'error') => {
		// Sense JavaScript: tornem a la pàgina de contacte amb ?sent o ?error
		const referer = request.headers.get('referer');
		const url = new URL(referer ?? '/contacte/', request.url);
		url.searchParams.set('form', status);
		url.hash = 'contact-form';
		return redirect(url.pathname + url.search + url.hash, 303);
	};
	const reply = (ok: boolean, status = ok ? 200 : 400, error?: string) =>
		wantsJson
			? new Response(JSON.stringify({ ok, error }), { status, headers: { 'Content-Type': 'application/json' } })
			: back(ok ? 'sent' : 'error');

	let data: FormData;
	try {
		data = await request.formData();
	} catch {
		return reply(false, 400, 'invalid_body');
	}

	const field = (key: string) => String(data.get(key) ?? '').trim();
	const name = field('name').slice(0, LIMITS.name);
	const email = field('email').slice(0, LIMITS.email);
	const message = field('message').slice(0, LIMITS.message);
	const lang = field('lang') || 'ca';

	// Camp parany: els humans no el veuen; si ve ple, és un bot. Responem "ok" sense enviar res.
	if (field('website')) return reply(true);

	if (!name || !message || !EMAIL_RE.test(email)) return reply(false, 400, 'invalid_fields');

	const apiKey = env('RESEND_API_KEY');
	if (!apiKey) {
		console.error('[send-email] Falta la variable RESEND_API_KEY');
		return reply(false, 500, 'not_configured');
	}

	const to = env('CONTACT_TO') ?? 'rosa@castelldemejanell.com';
	const from = env('CONTACT_FROM') ?? 'Torre de Mejanell <web@castelldemejanell.com>';

	const html = `
		<h2 style="font-family:Georgia,serif;color:#1f1a17">Nou missatge des del web</h2>
		<p><strong>Nom:</strong> ${escapeHtml(name)}</p>
		<p><strong>Correu:</strong> ${escapeHtml(email)}</p>
		<p><strong>Idioma del web:</strong> ${escapeHtml(lang.toUpperCase())}</p>
		<p><strong>Missatge:</strong></p>
		<p style="white-space:pre-wrap">${escapeHtml(message)}</p>`;

	try {
		const res = await fetch('https://api.resend.com/emails', {
			method: 'POST',
			headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				from,
				to: [to],
				reply_to: email,
				subject: `Consulta web de ${name}`,
				html,
				text: `Nom: ${name}\nCorreu: ${email}\nIdioma: ${lang}\n\n${message}`,
			}),
		});
		if (!res.ok) {
			console.error('[send-email] Resend ha respost', res.status, await res.text());
			return reply(false, 502, 'send_failed');
		}
	} catch (err) {
		console.error('[send-email] Error de xarxa amb Resend', err);
		return reply(false, 502, 'send_failed');
	}

	return reply(true);
};
