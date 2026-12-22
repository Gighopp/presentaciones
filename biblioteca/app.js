/* Biblioteca de Escritura · Gighopp */
(function () {
  'use strict';

  // ---------- helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : document.createTextNode(k));
    return n;
  };
  const norm = s => (s || '').toString().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  let toastT;
  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); };
  const copy = async (txt, msg = 'Copiado') => {
    try { await navigator.clipboard.writeText(txt); }
    catch (e) { const ta = el('textarea', {}, txt); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select(); try { document.execCommand('copy'); } catch (_) {} ta.remove(); }
    toast(msg);
  };

  // ---------- vocab ----------
  const TIPOS = [
    ['frase', 'Frases'], ['refran', 'Refranes'], ['figura', 'Figuras retóricas'],
    ['regla', 'Reglas de los clásicos'], ['voz', 'Voz del cliente'], ['estructura', 'Estructuras de copy'], ['narrativa', 'Estructuras narrativas'], ['gancho', 'Ganchos'], ['eslogan', 'Eslóganes publicitarios']
  ];
  const TIPO_LBL = { frase: 'Frase', refran: 'Refrán', figura: 'Figura retórica', estructura: 'Estructura de copy', narrativa: 'Estructura narrativa', gancho: 'Gancho', regla: 'Regla de los clásicos', voz: 'Voz del cliente', eslogan: 'Eslogan' };
  const USOS = [['anuncio', 'Anuncio'], ['relato', 'Relato'], ['carta', 'Carta'], ['discurso', 'Discurso'], ['reel', 'Reel']];
  const STOP = new Set('de del la las el los un una unos unas para por sobre que y o en a al mi mis tu su con sin como quiero escribir escribe hacer algo me te se lo le es son frase frases'.split(' '));

  // Nichos: palabra → ángulos emocionales, etiquetas y temas a buscar
  const NICHOS = [
    { k: ['techo', 'techos', 'roof', 'roofing', 'tejas', 'teja', 'gotera', 'goteras', 'impermeabilizacion', 'techero', 'shingles', 'granizo', 'aseguranza', 'roofer'], n: 'Techos', p: 2, contexto: 'Clientes de techos en Katy/Houston (RJ Brothers Contractors and Roof; Level Up Roofing & Construction): reemplazo de techos, ayuda con el reclamo al seguro, inspección gratis, financiamiento, instalación en un día, garantía. Público latino y anglo. En Texas el techero NO puede pagar, exentar ni absorber el deducible, ni actuar como ajustador público: nunca prometas "no pagas nada" ni "nosotros negociamos tu reclamo como ajustador".',
      ang: [['Te ayudamos con el seguro', 'Te acompañamos con tu aseguranza, paso a paso y en español.'], ['Tus vecinos ya cambiaron el techo', '¿Y el tuyo? Inspección gratis para saberlo.'], ['Te lo negaron una vez', 'Una negación no siempre es la última palabra.'], ['Un día y ni un clavo', 'Techo nuevo en un día, todo limpio.'], ['Sin depósito ni presión', 'Primero la inspección, después decides.'], ['Protección', 'Lo único entre tu familia y la tormenta.'], ['Prevención', 'El daño de granizo no se ve desde abajo.']],
      tags: ['techo', 'casa', 'lluvia', 'tormenta', 'agua', 'gotera', 'prevención', 'protección', 'huracán', 'humedad', 'hogar', 'familia', 'seguro', 'granizo', 'deducible', 'vecinos', 'techos'], cat: ['Protección', 'Prevención', 'Hogar y familia'] },
    { k: ['ventana', 'ventanas', 'windows', 'puertas', 'impacto'], n: 'Ventanas',
      ang: [['Ahorro', 'La factura de luz baja cada mes.'], ['Silencio', 'La casa por fin en calma.'], ['Seguridad', 'Resisten lo que venga.'], ['Belleza', 'La casa se ve nueva desde la calle.']],
      tags: ['ventanas', 'casa', 'ahorro', 'tormenta', 'protección', 'hogar', 'remodelación', 'huracán'], cat: ['Hogar y familia', 'Protección', 'Dinero y valor'] },
    { k: ['aire', 'ac', 'hvac', 'acondicionado', 'calefaccion', 'calor', 'clima', 'minisplit'], n: 'Aire acondicionado',
      ang: [['Confort', 'Llegar a casa y respirar.'], ['Familia', 'Que los niños duerman frescos.'], ['Ahorro', 'Un equipo viejo gasta el doble.'], ['Urgencia', 'Se daña el día más caliente del año.']],
      tags: ['aire acondicionado', 'mantenimiento', 'ahorro', 'prevención', 'señales', 'ruido', 'familia', 'hogar', 'urgencia'], cat: ['Hogar y familia', 'Prevención', 'Dinero y valor'] },
    { k: ['aislamiento', 'insulation', 'atico'], n: 'Aislamiento',
      ang: [['Confort', 'La casa guarda el fresco.'], ['Ahorro', 'Dejas de pagar por aire que se escapa.'], ['Lo invisible', 'Lo que no ves en el ático.']],
      tags: ['ático', 'oculto', 'ahorro', 'casa', 'hogar', 'prevención'], cat: ['Hogar y familia', 'Dinero y valor', 'Prevención'] },
    { k: ['pintura', 'pintar', 'painting', 'remodelacion', 'construccion', 'contratista', 'garage', 'garaje', 'cerca', 'piso', 'pisos', 'baranda', 'barandas', 'vidrio'], n: 'Contratistas y hogar',
      ang: [['Orgullo', 'La casa que siempre quisiste mostrar.'], ['Calidad', 'Trabajo bien hecho, una sola vez.'], ['Confianza', 'Sin sustos ni sobrecostos.']],
      tags: ['casa', 'hogar', 'calidad', 'trabajo bien hecho', 'contratista', 'construcción', 'remodelación', 'garantía', 'oficio'], cat: ['Hogar y familia', 'Éxito y esfuerzo', 'Dinero y valor'] },
    { k: ['salon', 'cabello', 'pelo', 'keratina', 'corte', 'tinte', 'balayage', 'unas', 'peluqueria', 'belleza', 'maquillaje', 'cejas', 'pestanas'], n: 'Salón y belleza',
      ang: [['Amor propio', 'Volver a reconocerte en el espejo.'], ['Transformación', 'Entrar de una forma, salir de otra.'], ['Tiempo para ti', 'Una hora que es solo tuya.'], ['Mirada ajena', 'Que te pregunten qué te hiciste.']],
      tags: ['belleza', 'salón', 'espejo', 'autoestima', 'imagen', 'primera impresión', 'cuidado personal', 'autocuidado'], cat: ['Belleza', 'Amor propio'] },
    { k: ['postoperatorio', 'postoperatorios', 'postop', 'postquirurgico', 'lipo', 'liposuccion', 'lipoescultura', 'bbl', 'abdominoplastia', 'cirugia', 'drenaje', 'linfatico', 'fibrosis', 'operada', 'operacion', 'lipolaser'], n: 'Postoperatorio', p: 2,
      ang: [['Proteger la inversión', 'Pagaste la cirugía; el resultado se termina de decidir en la recuperación.'], ['El resultado soñado', 'Que el cuerpo se vea como te lo prometiste en el quirófano.'], ['Miedo a la fibrosis', 'Bultos, endurecimiento, irregularidades que nadie quiere ver.'], ['Recuperarte antes', 'Menos inflamación, menos dolor, volver a tu vida.'], ['Manos que saben', 'No cualquiera sabe qué tocar después de una cirugía.'], ['Acompañamiento', 'No estás sola en la parte más incómoda del proceso.']],
      tags: ['postoperatorio', 'recuperación', 'cirugía', 'cuerpo', 'paciencia', 'proceso', 'dolor', 'resultado', 'inversión', 'fibrosis', 'cuidado', 'confianza', 'constancia', 'autocuidado', 'calidad'], cat: ['Amor propio', 'Prevención', 'Belleza', 'Coraje'] },
    { k: ['spa', 'estetica', 'masaje', 'facial', 'lipo', 'postoperatorio', 'botox', 'medspa', 'piel', 'antiedad', 'laser', 'depilacion'], n: 'Spa y estética',
      ang: [['Autocuidado', 'Cuidarte también es cuidar a los tuyos.'], ['Renovación', 'Sentirte nueva.'], ['Juventud', 'El tiempo, de tu lado.'], ['Confianza', 'Manos que saben lo que hacen.']],
      tags: ['spa', 'estética', 'autocuidado', 'belleza', 'juventud', 'antiedad', 'piel', 'cuidado personal', 'autoestima'], cat: ['Belleza', 'Amor propio', 'Tiempo'] },
    { k: ['seguro', 'seguros', 'iul', 'vida', 'poliza', 'insurance', 'retiro', 'legado', 'herencia'], n: 'Seguros y legado',
      ang: [['Legado', 'Lo que queda cuando ya no estés.'], ['Familia', 'Que tus hijos no tengan que vender la casa.'], ['Prevención', 'Nadie planea el accidente.'], ['Paz', 'Dormir sabiendo que están protegidos.']],
      tags: ['legado', 'seguro de vida', 'familia', 'hijos', 'padres', 'prevención', 'muerte', 'finitud', 'herencia', 'seguro'], cat: ['Hogar y familia', 'Prevención', 'Tiempo'] },
    { k: ['restaurante', 'comida', 'arepa', 'arepas', 'tacos', 'carnitas', 'pizza', 'postre', 'brasa', 'parrilla', 'cafe', 'menu', 'antojo'], n: 'Restaurantes',
      ang: [['Placer', 'El antojo que ya no puedes resistir.'], ['Familia', 'La mesa donde todos se juntan.'], ['Nostalgia', 'El sabor de casa.'], ['Celebración', 'Cualquier día es buen motivo.']],
      tags: ['comida', 'restaurante', 'tentación', 'antojo', 'postre', 'familia', 'placer'], cat: ['Placer', 'Hogar y familia', 'Nostalgia', 'Humor e ironía'] },
    { k: ['subasta', 'subastas', 'copart', 'iaai', 'salvage', 'salvamento', 'broker', 'pujar', 'puja'], n: 'Autos en subasta', p: 2, contexto: 'El cliente es un broker: ayuda a personas sin licencia de dealer a comprar en las grandes subastas de autos (Copart, IAAI), pujando por ellas con su licencia. Su público principal son latinos en EE. UU.',
      ang: [['Precio final claro', 'Lo que ves es lo que pagas: sin tarifas escondidas.'], ['Broker de confianza', 'Pujamos con nuestra licencia por ti, en español.'], ['El carro tal cual', 'Historial, señales de inundación y video antes de pujar.'], ['Papeles en regla', 'Que el título pase a tu nombre, sin sorpresas.'], ['Adiós intereses del dealer', 'Paga el carro, no 72 meses de intereses.'], ['Primera vez sin miedo', 'Te guiamos paso a paso aunque nunca hayas pujado.']],
      tags: ['subasta', 'copart', 'tarifas', 'título', 'inundado', 'dealer', 'intereses', 'confianza', 'primera vez', 'ahorro', 'broker', 'autos en subasta'], cat: ['Dinero y valor', 'Prevención', 'Verdad'] },
    { k: ['carro', 'carros', 'auto', 'autos', 'subasta', 'mecanico', 'taller', 'vehiculo', 'troca'], n: 'Autos',
      ang: [['Libertad', 'Ir a donde quieras.'], ['Logro', 'Las llaves que te ganaste.'], ['Confianza', 'Que no te dejen botado.']],
      tags: ['libertad', 'logro', 'éxito', 'decisión', 'confianza'], cat: ['Libertad', 'Éxito y esfuerzo', 'Dinero y valor'] },
    { k: ['agua', 'filtro', 'filtros', 'osmosis', 'purificador', 'garrafon', 'garrafones', 'sarro', 'cloro', 'suavizador', 'ablandador'], n: 'Filtros de agua', p: 1,
      ang: [['Clara no es limpia', 'Lo que el agua trae disuelto no se ve.'], ['Garrafones', 'Cargar, subir, pagar dos veces cada semana.'], ['Prueba en casa', 'La tetera, la regadera y los vasos ya lo muestran.'], ['Costumbre latina', 'En tu país la hervías; aquí la compras.'], ['Hijos', 'Servirles un vaso de la llave sin pensarlo.'], ['Electrodomésticos', 'El sarro daña calentadores y cafeteras.']],
      tags: ['agua', 'filtros de agua', 'garrafones', 'sarro', 'cloro', 'familia', 'oculto', 'hijos', 'migrante'], cat: ['Hogar y familia', 'Prevención', 'Verdad'] },
    { k: ['solar', 'paneles', 'energia', 'luz', 'electricidad'], n: 'Solar',
      ang: [['Independencia', 'Dejar de depender de la compañía de luz.'], ['Ahorro', 'Que la casa trabaje para ti.'], ['Futuro', 'Una decisión que sigue pagando.']],
      tags: ['ahorro', 'libertad', 'futuro', 'decisión', 'independencia'], cat: ['Dinero y valor', 'Libertad', 'Cambio'] },
    { k: ['impuestos', 'taxes', 'contador', 'contabilidad', 'cpa', 'bookkeeping', 'irs', 'notario', 'inmigracion', 'tramites'], n: 'Impuestos y trámites',
      ang: [['Tranquilidad', 'Que nadie te toque la puerta.'], ['Orden', 'Por fin los papeles en su sitio.'], ['Certeza', 'Saber exactamente cuánto y cuándo.']],
      tags: ['impuestos', 'contador', 'certeza', 'errores', 'tranquilidad', 'orden'], cat: ['Dinero y valor', 'Prevención', 'Verdad'] },
    { k: ['marketing', 'crm', 'agencia', 'anuncios', 'leads', 'ventas', 'clientes', 'negocio', 'automatizacion', 'redes', 'citas'], n: 'Marketing y negocios',
      ang: [['Palanca', 'Hacer más con lo mismo.'], ['Visibilidad', 'Si no te ven, no existes.'], ['Tiempo', 'Recuperar las horas que se te escapan.'], ['Crecimiento', 'El negocio que funciona sin ti.']],
      tags: ['marketing', 'sistemas', 'crm', 'automatización', 'palanca', 'visibilidad', 'ventas', 'negocio', 'emprender', 'productividad'], cat: ['Persuasión', 'Éxito y esfuerzo', 'Tiempo'] },
    { k: ['casarse', 'casarnos', 'matrimonio', 'boda civil', 'bodas civiles', 'peticion familiar', 'residencia', 'green card', 'ajuste de estatus', 'i-130', 'migratorio', 'inmigracion', 'casados'], n: 'Boda + inmigración', p: 3, contexto: 'El cliente ofrece un paquete en Houston: los casa (en su propio salón o donde la pareja quiera) y, en la misma mano, prepara todo el trámite de la petición familiar por matrimonio. Más barato que pagar boda y trámite por separado, rápido y con una sola persona de principio a fin. REGLAS LEGALES Y DE META: nunca prometas residencia, green card, aprobación ni fechas; nunca digas "arregla tus papeles casándote" ni nada que sugiera casarse por papeles (el fraude matrimonial es delito federal); no uses "notario", "abogado" ni "asesoría legal" salvo que el cliente lo sea; no digas que todos califican (depende de cómo entró al país y de su historial); di si el precio incluye o no las tarifas de USCIS. Habla de la pareja que ya decidió casarse y quiere hacerlo bonito, barato y con todo en orden.',
      ang: [['Todo en una sola mano', 'Del sí, acepto a la petición familiar con la misma persona.'], ['Boda bonita y económica', 'Tu familia, en español, sin pagar tres servicios.'], ['Sin vueltas', 'Licencia, ceremonia y formularios coordinados.'], ['Claridad', 'Te explicamos todo desde el primer día.'], ['Donde ustedes quieran', 'En nuestro salón o donde lo sueñen.']],
      tags: ['boda', 'matrimonio', 'inmigración', 'residencia', 'familia', 'español', 'ahorro', 'confianza', 'papeles', 'entrevista', 'amor', 'boda + inmigración'], cat: ['Amor', 'Hogar y familia', 'Confianza'] },
    { k: ['eventos', 'decoracion', 'boda', 'bodas', 'quinceanera', 'cumpleanos', 'fiesta', 'flores'], n: 'Eventos',
      ang: [['Recuerdo', 'Un día que se cuenta por años.'], ['Belleza', 'Que todo se vea como lo soñaste.'], ['Amor', 'Celebrar a los tuyos.']],
      tags: ['boda', 'aniversario', 'recuerdo', 'belleza', 'celebración', 'familia'], cat: ['Amor', 'Belleza', 'Nostalgia'] },
    { k: ['amor', 'carta', 'novia', 'novio', 'esposa', 'esposo', 'aniversario', 'enamorar', 'pareja', 'romantica', 'romantico', 'san valentin'], n: 'Carta de amor',
      ang: [['Recuerdo', 'El instante exacto en que empezó.'], ['Admiración', 'Lo que ves en esa persona que otros no ven.'], ['Promesa', 'Una imagen concreta del futuro.']],
      tags: ['romance', 'declaración', 'promesa', 'beso', 'mirada', 'aniversario', 'boda', 'para siempre', 'eternidad'], cat: ['Amor'] },
    { k: ['madre', 'mama', 'padre', 'papa', 'hijos', 'familia', 'abuela', 'abuelo'], n: 'Familia',
      ang: [['Legado', 'Lo que pasa de una generación a otra.'], ['Gratitud', 'Todo lo que te dieron sin pedir.'], ['Hogar', 'La casa donde todos vuelven.']],
      tags: ['familia', 'padres', 'hijos', 'padre', 'legado', 'hogar', 'casa', 'crianza'], cat: ['Hogar y familia', 'Nostalgia', 'Amor'] },
    { k: ['despedida', 'duelo', 'perdida', 'muerte', 'ruptura', 'tristeza'], n: 'Pérdida y despedida',
      ang: [['Nostalgia', 'Lo que no vuelve.'], ['Gratitud', 'Lo que quedó.'], ['Esperanza', 'Lo que sigue.']],
      tags: ['pérdida', 'despedida', 'olvido', 'ruptura', 'recuerdo', 'tristeza', 'legado'], cat: ['Desamor', 'Nostalgia', 'Drama', 'Esperanza'] },
    { k: ['motivacion', 'emprender', 'emprendedor', 'exito', 'disciplina', 'meta', 'metas', 'superacion'], n: 'Inspiración',
      ang: [['Primer paso', 'Empezar antes de estar listo.'], ['Resiliencia', 'El obstáculo es el camino.'], ['Responsabilidad', 'Tú construyes tu destino.']],
      tags: ['emprender', 'empezar', 'acción', 'resiliencia', 'destino', 'obstáculo', 'responsabilidad'], cat: ['Inspiración', 'Coraje', 'Éxito y esfuerzo'] }
  ];
  const USO_WORDS = { anuncio: 'anuncio', anuncios: 'anuncio', ad: 'anuncio', ads: 'anuncio', relato: 'relato', cuento: 'relato', historia: 'relato', carta: 'carta', discurso: 'discurso', brindis: 'discurso', reel: 'reel', reels: 'reel', video: 'reel', tiktok: 'reel' };

  // Qué herramientas recomendar según el uso
  const KIT = {
    anuncio: ['pas-problema-agitacion-solucion', 'bab-antes-despues-puente', 'anafora', 'correctio-no-es-x-es-y', 'antitesis', 'si-entonces-calificador', 'anadiplosis-cadena', 'razon-del-porque', 'concesion', 'el-detalle-especifico', 'las-4u-del-titular', 'pregunta-retorica'],
    relato: ['la-espina-narrativa', 'in-medias-res', 'estructura-circular', 'el-giro-final', 'la-escopeta-de-chejov', 'polisindeton', 'gradacion-climax', 'aposiopesis-frase-interrumpida'],
    carta: ['carta-de-amor-en-4-tiempos', 'anafora', 'apostrofe', 'aposiopesis-frase-interrumpida', 'gradacion-climax', 'metafora', 'litote'],
    discurso: ['anafora', 'tricolon-regla-de-tres', 'quiasmo-ab-ba', 'antitesis', 'epifora', 'hipofora-pregunta-y-respuesta', 'paradoja'],
    reel: ['bucle-abierto', 'lo-que-nadie-te-dice', 'deja-de-hacer-scroll-si', 'el-error-que-costo-caro', 'pregunta-retorica', 'correctio-no-es-x-es-y', 'las-senales', 'me-prometi-que-nunca']
  };

  // ---------- state ----------
  let DATA = [], CATS = [];
  const S = { view: 'explorar', q: '', tipo: null, uso: null, cat: null, autor: null, limit: 36 };
  let mias = store.get('gh-bib-mias', []);
  let favs = new Set(store.get('gh-bib-favs', []));

  const all = () => DATA.concat(mias);

  // ---------- search ----------
  function parseQuery(q) {
    const words = norm(q).split(/[^a-z0-9ñ]+/).filter(Boolean);
    const tokens = [], expand = { tags: new Set(), cat: new Set() }, nichos = [];
    let uso = null;
    for (const w of words) {
      if (USO_WORDS[w]) { uso = USO_WORDS[w]; continue; }
      if (STOP.has(w)) continue;
      tokens.push(w);
    }
    const qn = norm(q);
    const cand = tokens.concat(tokens.slice(0, -1).map((t, i) => t + tokens[i + 1]));
    const near = (k, t) => t === k || (k.length >= 5 && t.startsWith(k) && t.length - k.length <= 3) || (t.length >= 5 && k.startsWith(t) && k.length - t.length <= 3);
    for (const ni of NICHOS) {
      if (ni.k.some(k => (k.includes(' ') && qn.includes(k)) || cand.some(t => near(k, t)))) {
        nichos.push(ni);
        ni.tags.forEach(t => expand.tags.add(norm(t)));
        ni.cat.forEach(c => expand.cat.add(c));
      }
    }
    nichos.sort((a, b) => (b.p || 0) - (a.p || 0));
    return { tokens, expand, uso, nichos };
  }

  function hay(e) {
    if (!e._h) {
      e._h = {
        texto: norm([e.titulo, e.texto, e.original].join(' ')),
        autor: norm([e.autor, e.obra].join(' ')),
        tags: (e.tags || []).map(norm),
        cat: (e.cat || []).map(norm),
        fig: norm(e.figura),
        extra: norm([e.nota, e.plantilla, (e.ejemplos || []).map(x => x.nicho + ' ' + x.texto).join(' ')].join(' '))
      };
    }
    return e._h;
  }

  function score(e, P) {
    const h = hay(e); let s = 0, hits = 0;
    for (const t of P.tokens) {
      let ts = 0;
      if (h.autor.includes(t)) ts += 5;
      if (h.tags.some(g => g === t)) ts += 5; else if (h.tags.some(g => g.includes(t) || (t.length > 3 && t.includes(g)))) ts += 3;
      if (h.cat.some(c => c.includes(t))) ts += 4;
      if (h.fig.includes(t)) ts += 4;
      if (new RegExp('\\b' + t).test(h.texto)) ts += 3;
      if (h.extra.includes(t)) ts += 1;
      if (ts) hits++;
      s += ts;
    }
    for (const g of P.expand.tags) if (h.tags.includes(g)) s += 2; else if (h.texto.includes(g)) s += 1;
    for (const c of P.expand.cat) if ((e.cat || []).includes(c)) s += 1.5;
    if (P.uso && (e.usos || []).includes(P.uso)) s *= 1.25;
    // si hubo tokens y ninguno pegó directo, solo cuenta si la expansión del nicho es fuerte
    if (P.tokens.length && !hits && s < 3) return 0;
    return s;
  }

  function filtered() {
    let list = all();
    if (S.tipo) list = list.filter(e => e.tipo === S.tipo);
    if (S.uso) list = list.filter(e => (e.usos || []).includes(S.uso));
    if (S.cat) list = list.filter(e => (e.cat || []).includes(S.cat));
    if (S.autor) list = list.filter(e => e.autor === S.autor);
    if (S.q.trim()) {
      const P = parseQuery(S.q);
      if (P.tokens.length || P.nichos.length) {
        list = list.map(e => [e, score(e, P)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(x => x[0]);
      }
    }
    return list;
  }

  // ---------- render cards ----------
  function favBtn(e) {
    const on = favs.has(e.id);
    return el('button', { class: 'act' + (on ? ' on' : ''), type: 'button', 'aria-pressed': on, title: 'Favorita', onclick: ev => {
      if (favs.has(e.id)) favs.delete(e.id); else favs.add(e.id);
      store.set('gh-bib-favs', [...favs]);
      ev.currentTarget.classList.toggle('on'); ev.currentTarget.setAttribute('aria-pressed', favs.has(e.id));
      ev.currentTarget.lastChild.textContent = favs.has(e.id) ? 'Guardada' : 'Favorita';
      counts();
    } }, '★ ', favs.has(e.id) ? 'Guardada' : 'Favorita');
  }
  const tagChips = e => (e.tags || []).length ? el('div', { class: 'tags' }, (e.tags || []).slice(0, 6).map(t => el('button', { class: 'chip sm', type: 'button', onclick: () => searchFor(t) }, t))) : null;
  const citeText = e => [e.texto, e.autor ? '— ' + e.autor + (e.obra ? ', ' + e.obra : '') : ''].filter(Boolean).join(' ');

  function card(e) {
    const isMine = e.origen === 'mia';
    const del = isMine ? el('button', { class: 'act', type: 'button', onclick: () => { if (!confirmDel(e)) return; mias = mias.filter(m => m.id !== e.id); saveMias(); render(); } }, 'Borrar') : null;
    if (e.tipo === 'frase' || e.tipo === 'refran' || e.tipo === 'voz' || e.tipo === 'eslogan' || !e.tipo) {
      let origShown = false;
      const orig = e.original ? el('p', { class: 'orig', hidden: true }, e.original) : null;
      return el('article', { class: 'card' },
        el('div', { class: 'kind' }, el('span', { class: 'track-label' }, TIPO_LBL[e.tipo] || 'Frase', e.tipo === 'voz' ? ' · ' + (e.nicho || '') + ' · ' + ({frase_real:'Frase real',dolor:'Dolor',miedo:'Miedo',objecion:'Objeción',deseo:'Deseo',odian:'Lo que odian',palabra:'Cómo lo dicen',angulo:'Ángulo'}[e.clase] || '') : (e.tipo === 'eslogan' ? [e.figura && e.figura.length < 20 ? e.figura : '', e.pais || ''].filter(Boolean).map(x => ' · ' + x).join('') : (e.cat || []).length ? ' · ' + e.cat.slice(0, 2).join(' · ') : '')), isMine ? el('span', { class: 'mine-badge' }, e.fuente === 'kindle' ? 'Kindle' : 'Tuya') : null),
        el('p', { class: 'q' }, e.texto),
        orig,
        (e.autor || e.obra) ? el('p', { class: 'who' },
          e.autor ? el('button', { type: 'button', onclick: () => byAuthor(e.autor) }, e.autor) : null,
          e.obra ? el('span', {}, (e.autor ? ' · ' : '') + e.obra + (e.anio && !String(e.obra).includes(String(e.anio)) ? ' (' + fmtYear(e.anio) + ')' : '')) : (e.anio ? el('span', {}, ' (' + fmtYear(e.anio) + ')') : null)) : null,
        e.figura ? el('span', { class: 'fig' }, (e.tipo === 'eslogan' ? 'Recurso: ' : 'Figura: ') + e.figura) : null,
        e.peso ? el('span', { class: 'fig' }, 'Frecuencia: ' + e.peso) : null,
        e.url && /^https:\/\//.test(e.url) ? el('p', { class: 'who' }, el('a', { href: e.url, target: '_blank', rel: 'noopener' }, 'Ver fuente')) : null,
        e.nota ? el('p', { class: 'nota' }, e.nota) : null,
        tagChips(e),
        el('div', { class: 'acts' },
          el('button', { class: 'act', type: 'button', onclick: () => copy(citeText(e)) }, 'Copiar'),
          favBtn(e),
          e.original ? el('button', { class: 'act', type: 'button', onclick: ev => { origShown = !origShown; orig.hidden = !origShown; ev.currentTarget.textContent = origShown ? 'Ocultar original' : 'Ver original'; } }, 'Ver original') : null,
          del)
      );
    }
    const hook = e.tipo === 'gancho';
    return el('article', { class: 'card ' + (hook ? 'hook' : 'tool') },
      el('div', { class: 'kind' }, el('span', { class: 'track-label' }, TIPO_LBL[e.tipo])),
      el('h3', {}, e.titulo),
      !hook ? el('p', { class: 'desc' }, e.texto) : null,
      e.plantilla ? el('div', { class: 'tpl' }, el('b', {}, e.tipo === 'regla' ? 'Pregúntate' : 'Plantilla'), e.plantilla) : null,
      (e.ejemplos || []).length ? el('ul', { class: 'ex' }, e.ejemplos.map(x => el('li', {}, el('i', {}, x.nicho), x.texto))) : null,
      e.autor ? el('p', { class: 'src' }, e.autor) : null,
      el('div', { class: 'acts' },
        el('button', { class: 'act', type: 'button', onclick: () => copy(e.tipo === 'regla' ? e.titulo + ': ' + e.texto : (e.plantilla || e.texto), 'Copiado') }, e.tipo === 'regla' ? 'Copiar regla' : 'Copiar plantilla'),
        favBtn(e))
    );
  }
  const fmtYear = y => (String(y).startsWith('-') ? String(y).slice(1) + ' a. C.' : y);
  const confirmDel = e => window.confirm('¿Borrar esta frase de tu biblioteca?\n\n' + e.texto.slice(0, 120));

  function fill(grid, list, limit) {
    grid.replaceChildren(...list.slice(0, limit).map(card));
  }

  // ---------- explorar ----------
  function chips(container, items, key) {
    const lbl = container.firstElementChild;
    container.replaceChildren(lbl, el('button', { class: 'chip', type: 'button', 'aria-pressed': S[key] == null, onclick: () => { S[key] = null; S.limit = 36; render(); } }, 'Todo'),
      ...items.map(([v, t]) => el('button', { class: 'chip', type: 'button', 'aria-pressed': S[key] === v, onclick: () => { S[key] = S[key] === v ? null : v; S.limit = 36; render(); } }, t)));
  }

  function renderExplorar() {
    chips($('#fTipo'), TIPOS, 'tipo');
    chips($('#fUso'), USOS, 'uso');
    chips($('#fCat'), CATS.map(c => [c, c]), 'cat');
    const list = filtered();
    const bits = [];
    if (S.q.trim()) bits.push('“' + S.q.trim() + '”');
    if (S.autor) bits.push(S.autor);
    $('#rTitle').textContent = bits.length ? bits.join(' · ') : (S.cat || (S.tipo ? TIPOS.find(t => t[0] === S.tipo)[1] : 'Toda la biblioteca'));
    const P = S.q.trim() ? parseQuery(S.q) : null;
    const hint = P && P.nichos.length ? ' · incluye ideas de ' + P.nichos.map(n => n.n).join(', ') : '';
    $('#rCount').replaceChildren(list.length + ' resultado' + (list.length === 1 ? '' : 's') + hint,
      (S.autor || S.q) ? el('span', {}, ' · ', el('button', { class: 'linkbtn', type: 'button', onclick: clearSearch }, 'Limpiar')) : '');
    const grid = $('#grid');
    const em = S.q.trim() ? findEmo(S.q) : null;
    const ban = $('#emoBanner'); if (ban) ban.remove();
    if (em) grid.before(el('div', { class: 'banner', id: 'emoBanner' }, el('span', {}, 'Cómo decir ', el('b', {}, em.nombre), ': cuerpo, gestos, metáforas y ejemplos de autores'), el('button', { class: 'btn alt', type: 'button', onclick: () => openEmo(em.id) }, 'Ver')));
    if (!list.length) {
      grid.replaceChildren(el('div', { class: 'empty' }, el('h3', {}, 'Nada todavía'),
        el('p', {}, 'No hay frases para esa búsqueda. Prueba con una emoción (miedo, amor, nostalgia) o abre el Taller de escritura para armar un kit sobre ese tema.'),
        el('button', { class: 'btn', type: 'button', onclick: () => { $('#tTema').value = S.q; setView('taller'); buildKit(); } }, 'Llevarlo al taller')));
      $('#moreBtn').hidden = true; return;
    }
    fill(grid, list, S.limit);
    $('#moreBtn').hidden = list.length <= S.limit;
  }

  // ---------- taller ----------
  let tUso = 'anuncio';
  function renderTallerUso() {
    $('#tUso').replaceChildren(...USOS.map(([v, t]) => el('button', { class: 'chip', type: 'button', 'aria-pressed': tUso === v, onclick: () => { tUso = v; renderTallerUso(); } }, t)));
  }
  function buildKit() {
    const tema = $('#tTema').value.trim();
    const kit = $('#kit');
    if (!tema) { kit.replaceChildren(); $('#tTema').focus(); return; }
    const P = parseQuery(tema);
    if (P.uso) { tUso = P.uso; renderTallerUso(); }
    const uso = tUso;
    const byId = Object.fromEntries(all().map(e => [e.id, e]));
    const nichoNames = P.nichos.map(n => n.n);
    // 1. ángulos
    const angles = P.nichos.flatMap((n, i) => i === 0 ? n.ang : n.ang.slice(0, 2));
    // 2. herramientas: las del uso, ordenadas para que primero salgan las que tienen ejemplo del nicho
    let tools = (KIT[uso] || []).map(id => byId[id]).filter(Boolean);
    tools.sort((a, b) => hasNicho(b, nichoNames) - hasNicho(a, nichoNames));
    tools = tools.slice(0, 6);
    // 3. frases
    const frases = all().filter(e => e.tipo === 'frase' || e.tipo === 'refran' || e.tipo === 'eslogan')
      .map(e => [e, score(e, P) * ((e.usos || []).includes(uso) ? 1.3 : 1)]).filter(x => x[1] > 0)
      .sort((a, b) => b[1] - a[1]).slice(0, 9).map(x => x[0]);

    const nodes = [];
    if (nichoNames.length) nodes.push(el('p', { class: 'how' }, 'Leí tu tema como: ', el('b', {}, nichoNames.join(' + '))));
    nodes.push(el('h3', { class: 'sec' }, el('span', {}, '1'), 'Ángulos emocionales'));
    if (angles.length) nodes.push(el('div', { class: 'angles' }, angles.map(([t, d]) => el('div', { class: 'angle' }, el('b', {}, t), el('span', {}, d)))));
    else nodes.push(el('p', { class: 'how' }, 'No tengo un mapa de ángulos para ese tema todavía. Te muestro estructuras y frases por palabra clave; si quieres, pídele a Claude que agregue el nicho.'));
    nodes.push(el('h3', { class: 'sec' }, el('span', {}, '2'), 'Estructuras para ' + USOS.find(u => u[0] === uso)[1].toLowerCase()));
    nodes.push(el('div', { class: 'grid' }, tools.map(card)));
    nodes.push(el('h3', { class: 'sec' }, el('span', {}, '3'), 'Frases para inspirarte'));
    nodes.push(frases.length ? el('div', { class: 'grid' }, frases.map(card)) : el('p', { class: 'how' }, 'Ninguna frase coincide todavía. Guarda las que vayas encontrando en Mis frases.'));
    nodes.push(el('div', { class: 'kit-acts' },
      el('button', { class: 'btn alt', type: 'button', onclick: () => copy(kitPrompt(tema, uso, angles, tools, frases), 'Kit copiado: pégalo en el chat con Claude') }, 'Copiar kit como pedido para Claude'),
      el('button', { class: 'btn ghost', type: 'button', onclick: () => { S.q = tema; $('#q').value = tema; setView('explorar'); } }, 'Ver todo en la biblioteca')));
    kit.replaceChildren(...nodes);
    kit.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  const hasNicho = (e, names) => (e.ejemplos || []).some(x => names.some(n => norm(n).includes(norm(x.nicho)) || norm(x.nicho).includes(norm(n).split(' ')[0]))) ? 1 : 0;
  function kitPrompt(tema, uso, angles, tools, frases) {
    const L = [];
    L.push(`Escríbeme un ${uso} sobre: ${tema}.`);
    if (angles.length) L.push('', 'Ángulos emocionales a explorar:', ...angles.map(([t, d]) => `- ${t}: ${d}`));
    L.push('', 'Usa una o varias de estas estructuras:', ...tools.map(t => `- ${t.titulo}: ${(t.plantilla || '').replace(/\n/g, ' / ')}`));
    if (frases.length) L.push('', 'Frases de referencia (para inspirar el tono, no para copiar):', ...frases.map(f => `- "${f.texto}"${f.autor ? ' — ' + f.autor : ''}`));
    L.push('', '(Kit armado en la Biblioteca de Escritura de Gighopp)');
    return L.join('\n');
  }

  // ---------- mis frases ----------
  let aCats = new Set();
  function renderCatPick() {
    $('#aCats').replaceChildren(...CATS.map(c => el('button', { class: 'chip sm', type: 'button', 'aria-pressed': aCats.has(c), onclick: () => { aCats.has(c) ? aCats.delete(c) : aCats.add(c); renderCatPick(); } }, c)));
  }
  function saveMias() { if (!store.set('gh-bib-mias', mias)) toast('Este navegador no deja guardar. Exporta el paquete para no perderlas.'); counts(); }
  const newId = () => 'mia-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function addMia(o) {
    const key = norm(o.texto).replace(/\s+/g, ' ').trim();
    if (all().some(e => norm(e.texto).replace(/\s+/g, ' ').trim() === key)) return false;
    mias.unshift(Object.assign({ id: newId(), tipo: 'frase', origen: 'mia', cat: [], tags: [], usos: [], agregado: new Date().toISOString().slice(0, 10) }, o));
    return true;
  }
  function renderMias() {
    $('#miasCount').textContent = mias.length ? mias.length + ' guardada' + (mias.length === 1 ? '' : 's') + ' en este navegador' : 'Todavía no has guardado frases aquí.';
    fill($('#gridMias'), mias, 500);
  }
  function parseKindle(txt) {
    const out = [];
    for (const block of txt.replace(/\r/g, '').split(/^==========\s*$/m)) {
      const lines = block.split('\n').map(l => l.replace(/^﻿/, '').trim());
      while (lines.length && !lines[0]) lines.shift();
      if (lines.length < 3) continue;
      const head = lines[0], meta = lines[1];
      if (/marcador|bookmark|signet|segnalibro/i.test(meta)) continue;
      const texto = lines.slice(2).join(' ').replace(/\s+/g, ' ').trim();
      if (!texto || texto.length < 6) continue;
      let obra = head, autor = '';
      const m = head.match(/^(.*)\(([^()]*)\)\s*$/);
      if (m) { obra = m[1].trim(); autor = m[2].trim(); }
      if (/,/.test(autor) && !/ y | and /i.test(autor)) { const [ap, no] = autor.split(',').map(s => s.trim()); if (no) autor = no + ' ' + ap; }
      const esNota = /nota|note/i.test(meta) && !/subrayado|highlight|resaltado|surlignement/i.test(meta);
      out.push({ texto, autor, obra, fuente: 'kindle', tags: esNota ? ['kindle', 'nota'] : ['kindle'] });
    }
    return out;
  }
  function exportPack() {
    const pack = mias.map(({ _h, id, origen, ...rest }) => rest);
    return 'Paquete para la Biblioteca de Escritura de Gighopp (' + pack.length + ' frases). Clasifícalas (temas, etiquetas, figura, usos, nota de uso) y súbelas a la biblioteca:\n\n' + JSON.stringify(pack, null, 1);
  }

  // ---------- cómo decirlo ----------
  let EMO = [], dSel = null;
  function findEmo(q) {
    const qn = norm(q).trim(); if (!qn) return null;
    const words = qn.split(/[^a-z0-9ñ]+/).filter(w => w && !STOP.has(w) && !['estoy', 'esta', 'siento', 'tengo', 'muy', 'mucho', 'como', 'decir'].includes(w));
    let best = null, bs = 0;
    for (const e of EMO) {
      let sc = 0;
      for (const a of e.alias.map(norm)) {
        if (a.includes(' ') ? qn.includes(a) : words.includes(a)) sc = Math.max(sc, a.length + 10);
        else if (words.some(w => w.length > 4 && (a.startsWith(w) || w.startsWith(a)) && Math.abs(a.length - w.length) <= 3)) sc = Math.max(sc, a.length);
      }
      if (norm(e.nombre) === qn) sc += 50;
      if (sc > bs) { bs = sc; best = e; }
    }
    return best;
  }
  function openEmo(id) { dSel = id; setView('decir'); }
  function liCopy(t) { return el('li', {}, el('span', {}, t), el('button', { type: 'button', title: 'Copiar', onclick: () => copy(t) }, 'Copiar')); }
  function box(title, items, cls) { return items && items.length ? el('div', { class: 'emo-box ' + (cls || '') }, el('h3', {}, title), el('ul', {}, items.map(liCopy))) : null; }
  function renderDecir() {
    const mk = (sel, tipo) => { const c = $(sel); c.replaceChildren(c.firstElementChild, ...EMO.filter(e => e.tipo === tipo).map(e => el('button', { class: 'chip', type: 'button', 'aria-pressed': dSel === e.id, onclick: () => { dSel = e.id; $('#dq').value = ''; renderDecir(); $('#dOut').scrollIntoView({ behavior: 'smooth' }); } }, e.nombre))); };
    mk('#dEmo', 'emocion'); mk('#dAmb', 'ambiente');
    const out = $('#dOut');
    const e = EMO.find(x => x.id === dSel);
    if (!e) { out.replaceChildren(); return; }
    const amb = e.tipo === 'ambiente';
    const rel = all().filter(x => (x.tipo === 'frase' || x.tipo === 'refran') && (x.tags || []).some(t => e.alias.map(norm).includes(norm(t)))).slice(0, 6);
    out.replaceChildren(
      el('div', { class: 'emo-head' }, el('div', {}, el('span', { class: 'track-label' }, amb ? 'Ambiente' : 'Emoción'), el('h2', {}, e.nombre), el('p', {}, e.intro)),
        e.familia ? el('button', { class: 'btn ghost', type: 'button', onclick: () => { const f = EMO.find(x => x.nombre === e.familia); if (f) { dSel = f.id; renderDecir(); } } }, 'Emoción cercana: ' + e.familia) : null),
      el('div', { class: 'emo-grid' },
        box(amb ? 'Cómo se siente' : 'En el cuerpo', e.cuerpo),
        box(amb ? 'Detalles que lo muestran' : 'Gestos que lo delatan', e.gestos),
        box('Metáforas', e.metaforas, 'dark'),
        box('Frases para decirlo', e.frases, 'warm')),
      e.nota ? el('div', { class: 'gram' }, el('b', {}, 'Recurso de estilo'), e.nota) : null,
      e.anuncio ? el('div', { class: 'tip' }, el('b', {}, 'En un anuncio'), e.anuncio) : null,
      el('div', { class: 'result-head', style: 'margin-top:26px' }, el('h2', {}, 'Cómo lo escribieron'), el('p', {}, 'Muestra la emoción, no la nombres')),
      el('div', { class: 'grid' }, e.literatura.map(l => card({ id: 'emo-' + e.id + '-' + norm(l.texto).slice(0, 20), tipo: 'frase', texto: l.texto, autor: l.autor, obra: l.obra, original: l.original, origen: l.autor && l.autor.startsWith('Luis') ? '' : '' }))),
      rel.length ? el('div', { class: 'result-head', style: 'margin-top:10px' }, el('h2', {}, 'Más en la biblioteca'), el('p', {}, '')) : null,
      rel.length ? el('div', { class: 'grid' }, rel.map(card)) : null
    );
  }

  // ---------- favs ----------
  function renderFavs() {
    const list = all().filter(e => favs.has(e.id));
    $('#favsCount').textContent = list.length ? list.length + ' guardada' + (list.length === 1 ? '' : 's') : 'Toca ★ en cualquier tarjeta para guardarla aquí.';
    fill($('#gridFavs'), list, 500);
  }

  // ---------- views ----------
  function counts() {
    $('#nMias').textContent = mias.length;
    $('#nFavs').textContent = all().filter(e => favs.has(e.id)).length;
  }
  function setView(v) {
    S.view = v;
    document.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-selected', t.dataset.view === v));
    ['explorar', 'decir', 'taller', 'mias', 'favs'].forEach(x => { $('#v-' + x).hidden = x !== v; });
    render();
    window.scrollTo({ top: Math.min(window.scrollY, $('.bar').offsetTop), behavior: 'smooth' });
  }
  function render() {
    counts();
    if (S.view === 'explorar') renderExplorar();
    else if (S.view === 'mias') renderMias();
    else if (S.view === 'favs') renderFavs();
    else if (S.view === 'decir') renderDecir();
    syncUrl();
  }
  function searchFor(t) { S.q = t; S.autor = null; S.limit = 36; $('#q').value = t; if (S.view !== 'explorar') setView('explorar'); else render(); }
  function byAuthor(a) { S.autor = a; S.q = ''; $('#q').value = ''; S.tipo = null; S.cat = null; S.limit = 36; setView('explorar'); }
  function clearSearch() { S.q = ''; S.autor = null; $('#q').value = ''; S.limit = 36; render(); }
  function syncUrl() {
    try {
      const u = new URL(location.href);
      S.q && S.view === 'explorar' ? u.searchParams.set('q', S.q) : u.searchParams.delete('q');
      history.replaceState(null, '', u);
    } catch (e) {}
  }

  // ---------- init ----------
  function stats() {
    const n = t => DATA.filter(e => e.tipo === t).length;
    const autores = new Set(DATA.filter(e => e.autor && e.autor !== 'Refrán popular').map(e => e.autor.replace(/\s*\(idea\)/, '').replace(/\s+\d.*$/, ''))).size;
    $('#stats').replaceChildren(
      ...[[n('frase') + n('refran'), 'frases'], [n('figura'), 'figuras'], [n('estructura') + n('narrativa'), 'estructuras'], [n('gancho'), 'ganchos'], [n('eslogan'), 'eslóganes'], [n('regla'), 'reglas'], [autores, 'autores']]
        .map(([v, l]) => el('div', { class: 'stat' }, el('b', {}, String(v)), el('span', { class: 'track-label' }, l))));
  }

  function wire() {
    let deb;
    $('#q').addEventListener('input', e => { clearTimeout(deb); deb = setTimeout(() => { S.q = e.target.value; S.autor = null; S.limit = 36; if (S.view !== 'explorar') setView('explorar'); else render(); }, 160); });
    $('#searchForm').addEventListener('submit', e => { e.preventDefault(); S.q = $('#q').value; render(); $('#q').blur(); });
    $('#randomBtn').addEventListener('click', () => {
      const pool = all().filter(e => e.tipo === 'frase' || e.tipo === 'refran');
      const pick = pool[Math.floor(Math.random() * pool.length)];
      S.q = ''; $('#q').value = ''; S.tipo = null; S.cat = null; S.uso = null; S.autor = null;
      if (S.view !== 'explorar') setView('explorar');
      $('#rTitle').textContent = 'Frase al azar'; $('#rCount').replaceChildren(el('button', { class: 'linkbtn', type: 'button', onclick: () => $('#randomBtn').click() }, 'Otra'), ' · ', el('button', { class: 'linkbtn', type: 'button', onclick: clearSearch }, 'Ver toda la biblioteca'));
      $('#grid').replaceChildren(card(pick)); $('#moreBtn').hidden = true;
    });
    document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => setView(t.dataset.view)));
    $('#dq').addEventListener('input', e => { const f = findEmo(e.target.value); if (f && f.id !== dSel) { dSel = f.id; renderDecir(); } });
    $('#moreBtn').addEventListener('click', () => { S.limit += 36; render(); });
    $('#tallerForm').addEventListener('submit', e => { e.preventDefault(); buildKit(); });
    $('#addForm').addEventListener('submit', e => {
      e.preventDefault();
      const texto = $('#aTexto').value.trim(); if (!texto) return;
      const ok = addMia({ texto, autor: $('#aAutor').value.trim(), obra: $('#aObra').value.trim(), cat: [...aCats],
        tags: $('#aTags').value.split(',').map(s => s.trim()).filter(Boolean), nota: $('#aNota').value.trim() });
      if (!ok) { toast('Esa frase ya está en la biblioteca'); return; }
      saveMias(); e.target.reset(); aCats = new Set(); renderCatPick(); renderMias(); toast('Guardada en tu biblioteca');
    });
    $('#kindleFile').addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      const txt = await f.text();
      const found = parseKindle(txt);
      let n = 0; found.reverse().forEach(o => { if (addMia(o)) n++; });
      saveMias(); renderMias();
      $('#kindleMsg').textContent = found.length ? `Encontré ${found.length} subrayados; ${n} nuevos agregados (${found.length - n} ya estaban).` : 'No encontré subrayados en ese archivo. ¿Es el My Clippings.txt del Kindle?';
      e.target.value = '';
    });
    $('#exportBtn').addEventListener('click', () => mias.length ? copy(exportPack(), 'Paquete copiado: pégalo en el chat con Claude') : toast('Primero guarda alguna frase'));
    $('#dlBtn').addEventListener('click', () => {
      if (!mias.length) return toast('Primero guarda alguna frase');
      const blob = new Blob([JSON.stringify(mias.map(({ _h, ...r }) => r), null, 1)], { type: 'application/json' });
      const a = el('a', { href: URL.createObjectURL(blob), download: 'mis-frases-biblioteca-gighopp.json' }); document.body.append(a); a.click(); a.remove();
    });
  }

  Promise.all([fetch('data/biblioteca.json', { cache: 'no-cache' }).then(r => r.json()), fetch('data/emociones.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({ emociones: [] }))]).then(([j, em]) => {
    DATA = j.entradas; CATS = j.categorias; EMO = em.emociones || [];
    const qs = new URLSearchParams(location.search).get('q');
    if (qs) { S.q = qs; $('#q').value = qs; }
    stats(); renderTallerUso(); renderCatPick(); wire(); render();
  }).catch(() => { $('#grid').replaceChildren(el('div', { class: 'empty' }, el('h3', {}, 'No cargó la biblioteca'), el('p', {}, 'Recarga la página.'))); });
})();
