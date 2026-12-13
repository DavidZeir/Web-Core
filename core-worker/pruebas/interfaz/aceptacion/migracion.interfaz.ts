import * as fs from 'node:fs';
import * as path from 'node:path';
import { expect, test as prueba, type Page } from '@playwright/test';
import { ConSitio, DominioNuevo, EjecutarNpm } from './sitio.mts';


const test = prueba.extend<{ sitio: string }>({
	sitio: async ({}, usar) => { await ConSitio(usar); },
});


test('la compilación del sitio generado muestra los cambios con la seguridad de producción', { tag: '@pesada' }, async ({ page, sitio }) => {

	EditarPágina(sitio);
	EjecutarNpm(sitio, 'build');
	const { preview } = await import('vite');
	const servidor = await preview({ root: sitio, preview: { port: 0, host: '127.0.0.1' } }); // Sirve la compilación localmente en un puerto libre.
	try {

		const dirección = servidor.resolvedUrls!.local[0];
		const respuesta = await page.goto(dirección);
		expect(respuesta?.status()).toBe(200);
		const política = respuesta?.headers()['content-security-policy'] ?? '';
		expect(política).toContain("script-src 'self'");
		expect(política).not.toMatch(/script-src[^;]*'unsafe-inline'|:3000/);
		await ComprobarCambios(page);
		await expect(page.locator('header a[href$="/entrar"]')).toHaveCount(0); // La copia recién creada todavía no ofrece ingreso.
		for (const ruta of ['/entrar', '/entrar-con-correo', '/entrar-con-google'])
			expect((await page.request.get(new URL(ruta, dirección).href, { maxRedirects: 0, headers: { 'Accept-Language': 'es' } })).status(), ruta).toBe(404);
		const plantilla = await page.request.get(new URL('/html/marco.html', dirección).href);
		expect(await plantilla.text()).not.toContain('[[nombre-sitio]]'); // La publicación no debe entregar la plantilla sin completar como archivo público.
		const robots = await page.request.get(new URL('/robots.txt', dirección).href);
		const directivas = await robots.text();
		expect(directivas.split(/\r?\n/)).toContain('Sitemap: https://' + DominioNuevo + '/sitemap.xml');
		expect(directivas).toMatch(/^Content-signal:.*\bsearch=yes\b/im);
		expect(directivas).toMatch(/^Content-signal:.*\bai-train=no\b/im);
		const mapa = await page.request.get(new URL('/sitemap.xml', dirección).href);
		const páginas = [...(await mapa.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
		expect(páginas.sort()).toEqual(['https://' + DominioNuevo + '/', 'https://' + DominioNuevo + '/en']); // La plantilla solo publica las dos versiones de la portada.

	} finally {
		await servidor.close();
	}

});


function EditarPágina(sitio: string): void {
	const marco = path.join(sitio, 'static/html/marco.html');
	const html = fs.readFileSync(marco, 'utf8')
		.replace('</footer>', '<p id="aviso-prueba">Faro encendido</p></footer>')
		.replace('</head>', '<script type="module" src="/src-ui/aviso.ts"></script><link rel="stylesheet" href="/static/css/aviso.css"></head>');
	fs.writeFileSync(marco, html); // El sitio agrega dos recursos directamente en el marco, sin modificar la configuración de Vite.
	fs.writeFileSync(path.join(sitio, 'src-ui/aviso.ts'), "document.querySelector('#aviso-prueba')!.setAttribute('title', 'Aviso activo');");
	fs.writeFileSync(path.join(sitio, 'static/css/aviso.css'), '#aviso-prueba { word-spacing: 2px }');
	fs.writeFileSync(path.join(sitio, 'src-ui/capa.css'), '@layer semantica_local { #aviso-prueba { font-style: italic } }');
	fs.appendFileSync(path.join(sitio, 'src-ui/global.ts'), "\nimport './capa.css';\n"); // Los estilos que importa el módulo también deben respetar el orden de las capas de la hoja global.
	fs.appendFileSync(path.join(sitio, 'static/css/global.css'), '\n#aviso-prueba { letter-spacing: 3px }\n');
	fs.appendFileSync(path.join(sitio, 'src-ui/global.ts'), "\ndocument.title = 'Cambio ejecutado';\n");
}


async function ComprobarCambios(página: Page): Promise<void> {
	const aviso = página.getByText('Faro encendido', { exact: true });
	await expect(aviso).toBeVisible();
	await expect(aviso).toHaveCSS('letter-spacing', '3px');
	await expect(aviso).toHaveAttribute('title', 'Aviso activo');
	await expect(aviso).toHaveCSS('word-spacing', '2px');
	await expect(aviso).toHaveCSS('font-style', 'italic');
	const encabezado = página.locator('body > header');
	const fondo = await encabezado.evaluate(elemento => getComputedStyle(elemento).backgroundColor);
	await expect(encabezado.locator('a').first()).not.toHaveCSS('color', fondo); // El orden de las capas al compilar debe mantener el texto visible sobre el fondo del encabezado.
	await expect(página).toHaveTitle('Cambio ejecutado');
	expect(await página.evaluate(() => 'htmx' in window)).toBe(true);
}
