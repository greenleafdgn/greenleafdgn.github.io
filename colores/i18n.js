// IDIOMAS DE LA APP (Julio 15-12-2026): todos los textos salen de esta tabla.
// - Textos de las pantallas: TEXTOS[idioma][clave]. Para añadir un idioma (p. ej. francés 'fr'): copiar el bloque 'en',
//   traducirlo y añadir 'fr' a IDIOMAS (y su bandera en BANDERAS).
// - Nombres de colecciones y láminas: en catalogo.json, un campo por idioma: nombre_en, titulo_en, etiqueta_en, portada_en
//   (si falta, se usa el español).
// - El idioma elegido se guarda en localStorage 'colorear-idioma'. Si no se ha elegido, se usa el de la tablet.
// En el HTML: data-t="clave" (texto), data-t-html="clave" (texto con <b>), data-t-aria="clave" (aria-label).
(function(){
const IDIOMAS=['es','en'];
const TEXTOS={
es:{
  titulo:'Colorear por números',
  appNombre:'colores',  // nombre de la app (logo de la presentación)
  tocaEmpezar:'Toca <b>colores</b> para empezar', empezar:'Empezar',
  cambiarIdioma:'Cambiar idioma',
  // Colorear (menú y colecciones)
  volverMenu:'Volver al menú principal', volverColecciones:'Volver a las colecciones', menu:'Menú', kofi:'Invítame a un café en Ko-fi',
  seguir:'Seguir pintando', estudio:'Mi estudio', galeria:'Mi galería', comunidad:'Mi comunidad', ajustes:'Ajustes', ayuda:'Ayuda',
  ayudaT:'Cómo pintar',
  ayuda1:'Elige una colección y después una lámina.',
  ayuda2:'Toca un círculo de color abajo: las zonas con su número se marcan con rayas.',
  ayuda3:'Si no quieres las rayas, toca el botón «Colores» para quitar la marca (y otra vez para volver a ponerla).',
  ayuda4:'Toca cada zona con ese número para pintarla.',
  ayuda5:'Con dos dedos amplías el dibujo; con un dedo lo mueves.',
  ayuda6:'¿No encuentras una zona? Toca la bombilla amarilla y una flecha te la señala.',
  ayuda7:'Al terminar verás el nombre de la lámina, y se guardará sola en Mi estudio.',
  entendido:'Entendido',
  sonido:'Sonido', marcarAlEntrar:'Marcar zonas (Colores) al entrar', tamanoNumeros:'Tamaño de los números',
  si:'Sí', no:'No', normal:'Normal', grande:'Grande', listo:'Listo', idioma:'Idioma',
  eligeDibujo:'Elige un dibujo', eligeColeccion:'Elige una colección',
  proximamente:'Próximamente', proximamenteMin:'próximamente', empezado:'Empezado', empezadoMin:'empezado',
  sinCatalogo:'No se encuentra el catálogo de láminas',
  estudioProx:'Mi estudio: próximamente', galeriaProx:'Galería: próximamente', comunidadProx:'Mi comunidad: próximamente',
  com1:'Aquí están las láminas hechas con fotos que nos regalan personas como tú.',
  com2:'Para participar, toca «Enviar una foto». Te llevamos a Mi galería, donde eliges una de tus fotos.',
  com3:'Revisamos cada foto. Si nos gusta, la convertimos en lámina y aparecerá aquí para que todos la pinten.',
  com4:'Al terminar una lámina verás dónde se hizo la foto y quién la envió, si quiso poner su nombre.',
  enviarUnaFoto:'Enviar una foto', queEsComunidad:'¿Qué es Mi comunidad?', laminasComunidad:'Láminas de la comunidad', lamina:'Lámina',
  comunidadVacia:'Todavía no hay láminas de la comunidad. ¡Envía tu foto y puede ser la primera!',
  primeroSube:'Primero sube una foto con «Subir una foto»',
  // Lámina
  limpiar:'Limpiar', colores:'Colores',
  terminadaSubir:'¡Lámina terminada! ¿Subir de nivel?', quedarme:'No, quedarme aquí', subirA:'Sí, subir a',
  facil:'Fácil', medio:'Medio', dificil:'Difícil',
  borrarTodo:'¿Borrar todo lo pintado en esta lámina?', seguirPintando:'No, seguir pintando', siLimpiar:'Sí, limpiar',
  bombilla:'Ayuda: señalar las zonas del color elegido', dibujoColorear:'Dibujo para colorear',
  terminada:'¡Terminada!', enLaApp:'En la app vuelve a las colecciones',
  guardado:'Guardado en tu estudio ✓', noGuardado:'No se ha podido guardar',
  // Mi estudio
  volverColorear:'Volver a Colorear', misGuardadas:'Mis láminas guardadas', laminaGuardada:'Lámina guardada',
  cerrar:'Cerrar', borrarDeEstudio:'¿Borrar esta lámina de Mi estudio?', borrarVariasEstudio:'¿Borrar estas {n} láminas de Mi estudio?', siBorrar:'Sí, borrar', borrar:'Borrar',
  estudioVacio:'Aquí aparecerán las láminas que termines.', otras:'Otras',
  // Mi galería
  cancelar:'Cancelar', subirFoto:'Subir una foto', preparando:'Preparando tu lámina…',
  preparandoDificil:'Preparando también el nivel difícil…',
  borrarDeGaleria:'¿Borrar esta lámina de tu galería?', borrarVariasGaleria:'¿Borrar estas {n} láminas de tu galería?',
  galeriaVacia:'Sube una foto tuya (un paisaje, tu casa, tu mascota, un recuerdo…) y la convertiremos en una lámina para pintar con números.',
  tocaParaBorrar:'Toca las láminas que quieras borrar', nadaQueBorrar:'Todavía no hay láminas para borrar', laminaBorrada:'Lámina borrada', laminasBorradas:'{n} láminas borradas',
  lista:'¡Tu lámina está lista!', fotoNoValida:'No se ha podido usar esta foto', miFoto:'Mi foto', miFotoDel:'Mi foto del {f}',
  enviarComunidad:'Enviar a Comunidad', enviar:'Enviar', siEnviar:'Sí, enviar', enviada:'Enviada',
  tocaParaEnviar:'Toca la foto que quieras enviar a la colección Comunidad', nadaQueEnviar:'Todavía no hay fotos para enviar',
  enviarUna:'¿Enviar esta foto a la colección Comunidad? La revisaremos antes de que la vean todos.',
  enviarVarias:'¿Enviar estas {n} fotos a la colección Comunidad? Las revisaremos antes de que las vean todos.',
  enviando:'Enviando…', fotoEnviada:'¡Foto enviada! Gracias', fotosEnviadas:'¡{n} fotos enviadas! Gracias',
  pocaCalidad:'Esta foto no tiene calidad suficiente para Comunidad (mínimo 864 × 1152)',
  enviadasAlgunas:'{n} enviadas. {m} no tienen calidad suficiente', envioFallido:'No se ha podido enviar. Inténtalo más tarde',
  datosTitulo:'Cuéntanos un poco de esta foto', dondeEs:'¿Dónde es?', dondeEsEj:'Por ejemplo: Plaza Mayor de Salamanca',
  tuNombre:'Tu nombre (opcional)', tuNombreEj:'Saldrá en la lámina terminada', faltaLugar:'Escribe dónde es la foto', fotoDe:'Foto {j} de {n}',
  envInfoTitulo:'¿Qué es «Enviar a Comunidad»?', envInfoSi:'Elegir una foto',
  envInfo1:'Puedes regalar tus fotos favoritas a la colección Comunidad, para que otras personas también las pinten.',
  envInfo2:'Antes de publicarla la revisamos. Si nos gusta, la convertimos en lámina y la verán todos los que usan la app.',
  envInfo3:'Te preguntaremos dónde es la foto y, si quieres, tu nombre: saldrán en la lámina cuando alguien la termine. No se envía ningún otro dato tuyo.',
  envInfo4:'No envíes fotos con caras de personas, matrículas ni nada privado. La foto debe ser tuya y con buena calidad.'
},
en:{
  titulo:'Colour by numbers',
  appNombre:'colours',
  tocaEmpezar:'Tap <b>colours</b> to start', empezar:'Start',
  cambiarIdioma:'Change language',
  volverMenu:'Back to the main menu', volverColecciones:'Back to the collections', menu:'Menu', kofi:'Buy me a coffee on Ko-fi',
  seguir:'Keep painting', estudio:'My studio', galeria:'My gallery', comunidad:'My community', ajustes:'Settings', ayuda:'Help',
  ayudaT:'How to paint',
  ayuda1:'Choose a collection and then a picture.',
  ayuda2:'Tap a colour circle at the bottom: the areas with its number are marked with stripes.',
  ayuda3:'If you don’t want the stripes, tap the “Colours” button to remove them (and tap it again to bring them back).',
  ayuda4:'Tap each area with that number to paint it.',
  ayuda5:'Use two fingers to zoom in; use one finger to move the picture.',
  ayuda6:'Can’t find an area? Tap the yellow light bulb and an arrow will point to it.',
  ayuda7:'When you finish, you’ll see the name of the picture, and it will be saved in My studio automatically.',
  entendido:'Got it',
  sonido:'Sound', marcarAlEntrar:'Mark areas (Colours) when opening', tamanoNumeros:'Number size',
  si:'Yes', no:'No', normal:'Normal', grande:'Large', listo:'Done', idioma:'Language',
  eligeDibujo:'Choose a picture', eligeColeccion:'Choose a collection',
  proximamente:'Coming soon', proximamenteMin:'coming soon', empezado:'Started', empezadoMin:'started',
  sinCatalogo:'The picture catalogue can’t be found',
  estudioProx:'My studio: coming soon', galeriaProx:'Gallery: coming soon', comunidadProx:'My community: coming soon',
  com1:'Here you’ll find pictures made from photos given to us by people like you.',
  com2:'To take part, tap “Send a photo”. We’ll take you to My gallery, where you choose one of your photos.',
  com3:'We review every photo. If we like it, we turn it into a picture and it will appear here for everyone to paint.',
  com4:'When you finish a picture you’ll see where the photo was taken and who sent it, if they chose to add their name.',
  enviarUnaFoto:'Send a photo', queEsComunidad:'What is My community?', laminasComunidad:'Community pictures', lamina:'Picture',
  comunidadVacia:'There are no community pictures yet. Send your photo and it could be the first!',
  primeroSube:'First upload a photo with “Upload a photo”',
  limpiar:'Clear', colores:'Colours',
  terminadaSubir:'Picture finished! Go up a level?', quedarme:'No, stay here', subirA:'Yes, go up to',
  facil:'Easy', medio:'Medium', dificil:'Hard',
  borrarTodo:'Erase everything painted on this picture?', seguirPintando:'No, keep painting', siLimpiar:'Yes, clear',
  bombilla:'Help: point to the areas of the chosen colour', dibujoColorear:'Picture to colour',
  terminada:'Finished!', enLaApp:'In the app this goes back to the collections',
  guardado:'Saved to your studio ✓', noGuardado:'Couldn’t save',
  volverColorear:'Back to Colour', misGuardadas:'My saved pictures', laminaGuardada:'Saved picture',
  cerrar:'Close', borrarDeEstudio:'Delete this picture from My studio?', borrarVariasEstudio:'Delete these {n} pictures from My studio?', siBorrar:'Yes, delete', borrar:'Delete',
  estudioVacio:'The pictures you finish will appear here.', otras:'Others',
  cancelar:'Cancel', subirFoto:'Upload a photo', preparando:'Preparing your picture…',
  preparandoDificil:'Also preparing the hard level…',
  borrarDeGaleria:'Delete this picture from your gallery?', borrarVariasGaleria:'Delete these {n} pictures from your gallery?',
  galeriaVacia:'Upload one of your photos (a landscape, your home, your pet, a memory…) and we’ll turn it into a colour-by-numbers picture.',
  tocaParaBorrar:'Tap the pictures you want to delete', nadaQueBorrar:'There are no pictures to delete yet', laminaBorrada:'Picture deleted', laminasBorradas:'{n} pictures deleted',
  lista:'Your picture is ready!', fotoNoValida:'This photo couldn’t be used', miFoto:'My photo', miFotoDel:'My photo from {f}',
  enviarComunidad:'Send to Community', enviar:'Send', siEnviar:'Yes, send', enviada:'Sent',
  tocaParaEnviar:'Tap the photo you want to send to the Community collection', nadaQueEnviar:'There are no photos to send yet',
  enviarUna:'Send this photo to the Community collection? We will review it before everyone can see it.',
  enviarVarias:'Send these {n} photos to the Community collection? We will review them before everyone can see them.',
  enviando:'Sending…', fotoEnviada:'Photo sent! Thank you', fotosEnviadas:'{n} photos sent! Thank you',
  pocaCalidad:'This photo’s quality is too low for Community (minimum 864 × 1152)',
  enviadasAlgunas:'{n} sent. {m} don’t have enough quality', envioFallido:'Couldn’t send it. Please try again later',
  datosTitulo:'Tell us a little about this photo', dondeEs:'Where is it?', dondeEsEj:'For example: Plaza Mayor, Salamanca',
  tuNombre:'Your name (optional)', tuNombreEj:'It will appear on the finished picture', faltaLugar:'Please write where the photo was taken', fotoDe:'Photo {j} of {n}',
  envInfoTitulo:'What is “Send to Community”?', envInfoSi:'Choose a photo',
  envInfo1:'You can give your favourite photos to the Community collection, so other people can paint them too.',
  envInfo2:'We review each photo first. If we like it, we turn it into a picture that everyone using the app can see.',
  envInfo3:'We’ll ask where the photo was taken and, if you like, your name: they’ll appear on the picture when someone finishes it. No other details are sent.',
  envInfo4:'Please don’t send photos with people’s faces, number plates or anything private. The photo must be yours and of good quality.'
}};
const LOCALE={es:'es-ES',en:'en-GB'};
const NOMBRE={es:'Español',en:'English'};
// Banderas dibujadas (los emojis de banderas no salen en Windows)
const BANDERAS={
  es:'<svg viewBox="0 0 750 500" aria-hidden="true"><rect width="750" height="500" fill="#c60b1e"/><rect y="125" width="750" height="250" fill="#ffc400"/></svg>',
  en:'<svg viewBox="0 0 60 30" aria-hidden="true"><clipPath id="ukc"><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath><path d="M0,0v30h60v-30z" fill="#012169"/><path d="M0,0 60,30M60,0 0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 60,30M60,0 0,30" clip-path="url(#ukc)" stroke="#C8102E" stroke-width="4"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></svg>'
};
function inicial(){
  try{const g=localStorage.getItem('colorear-idioma');if(IDIOMAS.includes(g))return g}catch(e){}
  const n=((navigator.languages&&navigator.languages[0])||navigator.language||'es').slice(0,2).toLowerCase();
  return IDIOMAS.includes(n)?n:'es';
}
let idioma=inicial();
const t=(k,v)=>{let s=(TEXTOS[idioma]&&TEXTOS[idioma][k])??TEXTOS.es[k]??k;if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s};
// Campo traducido de una colección o lámina del catálogo: nombre_en, titulo_en...
const tr=(o,campo)=>{if(!o)return '';return (idioma!=='es'&&o[campo+'_'+idioma])||o[campo]||''};
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
// Título de una lámina: del catálogo traducido; las fotos de Mi galería («Mi foto del 15 de diciembre») se traducen aquí
function titulo(o,catalogo){
  if(!o)return '';
  const c=catalogo&&o.id&&catalogo.find(l=>l.id===o.id);if(c)return tr(c,'titulo');
  const m=/^Mi foto del (\d+) de (\p{L}+)$/u.exec(o.titulo||'');
  if(m&&idioma!=='es'){const i=MESES.indexOf(m[2].toLowerCase());
    if(i>=0)return t('miFotoDel',{f:new Date(2000,i,+m[1]).toLocaleDateString(LOCALE[idioma],{day:'numeric',month:'long'})})}
  return tr(o,'titulo');
}
const fecha=(f,op)=>{try{return new Date(f).toLocaleDateString(LOCALE[idioma],op||{day:'numeric',month:'long',year:'numeric'})}catch(e){return ''}};
function aplica(raiz){
  raiz=raiz||document;
  raiz.querySelectorAll('[data-t]').forEach(e=>{e.textContent=t(e.dataset.t)});
  raiz.querySelectorAll('[data-t-html]').forEach(e=>{e.innerHTML=t(e.dataset.tHtml)});
  raiz.querySelectorAll('[data-t-ph]').forEach(e=>{e.placeholder=t(e.dataset.tPh)});  // placeholder de los campos
  raiz.querySelectorAll('[data-t-aria]').forEach(e=>{e.setAttribute('aria-label',t(e.dataset.tAria))});
  document.documentElement.lang=idioma;
  if(document.querySelector('title[data-t]'))document.title=t(document.querySelector('title[data-t]').dataset.t);
}
const avisos=[];
function cambia(l){if(!IDIOMAS.includes(l))return;idioma=l;try{localStorage.setItem('colorear-idioma',l)}catch(e){}
  aplica();avisos.forEach(f=>{try{f(l)}catch(e){console.error(e)}})}
window.I18N={IDIOMAS,TEXTOS,NOMBRE,BANDERAS,get idioma(){return idioma},t,tr,titulo,fecha,aplica,cambia,
  alCambiar:f=>avisos.push(f),locale:()=>LOCALE[idioma]};
document.documentElement.lang=idioma;
})();
