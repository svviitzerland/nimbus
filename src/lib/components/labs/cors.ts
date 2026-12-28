export type CorsRequest = {
	from: 'site' | 'outside';
	method: 'GET' | 'DELETE';
	/** Value of Access-Control-Allow-Origin on the API, if any. */
	allow: 'none' | 'site' | 'any';
	/** Whether the API lists DELETE in Access-Control-Allow-Methods. */
	allowDelete: boolean;
};

export const ORIGINS = {
	site: 'https://nimbus.com',
	outside: 'https://outside.example'
} as const;

/**
 * What a browser does with a request without credentials to an API on another origin. A GET like
 * this is sent straight away and only the reading is guarded. DELETE needs a preflight first.
 */
export function corsRequest({ from, method, allow, allowDelete }: CorsRequest) {
	const originOk = allow === 'any' || (allow === 'site' && from === 'site');
	const preflight = method === 'DELETE';
	const sent = !preflight || (originOk && allowDelete);
	return { preflight, sent, readable: sent && originOk };
}
