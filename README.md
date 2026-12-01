# Portal JGL Apps

Sitio estático (HTML, CSS y un script pequeño), sin dependencias ni paso de compilación.

- `index.html`: textos, precios y enlaces
- `assets/css/styles.css`: estilo (colores claros y oscuros al principio)
- `assets/js/main.js`: menú, modo oscuro, galerías, dock, buscador y animaciones
- `assets/img/`: íconos y capturas
- `brand/`: ícono de JGL Apps

## Idioma y color

- **Idioma:** al abrir, usa el primer idioma del sistema (el que informa el navegador) que sea español o inglés; con
  cualquier otro, inglés. El español está en `index.html` y su traducción en `assets/js/i18n.js`, donde la clave es
  el texto en español: si cambias un texto, cambia también su clave. Las capturas en inglés se indican con `data-en`.
- **Color:** sigue el modo claro u oscuro del sistema. Los colores de ambas versiones están al principio del CSS.
- **Botones** (arriba a la derecha; en pantallas angostas el menú de dos rayas queda a la izquierda): la elección se recuerda. Si eliges lo mismo que tiene el sistema, se borra la
  preferencia y la página vuelve a seguirlo.
- Sin JavaScript, la página se ve en español y el color sigue al sistema.

## Ícono

| Archivo | Uso |
|---|---|
| `brand/jgl-icon.svg` / `jgl-icon-1024.png` | Con forma y fondo transparente: web, redes, documentos |
| `brand/jgl-icon-square.svg` / `jgl-icon-square-1024.png` | Cuadrado sin transparencia: App Store e iOS aplican su máscara |

Concepto: monograma «JGL» de trazo redondeado. El fondo va del azul marino de J Clipboard y J Garage al
violeta de jplus2; la barra de la G lleva el acento naranja-rosa de jplus2.

Los SVG se generan con `python3 brand/make_icon.py`. Los PNG se exportaron aparte: si cambias el diseño,
vuelve a exportarlos y actualiza las copias de `assets/img/`.

## Publicar y ver

El sitio está en <https://jglapps.com> y se sirve con GitHub Pages desde la rama `main` de este repositorio.
El archivo `CNAME` indica el dominio; el DNS se administra en Squarespace. Para publicar un cambio:

```bash
git add -A && git commit -m "Describe el cambio" && git push
```

El sitio se actualiza en uno o dos minutos. El repositorio es público: no guardes aquí claves ni datos privados.

Para verlo en tu Mac, ejecuta en esta carpeta `python3 -m http.server 8080` y abre http://localhost:8080.

## Añadir o actualizar una app

Cada app tiene un solo ícono y una sola tarjeta en el catálogo. Cada versión es una línea dentro de la
tarjeta (`data-os` y `data-now`); `data-keys` son las palabras del buscador. Actualiza también la sección
de la app, las preguntas frecuentes, el pie y la fecha de disponibilidad.
