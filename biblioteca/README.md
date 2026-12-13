# Biblioteca de Escritura · Gighopp

Página: https://presentaciones.gighoppmarketing.com/biblioteca/

- `data/biblioteca.json` — la biblioteca permanente (fuente de verdad: editar este archivo directamente). Cada entrada: `id, tipo (frase|refran|figura|estructura|narrativa|gancho), texto, autor?, obra?, anio?, original?, cat[], tags[], usos[] (anuncio|relato|carta|discurso|reel), figura?, nota?, titulo? (figuras/estructuras), plantilla?, ejemplos[{nicho,texto}], origen`.
- Categorías válidas: lista `categorias` del mismo JSON.
- Para agregar frases que Luis manda por chat o desde "Mis frases" (paquete JSON) o Kindle: clasificarlas (cat, tags, figura, usos, nota de uso), dar un `id` único en kebab-case, `origen: "luis"` y añadirlas a `entradas`.
- Solo citas de dominio público, refranes, traducciones propias (marcadas "Traducción de Gighopp") o frases muy cortas; las ideas de libros modernos van parafraseadas y marcadas "(idea)".
- Los nichos del buscador y del taller están en `app.js` (`NICHOS`); agregar uno nuevo cuando llegue un cliente de otro rubro.
- `data/emociones.json` — sección "Cómo decirlo": emociones y ambientes (alias para el buscador, cuerpo/sensaciones, gestos/detalles, metáforas, frases, literatura de dominio público + líneas de los relatos de Luis, consejo para anuncios, nota de estilo).
- Generador con IA (titulares, ganchos, copys, pulir; brief + reglas de los clásicos + rúbrica de 14 puntos en dos pasadas): artifact https://claude.ai/artifact/EHySifWG6EtsgAyd2aRN2K — lleva copia de biblioteca.json, emociones.json y nichos.json; republicarlo cuando la biblioteca crezca. Tipo "regla" = reglas de los clásicos (campo fase: investigación, titular, gancho, cuerpo, oferta, prueba, objeción, cta, edición; plantilla = pregunta de control). Tipo "ganador" = anuncios ganadores de clientes (el generador ya los usa).
- Tipo "voz" = Voz del cliente: investigación por nicho en reseñas y foros (campos: clase frase_real|dolor|miedo|objecion|deseo|odian|palabra|angulo, nicho, peso, obra=fuente, url). Primer paquete: Autos en subasta (dic 2026). El generador carga el paquete del nicho detectado y el campo contexto del nicho en NICHOS.
