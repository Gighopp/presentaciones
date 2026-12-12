# Biblioteca de Escritura · Gighopp

Página: https://presentaciones.gighoppmarketing.com/biblioteca/

- `data/biblioteca.json` — la biblioteca permanente (fuente de verdad: editar este archivo directamente). Cada entrada: `id, tipo (frase|refran|figura|estructura|narrativa|gancho), texto, autor?, obra?, anio?, original?, cat[], tags[], usos[] (anuncio|relato|carta|discurso|reel), figura?, nota?, titulo? (figuras/estructuras), plantilla?, ejemplos[{nicho,texto}], origen`.
- Categorías válidas: lista `categorias` del mismo JSON.
- Para agregar frases que Luis manda por chat o desde "Mis frases" (paquete JSON) o Kindle: clasificarlas (cat, tags, figura, usos, nota de uso), dar un `id` único en kebab-case, `origen: "luis"` y añadirlas a `entradas`.
- Solo citas de dominio público, refranes, traducciones propias (marcadas "Traducción de Gighopp") o frases muy cortas; las ideas de libros modernos van parafraseadas y marcadas "(idea)".
- Los nichos del buscador y del taller están en `app.js` (`NICHOS`); agregar uno nuevo cuando llegue un cliente de otro rubro.
- `data/emociones.json` — sección "Cómo decirlo": emociones y ambientes (alias para el buscador, cuerpo/sensaciones, gestos/detalles, metáforas, frases, literatura de dominio público + líneas de los relatos de Luis, consejo para anuncios, nota de estilo).
- Generador con IA (titulares, ganchos, copys, pulir): artifact de Claude https://claude.ai/artifact/EHySifWG6EtsgAyd2aRN2K — lleva una copia de biblioteca.json, emociones.json y nichos.json; republicarlo con los archivos actualizados cuando la biblioteca crezca.
