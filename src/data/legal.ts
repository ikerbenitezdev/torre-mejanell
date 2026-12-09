// Dades legals del titular del web. Omple els camps marcats amb [PENDENT]:
// apareixen a l'avís legal, la política de privacitat i la de galetes en els 3 idiomes.
export const legal = {
	/** Nom i cognoms de la persona titular, o raó social si és una empresa */
	owner: '[PENDENT: nom del titular o raó social]',
	/** NIF / DNI / CIF del titular */
	taxId: '[PENDENT: NIF]',
	/** Adreça postal completa */
	address: '[PENDENT: adreça], 25215 Estaràs (Lleida)',
	/** Número d'inscripció al Registre de Turisme de Catalunya (p. ex. PL-000xxx o HUTL-xxxxxx) */
	tourismRegistry: '[PENDENT: núm. Registre de Turisme de Catalunya]',
	/** Dades del Registre Mercantil, només si és una societat (si no, deixa-ho buit: '') */
	mercantileRegistry: '',
	email: 'rosa@castelldemejanell.com',
	phones: ['(+34) 610 421 113', '(+34) 687 562 123'],
	domain: 'castelldemejanell.com',
	tradeName: 'Torre de Mejanell',
	/** Data de l'última revisió dels textos legals */
	updated: { ca: '9 de desembre de 2026', es: '9 de diciembre de 2026', en: '9 December 2026', fr: '9 décembre 2026' },
} as const;

export type Lang = 'ca' | 'es' | 'en' | 'fr';

/** Slugs de les pàgines legals per idioma */
export const legalSlugs = {
	notice: { ca: 'avis-legal', es: 'aviso-legal', en: 'legal-notice', fr: 'mentions-legales' },
	privacy: { ca: 'politica-de-privacitat', es: 'politica-de-privacidad', en: 'privacy-policy', fr: 'politique-de-confidentialite' },
	cookies: { ca: 'politica-de-galetes', es: 'politica-de-cookies', en: 'cookie-policy', fr: 'politique-de-cookies' },
} as const;

const basePaths = { ca: '/', es: '/es/', en: '/en/', fr: '/fr/' } as const;
export const legalPath = (page: keyof typeof legalSlugs, lang: Lang) => `${basePaths[lang]}${legalSlugs[page][lang]}/`;
