import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { answer } from './src/lib/dev/saves-desk.ts';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const CORRECTIONS = 'docs/review/corrections.json';
const CANON = 'docs/review/canon.json';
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
			// The canon: what has been said of each name, and changes of name, which are made in the sources themselves.
			let renaming = false;
			server.middlewares.use('/__canon', (request, response) => {
				response.setHeader('Content-Type', 'application/json');
				const entries = (): unknown[] => (existsSync(CANON) ? JSON.parse(readFileSync(CANON, 'utf8')) : []);
				if (request.method !== 'POST') {
					response.end(JSON.stringify(entries()));
					return;
				}
				// Another site cannot send this type without asking first, and is never answered.
				if (!request.headers['content-type']?.startsWith('application/json')) {
					response.statusCode = 415;
					response.end('{}');
					return;
				}
				let body = '';
				request.on('data', (chunk) => (body += chunk));
				request.on('end', async () => {
					let mine = false;
					try {
						const { entries: next, rename, renamed } = JSON.parse(body);
						if (!rename) {
							if (!Array.isArray(next)) throw new Error('no entries');
							mkdirSync('docs/review', { recursive: true });
							writeFileSync(CANON, JSON.stringify(next, null, '\t'));
							response.end('{"saved":true}');
							return;
						}
						if (renaming) throw new Error('busy');
						renaming = mine = true;
						const desk = await server.ssrLoadModule('/src/lib/review/canon-desk.ts');
						const done = await desk.applyRename(server.config.root, rename);
						if (done) {
							mkdirSync('docs/review', { recursive: true });
							writeFileSync(CANON, JSON.stringify(renamed, null, '\t'));
						}
						response.end(JSON.stringify({ renamed: done }));
					} catch {
						response.statusCode = 400;
						response.end('{"saved":false}');
					} finally {
						if (mine) renaming = false;
					}
				});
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

/** Where the dev tools keep saves: `saves/` in the repository (not committed), or wherever `SAVES_DIR` says. */
const SAVES = resolve(process.env.SAVES_DIR || 'saves');

/** While the dev server runs, the /dev page keeps saves as files on disk through it, in any browser. */
function savesDesk(): Plugin {
	return {
		name: 'saves-desk',
		apply: 'serve',
		configureServer(server) {
			server.middlewares.use('/__saves', (request, response) => {
				let body = '';
				request.on('data', (chunk) => (body += chunk));
				request.on('end', () => {
					try {
						const reply = answer(SAVES, { method: request.method ?? 'GET', query: request.url?.split('?')[1] ?? '', contentType: request.headers['content-type'], body });
						response.statusCode = reply.status;
						response.setHeader('Content-Type', reply.type);
						response.end(reply.body);
					} catch (error) {
						response.statusCode = 500;
						response.setHeader('Content-Type', 'application/json');
						response.end(JSON.stringify({ error: (error as Error).message }));
					}
				});
			});
		}
	};
}

export default defineConfig({
	server: {
		// A save written to disk is not part of the game, and must not reload it.
		watch: { ignored: [`${SAVES}/**`] }
	},
	plugins: [
		sveltekit({
			preprocess: vitePreprocess(),
			paths: {
				base: (process.env.BASE_PATH || '') as '' | `/${string}`
			},
			adapter: adapter({
				pages: 'build',
				assets: 'build',
				fallback: '404.html',
				precompress: false,
				strict: true
			})
		}),
		reviewDesk(),
		savesDesk()
	],
	test: {
		include: ['src/**/*.test.ts']
	}
});
