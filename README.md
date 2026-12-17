<p align="center"><img src="assets/preview/incrustacion.png" alt="Latino Setup — Metadatos en español latino para Nuvio y Stremio" width="100%" /></p>

# Latino Setup

Configura AIOMetadata y personaliza tu experiencia en **Nuvio** y **Stremio** con metadatos en español latino (`es-MX`), catálogos, pósters y addons.

[**Abrir el asistente web**](https://guia.lat-add.com/) · [Guía de uso](https://guia.lat-add.com/documentation/) · [Comunidad](https://discord.gg/EubYtJVJEc)

## Qué puedes hacer

Elige tu aplicación desde el asistente o desde Cuenta. Ambas comparten la configuración de AIOMetadata, las conexiones, los pósters y la gestión de addons, con opciones propias de cada plataforma.

| Función | Nuvio | Stremio |
| --- | --- | --- |
| AIOMetadata en español latino y pósters | Sí | Sí |
| Conexiones opcionales y listas personales | Sí | Sí |
| Organizar addons y consultar actividad desde Cuenta | Sí | Sí |
| Colecciones nativas panorámicas y Mini Nuvio | Sí | — |
| Organizar filas de catálogos | Mediante colecciones | Hasta 100 listas en el asistente |
| Avatares, perfiles y badges de streams | Sí | — |
| Exportar archivos de configuración en modo manual | Sí | — |

En Nuvio puedes crear o elegir el perfil que quieres configurar, organizar las colecciones panorámicas y utilizar Ghost Mode para mantener limpia la pantalla de inicio. También puedes migrar biblioteca, vistos, progreso y addons desde Stremio hacia Nuvio conservando los datos existentes de destino.

En Stremio puedes ordenar las filas de AIOMetadata y de los demás addons con catálogos. El gestor de addons mantiene ese orden entre pasos. El asistente conserva los addons protegidos y comprueba el resultado de la instalación. El límite de 100 listas es una política del asistente; la aceptación del manifiesto depende también de Stremio.

Desde Cuenta puedes consultar actividad, gestionar la configuración de AIOMetadata y ordenar addons con guardado explícito. Nuvio también permite cambiar avatares, gestionar perfiles y editar sus preferencias de aplicación.

La portada incluye una demostración animada de los pasos, Cuenta y métricas de setups y avatares. Estas escenas son ilustrativas y no realizan operaciones de cuenta. El fondo de películas y series se actualiza semanalmente mediante una caché compartida. Los colaboradores autorizados pueden gestionar el catálogo de avatares desde su panel.

## Antes de comenzar

1. Elige Nuvio o Stremio y conecta tu cuenta. En Nuvio puedes elegir el modo manual y exportar los archivos JSON sin iniciar sesión.
2. Organiza tus colecciones o filas según la aplicación y, si quieres, conecta tus listas personales.
3. Introduce las claves API de **TMDB y MDBList** para AIOMetadata. El asistente incluye enlaces y videos tutoriales para obtenerlas.
4. Personaliza los pósters con AIOMetadata, BetterPoster o Poster+ y revisa tus addons.
5. Define la contraseña maestra de AIOMetadata y aplica la configuración. En Nuvio también puedes descargar `NuvioCollections_Latino.json` y `AIOMetadata_Latino.json` para importarlos manualmente.

Las conexiones de Trakt, Simkl, AniList y MyAnimeList se gestionan mediante AIOMetadata. Puedes omitirlas. Si las conectas, autoriza el servicio en su pestaña, pega el identificador de conexión y selecciona tus listas. En Nuvio aparecen en «Conexiones» dentro de sus colecciones. En Stremio se integran como catálogos. La instancia Midnight se mantiene seleccionada mientras existan conexiones activas. Algunas listas personalizadas de Simkl requieren PRO o VIP.

Simkl, AniList y MyAnimeList permiten activar o desactivar el registro de vistos. AIOMetadata puede registrarlo al solicitar subtítulos, sin verificar que hayas terminado el contenido. Trakt incluye instrucciones para conectarlo de forma nativa en la aplicación elegida. Los identificadores de conexión se mantienen en memoria durante la sesión; no compartas los archivos de configuración que los contienen.

## Cómo se utilizan los servicios

La autenticación envía tus credenciales directamente mediante HTTPS a Nuvio (`api.nuvio.tv`) o Stremio (`api.strem.io`), según tu elección. La sesión permite gestionar la cuenta seleccionada. El Worker verifica la sesión de Nuvio al registrar usos de avatares o enviar sugerencias. Las claves de metadatos se usan con sus respectivos proveedores. El modo manual de Nuvio utiliza los servicios de metadatos, sin iniciar sesión en Nuvio.

El frontend es una web estática multipágina compilada con Vite y JavaScript modular. Un Cloudflare Worker independiente gestiona integraciones privadas, estadísticas, el fondo semanal y la publicación de avatares. Las credenciales de Redis, GitHub, TMDB del fondo y Discord permanecen en el Worker, fuera del código del navegador.

Producción tiene estadísticas separadas de local y testing. Cada ejecución exitosa recibe un identificador para evitar contar dos veces el mismo setup. Consulta los contratos de [métricas](worker/METRICS.md), [Worker](worker/README.md) y [fondo semanal](worker/POSTER-FEED.md).

## Ejecutar el proyecto

Requiere Node.js 24 o posterior; CI utiliza Node.js 24.

```sh
npm ci
npm run dev
```

Abre la dirección que indique Vite, normalmente `http://127.0.0.1:5173`.
Para compilar y revisar el resultado:

```sh
npm run build
npm run preview
```

Publica únicamente `dist/`, nunca la raíz del repositorio. GitHub Pages despliega
el frontend desde `main`; el entorno de testing y el Worker se publican por separado.
La versión pública procede de `version.json`. Los cambios están en [CHANGELOG.md](CHANGELOG.md).
Las mejoras previstas están en el [roadmap de la Wiki](https://github.com/Svein05/LatinoSetup/wiki/Roadmap).

## Buscadores y estadísticas de visitas

El build de producción genera `robots.txt` y `sitemap.xml`, títulos y descripciones
por página, URLs canónicas, metadatos para compartir y datos estructurados del sitio.
Inicio y Documentación pueden indexarse; Cuenta, Colaboradores y el asistente usan
`noindex`. La página 404 ofrece enlaces para continuar navegando.

El workflow de GitHub Pages establece explícitamente `SITE_ENV=production`.
Los builds normales, local y testing usan `noindex` y no generan un sitemap indexable.
Para revisar un build de producción en PowerShell:

```powershell
$env:SITE_ENV = 'production'
npm run build
Remove-Item Env:SITE_ENV
npm run preview
```

Cloudflare Web Analytics se carga únicamente en Inicio y Documentación del dominio
de producción, evita duplicar un beacon existente y omite URLs con parámetros o
fragmentos. No añadimos datos de formularios, sesiones, claves ni perfiles a la
analítica. Los contadores de setups y avatares son independientes de las visitas.

Tras publicar, verifica `https://guia.lat-add.com/` como propiedad de prefijo de URL
en Google Search Console mediante la etiqueta HTML incluida. Envía
`https://guia.lat-add.com/sitemap.xml` y revisa Inicio y Documentación con Inspección
de URLs. Estas medidas facilitan el rastreo, pero no garantizan indexación ni posición.
Comprueba también que el dominio entregue el sitemap y que Cloudflare conserve su
referencia en `robots.txt`; las reglas del dominio pueden modificar la respuesta.

## Comprobaciones

```sh
npm run check
npx playwright install chromium
npm run test:e2e
npm run test:e2e:dev
```

`check` ejecuta lint, reglas de arquitectura, pruebas lógicas y build. Los recorridos
de navegador usan respuestas simuladas: no acreditan credenciales reales, disponibilidad
de proveedores ni el comportamiento de un teléfono físico. Las pruebas del Worker
no publican avatares ni envían mensajes reales.

## Organización del código

| Carpeta | Responsabilidad |
| --- | --- |
| `src/app/` | Entradas y composición de dependencias y estilos |
| `src/pages/` | Controladores, vistas y parciales HTML de cada página |
| `src/workflows/` | Operaciones que coordinan funcionalidades e integraciones |
| `src/features/` | Modelos, datos, servicios de aplicación e interfaces del producto |
| `src/integrations/` | Adaptadores HTTP y contratos con servicios externos |
| `src/shared/` | Infraestructura y componentes compartidos |
| `assets/` | Recursos canónicos, incluido el catálogo de avatares |
| `public/` | Plantillas y archivos públicos que se copian al build |
| `worker/` | Backend, configuración y contratos sin secretos |
| `scripts/`, `config/`, `tests/` | Herramientas, configuración y comprobaciones |

Los parciales `@include` se ensamblan al compilar. Se conservan las rutas `/`,
`/configuration/`, `/account/`, `/documentation/` y `/modder/`.
Los modelos no acceden al DOM, la red ni el almacenamiento; reciben sus dependencias
mediante composición. Las reglas de arquitectura comprueban dependencias, ciclos,
complejidad y límites de tamaño.

Los colaboradores pueden actualizar los avatares de `main` independientemente de
una versión de la web. Al integrar esos cambios, conserva rutas y archivos originales.
Ejecuta `node scripts/generate-avatar-manifest.js` para actualizar el catálogo incluido;
su fecha procede de `version.json`. La actualización del catálogo remoto es independiente.

### Imágenes y recursos

El servidor de desarrollo y el build generan variantes WebP adaptables con Sharp.
Los originales de `assets/` se conservan; los derivados con hash se guardan en una
caché local ignorada y se publican únicamente dentro de `dist/assets/optimized/`.
La primera ejecución puede tardar más mientras se preparan; las siguientes reutilizan
la caché. Las miniaturas de presentación no sustituyen las URLs guardadas en Nuvio.

El catálogo remoto y las estrellas se consultan mediante la caché pública del Worker,
con respaldo del catálogo incluido y del último conteo confirmado. Consulta los
[contratos y el orden de publicación](worker/PERFORMANCE.md) antes de desplegar.

## Créditos

- [Nuvio](https://nuvio.tv/) y su comunidad.
- [Stremio](https://www.stremio.com/) y su comunidad.
- **DonPuercoTroll**, por la [colección en español](https://nuvio.tv/community-collections/colecci-n-en-espa-ol-completa-creada-por-donpuercotroll).
- [kingsizew](https://github.com/kingsizew/badges), por los paquetes de badges.
- [cedya77](https://github.com/cedya77/aiometadata), por AIOMetadata.
- **Holy** y los colaboradores de la colección de avatares.
- [TMDB](https://www.themoviedb.org/): este producto utiliza la API de TMDB, pero no está respaldado ni certificado por TMDB.
- [Comunidad latina y soporte](https://discord.gg/EubYtJVJEc).

## Historial de estrellas

<a href="https://www.star-history.com/?repos=svein05%2Flatinosetup&type=date&releases=&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=svein05/latinosetup&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=svein05/latinosetup&type=date&legend=bottom-right" />
   <img alt="Historial de estrellas" src="https://api.star-history.com/chart?repos=svein05/latinosetup&type=date&legend=bottom-right" />
 </picture>
</a>

## Licencia

[MIT](LICENSE), Svein05. Proyecto independiente, sin afiliación oficial con Nuvio TV ni Stremio. Los proyectos y recursos de terceros conservan sus respectivos derechos.
