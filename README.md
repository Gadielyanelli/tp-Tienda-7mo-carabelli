# Lavadero GLY

Sistema web de gestión básica para un lavadero de vehículos. Permite consultar y administrar servicios y productos, preparar una venta, calcular los importes y generar un ticket imprimible.

**Proyecto escolar:** Diseño e Implementación de Sitios Web · 7mo 5ta<br>
**Institución:** EET N°1 Coronel Brandsen<br>
**Estudiante:** [Nombre y Apellido]

## Capturas de pantalla

### Catálogo, inventario y carrito

La pantalla principal reúne el formulario para agregar servicios o productos, el catálogo disponible y el resumen del carrito.

![Pantalla principal de Lavadero GLY: inventario, catálogo y carrito](capturas/lavadero-gly-inventario.png)

### Venta confirmada y ticket

Al confirmar una venta se actualiza la disponibilidad y se muestra el ticket con los datos del cliente, el detalle y los importes. El botón permite imprimirlo.

![Ticket de una venta de Lavadero GLY](capturas/lavadero-gly-ticket.png)

## Descripción

La aplicación está pensada para registrar operaciones sencillas de Lavadero GLY. Incluye un catálogo de ejemplo con lavados, limpieza interior, tratamientos para el vehículo y productos complementarios. Los nombres, precios, existencias y categorías pueden actualizarse desde el formulario.

Se desarrolló con HTML, CSS y JavaScript. Para usarla, alcanza con abrir `index.html` en un navegador actualizado: no necesita servidor ni PHP. El inventario y el historial de ventas se guardan en el almacenamiento local (`localStorage`) del navegador.

## Funcionalidades

- Catálogo inicial de servicios y productos de cuidado vehicular.
- Registro de artículos con código, nombre, categoría, marca o línea, precio y disponibilidad.
- Suma de unidades y actualización del precio cuando se registra un código que ya existe.
- Búsqueda por código, nombre, marca o categoría.
- Carrito con cantidades, importes parciales y opción para quitar artículos o vaciar la venta.
- Control para impedir agregar o vender más unidades que las disponibles.
- Cálculo de subtotal, ajuste según el medio de pago, IVA del 21% y total.
- Descuento del 10% en efectivo y del 5% por transferencia. El pago con tarjeta de crédito aplica un recargo del 15%; débito no aplica ajuste.
- Ticket en pantalla con número, fecha, cliente o vehículo, forma de pago y detalle de la venta.
- Impresión del ticket mediante el diálogo de impresión del navegador.
- Persistencia del inventario y del historial de ventas en el navegador.
- Diseño adaptable a pantallas de escritorio y celulares, con estilos preparados para imprimir el ticket.

## Archivos del proyecto

| Archivo o carpeta | Contenido |
|---|---|
| `index.html` | Estructura de la página, formulario, tablas, controles de venta y ticket. |
| `estilos.css` | Colores, disposición, estilos responsive y formato de impresión. |
| `main.js` | Catálogo inicial, validaciones, búsqueda, carrito, cálculos, persistencia e impresión. |
| `capturas/` | Imágenes incluidas en esta documentación. |
| `README.md` | Descripción, guía de uso y documentación del proyecto. |

## Cómo iniciar

1. Descargá o copiá la carpeta del proyecto completa, incluyendo la carpeta `capturas`.
2. Abrí `index.html` con un navegador actualizado, como Chrome, Edge o Firefox.
3. El catálogo inicial aparecerá automáticamente. No hace falta instalar dependencias ni iniciar un servidor.

## Guía de uso

### Registrar o actualizar un artículo

1. Completá el código, el nombre, la categoría, la marca o línea, el precio y la disponibilidad.
2. Presioná **Guardar / sumar stock**.
3. Si el código ya existe, se incrementa su disponibilidad y se actualizan sus datos y precio. Si es nuevo, aparece como una fila nueva en el catálogo.
4. Usá el campo de búsqueda para filtrar los resultados por texto.

Todos los campos del formulario son obligatorios. El precio debe ser mayor que cero y la disponibilidad debe ser un número entero positivo.

### Preparar una venta

1. Presioná **+ Agregar** junto a cada servicio o producto que quieras cobrar.
2. El carrito muestra el nombre, la cantidad, el precio unitario y el subtotal de cada fila.
3. Para quitar una fila, presioná **×**. Para descartar la venta completa, usá **Vaciar carrito**.
4. Ingresá el nombre del cliente o una referencia del vehículo. Si se deja vacío, el ticket usa “Consumidor final”.
5. Seleccioná la forma de pago. El sistema actualiza los importes cuando cambia la selección.
6. Presioná **Confirmar venta y generar ticket**. Se valida el stock, se descuenta la cantidad vendida, se registra la venta y aparece el ticket.
7. Presioná **Imprimir ticket** para abrir la vista de impresión del navegador.

## Cálculo de importes

El sistema usa el precio de cada artículo multiplicado por la cantidad vendida para obtener el subtotal. Luego aplica el ajuste del medio de pago y calcula el IVA.

1. **Subtotal:** suma de los importes de todas las filas del carrito.
2. **Ajuste:** efectivo `−10%`, transferencia `−5%`, débito `0%` o crédito `+15%`.
3. **Base para IVA:** subtotal más el ajuste correspondiente.
4. **IVA:** 21% de la base para IVA.
5. **Total final:** base para IVA más el importe de IVA.

Por ejemplo, para un subtotal de `$10.000` con pago en efectivo, el descuento es `$1.000`; el IVA se calcula sobre `$9.000` y el total queda en `$10.890`.

## Datos guardados

El catálogo se guarda con la clave `lavadero_gly_stock_v1` y las ventas con `lavadero_gly_ventas_v1` en el `localStorage` del navegador. Esto permite cerrar y volver a abrir la página en el mismo navegador sin perder esos datos. El almacenamiento es local a ese navegador y dispositivo; no sincroniza información con otros equipos.

El catálogo contiene valores de ejemplo para presentar el funcionamiento. Se pueden modificar desde la página. Si querés empezar nuevamente con el catálogo inicial, podés borrar los datos locales del navegador para este proyecto.

## Tecnologías utilizadas

- **HTML5:** estructura y formularios.
- **CSS3:** diseño, tablas, adaptación a pantallas chicas y estilos de impresión.
- **JavaScript:** validación, eventos, búsqueda, carrito, cálculo de totales y guardado de datos.
- **LocalStorage:** almacenamiento del catálogo y las ventas en el navegador.

## Dificultades

_Completar con las dificultades que surgieron durante el desarrollo y cómo se resolvieron._

**Estudiante:** [Nombre y Apellido]

## Aprendizajes

_Completar con los conceptos y herramientas aprendidos durante el proyecto._

**Estudiante:** [Nombre y Apellido]

## Posibles mejoras

- Agregar una pantalla para consultar y filtrar ventas anteriores.
- Permitir exportar el historial para crear una copia de respaldo.
- Incorporar diferentes tipos de vehículo y tarifas asociadas.
- Añadir campos para observaciones del servicio y estado del vehículo.
