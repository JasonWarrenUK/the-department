import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { sveltekit } from '@sveltejs/kit/vite';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const CORRECTIONS = 'docs/review/corrections.json';
const AUTHORS = '/docs/SPOILERS-authors.ts';

/**
 * While the dev server runs, the writing review page saves corrections to a
 * file in the repository, so that they can be read and applied to the sources.
 * It does not exist in the built game.
 */
function reviewDesk(): Plugin {
	return {
		name: 'review-desk',
		apply: 'serve',
		configureServer(server) {
			server.middlewares.use('/__review', (request, response) => {
				response.setHeader('Content-Type', 'application/json');
				if (request.method === 'POST') {
					let body = '';
					request.on('data', (chunk) => (body += chunk));
					request.on('end', () => {
						try {
							JSON.parse(body);
							mkdirSync('docs/review', { recursive: true });
							writeFileSync(CORRECTIONS, body);
							response.end('{"saved":true}');
						} catch {
							response.statusCode = 400;
							response.end('{"saved":false}');
						}
					});
					return;
				}
				response.end(existsSync(CORRECTIONS) ? readFileSync(CORRECTIONS, 'utf8') : '{}');
			});
			// The private register of authors, for the review to show who wrote what with. Only what the review reads is sent: what only the designer knows (`private`) and the notes on voice (`wit`, `markers`) are not. It is not part of the built game.
			server.middlewares.use('/__authors', (_request, response) => {
				response.setHeader('Content-Type', 'application/json');
				server
					.ssrLoadModule(AUTHORS)
					.then((module) => response.end(JSON.stringify(module.REGISTER, (key, value) => (['private', 'wit', 'markers'].includes(key) ? undefined : value))))
					.catch(() => response.end('{}'));
			});
		}
	};
}

export default defineConfig({
	plugins: [sveltekit(), reviewDesk()],
	test: {
		include: ['src/**/*.test.ts']
	}
});
