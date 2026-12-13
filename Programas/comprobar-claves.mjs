import fs from 'node:fs'; // Antes de iniciar el servidor de desarrollo, comprueba que exista .dev.vars sin abrirlo ni leer su contenido.
import path from 'node:path';


const RutaClaves = path.join(process.cwd(), '.dev.vars'); // npm run dev se ejecuta en la carpeta del Worker, donde Cloudflare CLI busca las claves de desarrollo.
const Encontrado = fs.lstatSync(RutaClaves, { throwIfNoEntry: false }); // Sin seguir el enlace, para distinguir un archivo que falta de un enlace roto.

if (Encontrado === undefined) {
	Detener(`Falta el archivo de claves de desarrollo: ${RutaClaves}`);
} else if (Encontrado.isSymbolicLink() && !fs.existsSync(RutaClaves)) { // existsSync sigue el enlace para comprobar que exista el destino.
	Detener(`El archivo de claves de desarrollo, ${RutaClaves}, es un enlace que apunta a ${fs.readlinkSync(RutaClaves)}, y ese archivo no existe.`);
}


function Detener(problema) { // Explica cómo recuperar el archivo antes de iniciar servicios que dependen de sus claves.

	console.error([
		'',
		problema,
		'',
		'Si todavía no usas servicios que requieran claves, basta con un archivo .dev.vars vacío.',
		'Si ya tienes las claves fuera del repositorio, enlaza el archivo en vez de copiarlo.',
		'En Windows, con el modo de programador activo, puedes crear el enlace sin permisos de administrador.',
		`Si hay un enlace roto, elimina solo el enlace con cmd /c del "${RutaClaves}".`,
		`Crea el enlace con cmd /c mklink "${RutaClaves}" "<la ruta de tu archivo de claves>".`,
		'En cloudflare.config.ts declara solo los nombres con bindings.secret(). Guarda los valores de desarrollo en .dev.vars, uno por línea.',
		'',
	].join('\n'));
	process.exit(1);

}
