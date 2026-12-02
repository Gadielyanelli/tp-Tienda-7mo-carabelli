# Tienda El Ahorro — Sistema básico de ventas

**Trabajo práctico:** Diseño e Implementación de Sitios Web · 7mo 5ta  
**Institución:** EET N°1 Coronel Brandsen  
**Estudiante:** [Nombre y Apellido]

## Descripción

Aplicación web sencilla para registrar productos y gestionar ventas de un comercio familiar. Está hecha con HTML, CSS y JavaScript, y funciona abriendo el archivo `index.html` en un navegador, sin servidor ni PHP. El inventario y el historial de ventas se guardan en el almacenamiento local del navegador.

## Funcionalidades

- Alta de productos con nombre, precio, stock, categoría y referencia opcional.
- Catálogo con precios, stock disponible y acceso para agregar al carrito.
- Carrito editable: permite cambiar cantidades y quitar productos, respetando el stock.
- Cálculo en vivo de subtotal, descuentos, base imponible, IVA del 21% y total.
- Descuentos acumulables: 10% por pago al contado, 15% para compras mayores a $50.000 y 5% por cliente frecuente, con un límite total del 20%.
- Confirmación de venta y ticket en pantalla con fecha, hora, detalle y totales.
- Impresión del ticket y comienzo de una nueva venta.
- Persistencia del inventario y del historial de ventas con `localStorage`.
- Diseño adaptable a escritorio y celular.

## Archivos

- `index.html`: estructura, formulario, catálogo, carrito, totales y ticket.
- `styles.css`: diseño visual adaptable y estilos de impresión.
- `app.js`: validaciones, cálculos, eventos, ventas y guardado local.

## Instrucciones de uso

1. Descargá o descomprimí la carpeta completa del proyecto.
2. Abrí `index.html` directamente con un navegador actualizado.
3. En **Registrar productos**, cargá nombre, precio, stock y categoría; la referencia es opcional.
4. Presioná **Agregar producto**. En la tabla del catálogo, presioná **Agregar** en los artículos que quieras vender.
5. Cambiá cantidades desde el carrito o quitá líneas. Marcá las opciones de pago al contado o cliente frecuente si corresponden.
6. Revisá el subtotal, el descuento, el IVA y el total final; luego presioná **Finalizar venta**.
7. Consultá el ticket, elegí **Imprimir ticket** si necesitás una copia y presioná **Nueva venta** para continuar.

Los datos quedan en el almacenamiento local de ese navegador y dispositivo. Para conservarlos, no borres los datos del sitio/navegador. El historial se guarda para consulta y respaldo del funcionamiento; la interfaz presenta el ticket de la venta recién finalizada.

## Capturas

Agregar aquí capturas de pantalla del proyecto:

- Pantalla de registro de productos: _[pegar captura aquí]_
- Carrito y totales: _[pegar captura aquí]_
- Ticket de venta: _[pegar captura aquí]_

## Dificultades

_Completar con las dificultades encontradas durante el desarrollo._

**Estudiante:** [Nombre y Apellido]

## Aprendizajes

_Completar con los conceptos y herramientas aprendidos en el proyecto._

**Estudiante:** [Nombre y Apellido]

## Verificación de la rúbrica

| Ítem | Verificación | Dónde se cumple |
|---|---|---|
| Variables | Sí: más de 10 declaraciones con `let` y más de 5 con `const`. | `app.js`: datos, referencias, cálculos y configuración. |
| Operadores | Sí: aritméticos, relacionales y lógicos. | Cálculos de importes, límites, stock y validaciones en `app.js`. |
| Condicionales | Sí: `if`, `else if` y `else`. | Validación del formulario, descuentos y stock en `app.js`. |
| Bucles | Sí: `for` y `forEach`. | Renderizado de productos y recorrido del carrito/ticket en `app.js`. |
| Funciones | Sí: incluye `agregarProducto`, `agregarAlCarrito`, `calcularTotales`, `mostrarCarrito` y `finalizarVenta`. | `app.js`. |
| Arrays y objetos | Sí: arrays `productos`, `carrito`, `historialVentas` y objetos `producto`, `ticket`, `configuracion`. | `app.js`. |
| DOM y eventos | Sí: lee y actualiza elementos HTML y registra listeners. | `app.js` con `getElementById`, creación de filas y `addEventListener`. |
| Validación | Sí: campos obligatorios, precio inválido/negativo, stock y carrito vacío. | `agregarProducto`, `agregarAlCarrito` y `finalizarVenta` en `app.js`. |
| HTML/CSS | Sí: HTML5, cuatro secciones, formulario de cinco campos, IDs únicos, header/footer, responsive, animación e impresión. | `index.html` y `styles.css`. |
| Comentarios | Sí: comentarios en español identifican y explican los requisitos. | `index.html`, `styles.css` y `app.js`. |
| Funcionalidad completa | Sí: inventario, carrito, cálculos, descuentos, venta, ticket, impresión y guardado local. | `index.html`, `styles.css` y `app.js`. |

## Explicación oral en 10 líneas

1. El sistema está hecho con HTML, CSS y JavaScript, así que se abre directamente desde `index.html`.
2. El formulario registra nombre, precio, stock y categoría, y también permite agregar una referencia.
3. JavaScript valida los datos para evitar campos obligatorios vacíos, precios inválidos y stock incorrecto.
4. Cada producto válido se agrega al catálogo y se guarda en el almacenamiento local del navegador.
5. Desde el catálogo se puede agregar un artículo al carrito si tiene stock disponible.
6. En el carrito puedo cambiar la cantidad o quitar artículos, siempre respetando el stock.
7. El sistema calcula el subtotal y suma los descuentos elegibles, con un máximo de 20%.
8. Después aplica el IVA del 21% sobre el importe que queda tras el descuento.
9. Al finalizar, descuenta las unidades vendidas, registra la venta y muestra el ticket con fecha y detalle.
10. El ticket se puede imprimir y luego se puede iniciar otra venta; los datos quedan guardados en el navegador.
