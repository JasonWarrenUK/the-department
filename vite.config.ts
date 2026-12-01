import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { sveltekit } from '@sveltejs/kit/vite';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const CORRECTIONS = 'docs/review/corrections.json';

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
		}
	};
}

export default defineConfig({
	plugins: [sveltekit(), reviewDesk()],
	test: {
		include: ['src/**/*.test.ts']
	}
});
