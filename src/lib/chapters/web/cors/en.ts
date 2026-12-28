import type { ExperimentText } from '../../types';

export const en: ExperimentText = {
	labLabel: 'Your experiment',
	hintLabel: 'Hint',
	scope:
		'A local model of requests without cookies. Real browsers check more, such as custom headers, credentials, and how long a preflight answer may be reused.',
	title: 'CORS',
	intro: [
		'The nimbus.com page asks api.nimbus.com for the product list. The API works fine when you open it directly, yet the page shows an error about <b>CORS</b>. Almost every web developer meets this one.',
		'A browser separates pages by <b>origin</b>, which is the scheme, the host, and the port together. So https://nimbus.com and https://api.nimbus.com are two different origins, even though they belong to the same company.',
		'By default, JavaScript from one origin cannot read an answer from another. Without this rule, any page you visit could quietly read data from other sites through your browser.',
		'<b>CORS</b> (cross origin resource sharing) is how a server makes an exception. It adds the header <b>Access-Control-Allow-Origin</b> to its answer, naming the origin that may read it. The fix belongs on the API, not in the page.',
		'Some requests, such as DELETE, get checked before they are sent. The browser asks first with an OPTIONS request, called a <b>preflight</b>. Only if the server allows the origin and the method does the real request go out.',
		'[fyi] CORS is not a lock on your API. Tools outside the browser ignore it, so the server still needs [[login and permission checks|web/auth]]. It also does not replace protection against [[CSRF|security/csrf]].',
		'[ingat] The server gives permission, the browser enforces it. If the header is missing, the answer arrives but the page may not read it.',
		'Request the product list with no header set and see what happens. Then fix the API, try a DELETE, and check that an outside page still cannot read anything.'
	],
	reactions: {
		blocked:
			'Look closely, the server answered 200. The browser received the answer and refused to hand it to the page, because no header allowed this origin.',
		read: 'The header names this origin, so the browser hands the list to the page. You changed the API, not the page.',
		preflightBlocked:
			'The preflight failed, so the DELETE never left the browser and nothing was deleted. The server must allow both the origin and the method.',
		deleted:
			'The preflight passed first, then the real DELETE went out. That is why the developer tools show two requests.',
		outsideBlocked:
			'The outside page gets nothing, because the header only names https://nimbus.com. That is the exception working as intended.',
		outsideRead:
			'With * any page on the internet may read this answer. That is fine for truly public data, but too open for this API. Name one origin instead.'
	},
	goal: 'Let nimbus.com use its API, and nobody else',
	tasks: [
		'See the browser block a GET',
		'Let nimbus.com read it',
		'Get a DELETE through',
		'Keep the outside page out'
	],
	hint: 'Send a GET with no header. Then choose https://nimbus.com as the allowed origin and send again. For DELETE, also tick the method. Last, switch the page to the outside one.',
	labels: {
		page: 'Page making the request',
		method: 'Request',
		get: 'GET the product list',
		delete: 'DELETE one product',
		send: 'Send request',
		api: 'Settings on api.nimbus.com',
		allow: 'Access-Control-Allow-Origin',
		none: 'Not set',
		any: '* (every origin)',
		allowDelete: 'Allow the DELETE method',
		traffic: 'What travelled',
		verdict: 'What the page got',
		waiting: 'No request yet',
		readable: 'The page can read the answer',
		unreadable: 'Blocked, the browser kept the answer from the page',
		unsent: 'Blocked, the real request was never sent',
		notSent: 'not sent'
	}
};
