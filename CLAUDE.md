# tuweeb · demo — cómo trabajamos

## Qué es
tuweeb hace webs 3D para salones de fiestas infantiles: su logo en 3D, sus colores, combos, reservas online, invitaciones y un panel para organizarse. Ronaldo pone la idea y el rumbo; Claude hace todo lo técnico.

## A dónde vamos
Generar interés y conversación con salones de toda Latinoamérica, mostrándoles su web ya hecha con su marca. La venta es personal: primero el interés, después la charla o la reunión, después el cierre.

## Cómo se ordena
- **Máster** (un chat aparte): ideas, pruebas y decisiones. Nada llega acá sin pasar por ahí.
- **pruebas** (repo `turnoxok/pruebas`, https://turnoxok.github.io/pruebas/): copia aislada de este repo, con su propia "PRUEBA - Fábrica tuweeb" de Google. Ahí se prueba todo antes.
- **demo** (este repo): la fábrica de demos, el panel, las reservas y el admin. Solo entra lo probado en pruebas y aprobado por Ronaldo.
- **Clientes** (un repo y un chat cada uno: planetaninos, quokka4): solo se trabaja para ese cliente y solo lo que ese cliente pidió.

## Cómo se trabaja un salón (todo desde el admin)
1. **Demo:** Ronaldo la crea con el logo del salón, elige los colores y se asegura de que quede presentable. Si no se mueve, se borra sola a los 7 días.
2. **Envío:** se manda por WhatsApp (siempre el link con `?d=`) y se busca empezar una conversación.
3. **Hablando:** si responde, pasa a este estado y ya no se borra sola.
4. **Cliente:** si Ronaldo decide avanzar, con pago o sin pago (porque nota interés, se le ocurre algo distinto, es un amigo o un cliente desconfiado), lo pasa a cliente. Le carga un presupuesto a medida y el salón lo ve en su panel, en "Mi web". Desde ahí se trabaja en su repo y su chat.
5. **Si no avanza:** se elimina su web.

El admin está conectado al editor 3D y al panel del cliente. Ese circuito es el corazón del sistema.

## Onda de trabajo
- Hablar simple, corto y con voseo. Nada técnico.
- Pensar como especialista y hacerlo bien de entrada, sin probar de a poco.
- Antes de hacer algo, decir en una línea qué se entendió y qué no se va a tocar.
- Si algo no está claro, hacer una sola pregunta. Nunca suponer.
- Si se habla de "lo de otro chat" u "otro repo", preguntar cuál.
- Decir que no cuando algo es riesgoso.

## Cómo se le habla al salón
El salón nunca ve la palabra "demo": es "tu web" o "tu weeb", porque puede quedar así como definitiva ($149.000, dominio .com gratis el primer año). La imagen al compartir dice «Mirá tu weeb». "Demo" queda solo para el admin y para nosotros.

## Palabras con significado fijo
- **Apagar:** no se ve, pero queda guardado.
- **Sacar / borrar:** se elimina.
- **Probar:** en el repo pruebas, sin publicar acá.
- **Publicar:** queda en vivo para todos.

## Lo que anda no se toca
La fábrica de demos, la web 3D, el panel, las reservas, la invitación y el admin se cambian solo si Ronaldo lo pidió y ya se probó en pruebas.
Nada en modo prueba sobre el admin, las demos (`demo.tuweeb.com`, la fábrica) ni las webs de clientes. Si algo de prueba llegó a publicarse, se saca enseguida y se le avisa.

## Herramientas
Ronaldo diseña en CorelDRAW y Blender. Nada de Adobe.
Diseñador IA (admin → «Diseñador IA», `herramientas/disenador/`): charla con imágenes con OpenAI para diseñar el 3D; charla primero y aplica cambios solo cuando Ronaldo dice que sí. La clave de OpenAI vive solo en la fábrica.

## Nivel
Producto de estudio profesional: fino, liviano y rápido en el celular. Lo pesado se prepara de antemano, el contador muestra progreso real (nunca clavado) y nada queda a medio terminar en vivo.
Ante un problema de lentitud o peso: pensar qué haría un especialista en 3D y webs, y hacerlo. Medir en celular y PC, visita nueva y repetida, para confirmar.

## Lo descartado
- El autoservicio (que el salón arme y active su web solo).
- Los fondos de la web con IA y los «Bocetos» viejos (los reemplazó el Diseñador IA). Ojo: los fondos IA de las invitaciones (13/12) son otra cosa y sí van.

## Dónde vive cada cosa (para Claude)
- Se publica con GitHub Pages desde `main` (dominio `demo.tuweeb.com`, archivo CNAME).
- `editor.html`: el editor 3D. Su motor (dentro de `<textarea id="tpl-source">`) es el que genera `index.html` de las demos y lo que se publica en las webs de clientes desde el editor. **Todo arreglo del motor va en el editor**, si no se pierde al publicar.
- `index.html`: la página única de todas las demos (`?d=<id>`), exportada del editor. `tema.js` le pone logo, colores y datos de cada salón.
- `bk-full.*` (PC) y `bk-lite.*` (celu): piezas 3D ya armadas. `bk-*-logo.*`: el logo de la plantilla aparte (en las demos se reemplaza y no se baja). Herramientas en `herramientas/` (ver README).
- El 3D base de las demos se edita desde el admin → «3D de las demos» (editor.html?base=1). «Guardar» lo guarda en Drive (tuweeb-proyectos3d/_base-demos.json) sin cambiar nada público; «Publicar» sube index.html y la base dentro de editor.html, con respaldo (etiqueta base-antes-…); «Volver» vuelve al último respaldo. No se publica si falta el logo de la plantilla, si la vista previa no es la de tuweeb o si el editor quedó con una demo cargada.
- Reservas y panel de las demos corren en el navegador (`demo/backend.js`) con `demo/Codigo.gs`, que es copia de `reservas-base/Codigo.gs` (el mismo de los clientes): si cambia uno, se copia al otro. Los combos de ejemplo (`demo/datos-base.json`) traen niños y adultos incluidos, $20.000 por invitado extra y 25% OFF por pago total; el salón los cambia en su panel, en Planes.
- Fábrica (Apps Script "Proyecto sin título", código en `fabrica/`): demos, pedidos, admin, reservas de clientes. Datos en Drive: carpetas `tuweeb-*` y la planilla Salones.
- Link corto `demo.tuweeb.com/<id>` no es una página real (es `404.html` que redirige): WhatsApp no muestra la vista previa. Mandar siempre `?d=`.

## Estado actual y pendientes
- 02/01: primer mensaje de la demo (crear → botón 1): texto de Ronaldo de enero (demostración 3D con logo y colores, reservas, invitaciones, galería; reservar con $60.000, promo 7 días 20% OFF; «¡Feliz 2027, <salón>!»).
- 29/12: sombra cuadrada de pisos y alfombras (formas planas del 3D, `type: shape`): ya no proyectan sombra (la reciben). En el molde `tema.js` (aplicarObjetos, v=68), así lo tienen todas las demos y los clientes nuevos, y «Pasar a cliente» lo deja también en el 3D guardado del editor (pcNeutro_). Antes se arreglaba a mano en cada cliente (Chiquilandia).
- 29/12: Mi web de un cliente con presupuesto a medida y sin plan: muestra el presupuesto, el buscador de dominio («Guardar mi dominio»; la fábrica ya acepta guardar solo el dominio sin plan) y la letra chica (.com gratis el primer año, otras terminaciones $43.000 por año, desde el 2.º año USD 49 por año). Renglones con descuento («−$29.000») se ven como monto. Admin: los montos ya no se cortan con el punto (120.000 quedaba 120): campos de texto que aceptan solo números. Para que Mi web muestre total, pagado y falta, cargar «Monto total acordado» en Venta y cobros; la seña sale del presupuesto si dice «Seña…: $X».
- 29/12: «Pasar a cliente» más limpio: (1) el link limpio de tema.js ya no saca el ?d= en editor.html (antes desaparecían «Guardar en la ficha» y «Publicar en su web»); (2) el 3D que va en editor.html del cliente es el suyo o, si no tiene, el del molde, y siempre pasa por pcSeo_ + pcNeutro_; (3) pcLimpiar_ saca de index, invitación, demás páginas y app.js los datos de Planeta Niños (nombre, Oro Verde, Av. Los Cisnes, su WhatsApp, links de mapa y WhatsApp) y pone los del salón. También lo hace «Rehacer ícono e imagen». Antes de pasar: logo final, dirección y WhatsApp en la ficha.
- 28/12: primer mensaje de la demo (crear → botón 1) cambiado a la promo de fin de año: 20% OFF, $60.000 para congelar la web 3D, cierra con «quiero saber más».
- Pendiente: "Cliente" en el admin hoy significa "compró"; si se pasa sin pago corren cobros y vencimientos igual. No hay estado para "le estoy haciendo un avance".
- Pendiente: probar publicar una web de cliente desde el editor con el motor nuevo.

- Corregido (03/12): en la web publicada las formas con ancho/largo extra (pisos alargados) salían más chicas que en el editor. Ahora se estiran igual que en el editor. Las webs de clientes lo toman al volver a publicarlas desde el editor.
- Corregido (03/12): en Combos, en la PC, los bloques con foto mostraban solo la parte de arriba de la foto y el texto quedaba afuera. Ahora la foto se ve centrada y entra el texto.
- 06/12: el color principal y el nombre que el cliente cambia en su panel (Ajustes) pasan a la ficha y se ven en la web; si el dispositivo tenía guardada la marca vieja, la página se vuelve a abrir sola una vez con la nueva (no en el editor ni el admin). La escena 3D de un cliente no se repinta.
- 06/12: oro, cromo, plata y los demás materiales con color propio, y los objetos con color fijo, nunca se recolorean con la marca.
- 06/12: los clientes nuevos traen `.github/workflows/armar-web.yml`: después de cada «Publicar en su web», GitHub arma la web sola (app.js y piezas bk-* de ese cliente). Ver `herramientas/README.md`. Los clientes viejos no lo tienen.
- 09/12: si un cliente cambia de dominio, se carga en su ficha del admin → Venta y cobros → «Link de la web vendida». Al guardar se actualizan también su ficha (botón del editor, Mi web) y el link de los mails de reserva (queda en vivo cuando Ronaldo implementa la nueva versión de la fábrica). Ojo: los datos para Google del 3D base (SEO) todavía dicen Planeta Niños / Oro Verde y los heredan los clientes nuevos.
- 09/12: «Cumples que vuelven» con mails automáticos (`fabrica/Cumples.gs`): apagado para todos; se prende por cliente desde su panel (propiedad CUMPLES:<cliente>). Guarda textos, marcas, bajas y ajustes en la pestaña «Cumples» de la planilla del cliente (aparece solo cuando su panel la usa). Disparador diario `cumplesDiario` (10 h). Hoy solo lo tiene el panel de Atípico.
- 09/12: demo y los clientes nuevos al nivel de Atípico (de forma general, sin nada propio de Atípico):
  - Velocidad: la página de las demos ahora está armada (app.js propio y piezas 3D comprimidas: celu ~3 MB en vez de ~5). El armado automático de cada cliente nuevo también las comprime (`herramientas/comprimir-bk.mjs`). «Publicar» el 3D base desde el admin vuelve a subir un index sin armar: después hay que rearmarlo a mano (README).
  - Clientes nuevos abren sin esperar al servidor: «Pasar a cliente» les deja `tema-datos.json` (marca) y `planes-datos.json` (planes) en su sitio, y la fábrica los actualiza sola cada hora solo si cambiaron (`fabrica/Copias.gs`, propiedad COPIAS:<cliente>, disparador `copiasTodas`). Los clientes viejos no se tocan. Nunca quedan los planes de Planeta Niños.
  - Reservas tipo asistente (cumple → invitados → días con precio → horario → combo → resumen) con `"asistente": true` en reservar/config.json (demo lo tiene; un cliente nuevo lo hereda). Planes muestra «Armá la fiesta en un minuto». Interruptores apagados si no están: `"horaFlexible"` (hora de inicio a elección) y `"soloSusHorarios"` (cada combo solo en los horarios donde tiene precio).
  - Panel: abre al instante con lo último visto, inicio con botonera, «Descargar la app» con el logo, nombre y color del salón (se arma solo, sin archivos aparte), y «Cumples que vuelven» (envío automático apagado; en las demos se muestra como ejemplo).
  - Galería y planes muestran el logo del salón (imagen con `data-logo`).
- 09/12: panel de las demos: abre siempre en el Inicio (botonera) con «Mi web» primero, destacado con el color de la marca («Mirá cuánto sale tu web»); «Ver mi página» (antes «Volver al sitio») sin encimarse con el reloj; si la sesión guardada no vale, vuelve a entrar sola sin avisos (en los clientes sigue igual).
- 09/12: invitación nueva (la de Atípico, en general): piezas con volumen y fondo de confites dibujados con los colores de cada demo o cliente; el logo es el de la ficha. En las demos el video sigue apagado; en la web de un cliente nuevo está habilitado.

- 13/12: invitaciones con fondo IA y créditos prepagos (`fabrica/InvIA.gs`). Créditos por salón en la propiedad INVIA:<cliente>, historial en la pestaña «Invitaciones IA» de su planilla (aparece al usarse). En el admin, ficha de cada cliente → «Créditos de invitaciones IA» (saldo, «Sumar créditos», historial) y en la lista «IA sin créditos» si quedó en 0. Acciones públicas con cl=cliente: invIARevisar, invIAEmpezar (POST), invIAEstado. En el panel del dueño (solo lectura): admin.invIASaldo. Usa la clave del Diseñador IA, modelo gpt-image-2.5-sunburst, 1024×1536, calidad alta, JPG (~45 s). Solo reservas confirmadas o saldadas; un código = un fondo; se descuenta solo si salió bien; freno de 20 pedidos por minuto por salón y de 40 códigos equivocados. Imágenes en Drive (tuweeb-invitaciones-ia). La pantalla de la invitación la arma cada cliente (primero Planeta Niños). Modo «invitación entera»: si el salón tiene imagen base (propiedad INVIABASE:<cliente>, hoy solo planetaninos → assets/inv/fondo-planeta.jpg), la IA edita esa imagen dejando logo, aro, placas, tarjeta y carteles en su lugar y cambiando fondo, personajes y colores (1152×2048). Probado 13/12: las piezas quedaron en el mismo lugar. El prompt de este modo lo escribió Ronaldo (13/12, «TAREA: EDICIÓN DE IMAGEN EXISTENTE…») y nombra las piezas de Planeta Niños: cuando otro salón tenga imagen base, adaptar esa lista a su logo. Sin imagen base, solo el fondo.
- 14/12: la invitación de la demo (`invitacion.html`) es la de Planeta Niños (animación, horarios del panel, invitación con IA) con fondo de ejemplo sin logo `assets/inv/fondo-base.jpg` (temática Spiderman, mismas posiciones que fondo-planeta). Logo de cada demo (TEMA.logo) arriba en el cielo, con silueta y rebote. Cartel «Temática: Spiderman», ejemplo Caetano · 6 años. Imagen y video habilitados también en las demos. Cartel «Ejemplo: temática Spiderman generada con IA». IA en las demos: el código se busca en las reservas de la demo (demo/backend.js, en el navegador; tema.js ahora lo carga también en invitacion) y completa nombre, edad, fecha y horario; al poner la temática aparece «Esto es una demo y no tiene créditos de IA» con botón a WhatsApp de tuweeb (5493435020970) con mensaje armado. No se llama a la IA. En la web de un cliente: fábrica con su cliente y créditos, como Planeta Niños.
- 14/12: invitaciones IA · prompt común para todos los salones (modo «solo el fondo», 1152×2048): la IA hace solo el fondo y la invitación pone encima el logo del salón, el aro, el nombre, la edad y la tarjeta. Mismo criterio de temática que el de Ronaldo (que se reconozca el universo, personajes originales). Planeta Niños sigue con su modo «invitación entera»; su lista de piezas quedó en INV_PIEZAS (otro salón con imagen base usa la lista general).
- 24/12: Mail de reserva con salón y dirección (de Quokka): en `mailArmar_` (fábrica y reservas-base), después de «Horario», fila «Salón» (sin lo de entre paréntesis) si el cliente tiene más de un salón activo; si su hoja Config tiene la fila `direccionPorSalon` (JSON {salonId: dirección}), fila «Dirección» y esa dirección en el pie. Con un salón y sin esa fila, el mail queda igual.
- 24/12: Google Calendar de la dueña (traído de Quokka). Fábrica `fabrica/Calendario.gs` (en vivo va al final de Código.gs, después de ADMIN): apagado para todos, se prende por cliente desde su panel (propiedad CAL:<cliente>, resultado en CALR:<cliente>); copia cumples y hs de juego al calendario cada 10 min (disparador calendarioTodos), corrige y borra solo lo suyo (marca tw/twf), nunca toca eventos propios. Acciones admin.calLeer / calGuardar / calSincronizar. Hay que correr una vez autorizarCalendario() para el permiso de Calendar. Panel: «Google Calendar» en Ajustes antes de «Encargada» (bloqueCalendario); en las demos se ve de ejemplo, sin conectar.
- 23/12: Chiquilandia pasada a cliente con el molde nuevo (repo `chiquilandia`, chiquilandia.tuweeb.com). Ficha → «Demo original» → «Sitio web» → «Rehacer ícono e imagen para compartir» (adminMarcaSitio / marcaSitio_): vuelve a armar ícono, og.jpg, títulos, Google e IA y panel, solo en sitios creados con «Pasar a cliente» desde el 23/12.
- 23/12: molde al día con lo de Quokka y Planeta Niños (nota del máster). Motor del editor y app.js de la demo: sin preload de modelos .glb (pantalla negra en celu; también en `herramientas/empaquetar.mjs`), siempre bk-lite (también en compu), web sin armar no usa bk-* viejos, sombra (bias -0.00001, normalBias medio píxel), «#siguiente» en botones, sin «000» con la carga apagada, color propio de los números de carga, dirección en varias líneas. `armar-web.yml` arma desde cero y fuerza lite + app.js con versión. Páginas: reservar con mensajes mientras carga y aviso de spam; planes sin turnos de un solo día; panel sin «Color principal», sin error del .catch y manifiesto propio en clientes. Pintor de la marca apagable por cliente (ficha → «Sitio web» → casilla; `sinPintor` en la ficha, adminPintor; tema.js lo respeta). «Pasar a cliente» arma solo: favicon, og.jpg 1200×630 e íconos del panel (los dibuja el admin con el logo sobre el color de la marca que más contrasta), títulos y vista al compartir de todas las páginas, robots, sitemap, llms.txt, JSON-LD en planes, manifest del panel, 404 con link limpio y tema.js que saca ?d=, datos para Google del 3D (pcSeo_) y, opcionales, verificación de Google y Bing. planes-datos.json lo sigue armando Copias con los combos del propio cliente.
- 17/12: Ajustes del admin → «Planes de Mi web»: nombre, precio y descripción de los 3 planes (logo, marca, salón; la seña es la mitad). Se guardan en la propiedad «planes» de la fábrica (prods_(), adminPlanes / adminPlanesGuardar); el panel los toma de ped.catalogo (panel/app.js?v=20261217a). Al guardar, cada pedido que no tenía precio anotado queda con el que tenía, y los planes nuevos guardan su precio al elegirse. Cargado en la fábrica el 17/12.
- 17/12: Quokka pasa a su dominio propio **quokkapelotero.com** (DNS ya apuntado a GitHub; CNAME del repo quokka4 lo cambió Ronaldo). En la fábrica: planilla Salones (Web vendida, fila Quokka) y ficha de la demo quokka4 (repoUrl, que usan el botón «Publicar en su web», Mi web y los mails) con https://quokkapelotero.com/; urlReservas de su planilla y el dominio de Mi web ya estaban. quokka.tuweeb.com sigue apuntando a GitHub pero ya no lo atiende ningún sitio.
- 14/12: 3D de las demos · los bloques (bricks) y los globos ahora toman los colores de cada demo: bloques con TEMA.colorear (mismas reglas que el resto: verdes, blancos y madera quedan), globos con TEMA.colorearGlobo (toda la paleta, los verdes van al secundario). Respeta «colorFijo». Arreglado en el motor del editor y en app.js (sin volver a exportar); tema.js?v=66.
- 14/12: admin · botón «Caja»: lo cobrado mes a mes (pagos del panel confirmados, contados en el mes en que se confirmaron, + cobros a mano por su fecha) y «Falta cobrar» general (nunca por mes), solo de los que están como Cliente; muestra aparte los comprobantes «para aprobar» (siguen dentro de lo que falta). El total de cada cliente es el monto de «Venta y cobros» o, si está vacío, el presupuesto de su panel (no se anota dos veces). Fábrica: resumenPed_ manda caja [[fecha, monto]], los pagos confirmados guardan «conf» (fecha de confirmación) y la lista de salones trae cobList.
- 14/12: admin · «Venta y cobros» (encabezado y «falta») y el «Cobrado X de Y» de la lista suman los pagos confirmados desde el panel del cliente + los cobros cargados a mano (antes solo los a mano, por eso decía $0). Igual que lo que ve el cliente en Mi web.
- 13/12: asistente creativo y reintentos en las invitaciones IA. Acción pública invIAChat (POST {codigo, tematica, mensajes:[{de:'ia'|'yo', texto}]}): hasta 3 preguntas de a una, con opciones; después devuelve el «concepto» y guarda la dirección artística en la fábrica (propiedad INVIAD:<cliente>:<código>), que invIAEmpezar mete en el prompt si la temática coincide (no puede cambiar las reglas de la plantilla). Tope 15 pedidos al asistente por código cada 6 h. 1 crédito = 1 imagen + 1 reintento gratis (14/12, antes 2), compartido entre «Volver a generar» y «Cambiar la idea»: invIAEmpezar con reintento:true (misma temática y dirección, otra interpretación), no gasta créditos, se anotan como fila «reintento» (cant 0) y uno que falla no cuenta. invIARevisar/invIAEstado devuelven reintentos {usados, quedan, max} y la última imagen. Probado 13/12 en vivo: el asistente hizo 2 preguntas y armó la dirección.

## Al terminar algo
Si se decidió algo, se corrigió un error o algo quedó andando, se actualiza esta hoja en el momento y se le avisa a Ronaldo en una línea.
