"use strict";

// REQUISITO: configuración del sistema y datos persistentes guardados en localStorage.
const configuracion = {
  claveProductos: "tiendaElAhorro_productos_v1",
  claveVentas: "tiendaElAhorro_ventas_v1",
  iva: 0.21,
  descuentoContado: 10,
  descuentoCompraGrande: 15,
  descuentoFrecuente: 5,
  descuentoMaximo: 20,
  limiteCompraGrande: 50000
};

// REQUISITO: arrays principales usados para administrar productos y carrito.
let productos = cargarDatos(configuracion.claveProductos, []);
let carrito = [];
let historialVentas = cargarDatos(configuracion.claveVentas, []);
let ultimoTicket = null;
let siguienteIdProducto = Date.now();

// REQUISITO: referencias al DOM para mostrar resultados y escuchar acciones.
const formularioProducto = document.getElementById("formulario-producto");
const listaProductos = document.getElementById("lista-productos");
const listaCarrito = document.getElementById("lista-carrito");
const mensajeProductos = document.getElementById("mensaje-productos");
const mensajeVenta = document.getElementById("mensaje-venta");
const casillaContado = document.getElementById("pago-contado");
const casillaFrecuente = document.getElementById("cliente-frecuente");
const botonFinalizar = document.getElementById("boton-finalizar");
const botonImprimir = document.getElementById("boton-imprimir");
const botonNuevaVenta = document.getElementById("boton-nueva-venta");
const moneda = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// REQUISITO: carga segura de los arrays guardados; ante datos inválidos usa el valor inicial.
function cargarDatos(clave, valorInicial) {
  try {
    const datosGuardados = localStorage.getItem(clave);
    if (datosGuardados === null) return valorInicial;
    const datosParseados = JSON.parse(datosGuardados);
    return Array.isArray(datosParseados) ? datosParseados : valorInicial;
  } catch (error) {
    console.warn("No se pudieron leer los datos guardados:", error);
    return valorInicial;
  }
}

function guardarDatos() {
  try {
    localStorage.setItem(configuracion.claveProductos, JSON.stringify(productos));
    localStorage.setItem(configuracion.claveVentas, JSON.stringify(historialVentas));
  } catch (error) {
    mostrarMensaje(mensajeVenta, "No se pudo guardar en este navegador. Revisá el espacio disponible.", "error");
    console.error("No se pudieron guardar los datos:", error);
  }
}

function formatearMoneda(importe) {
  return `$ ${moneda.format(importe)}`;
}

function escaparHTML(valor) {
  return String(valor).replace(/[&<>"']/g, function (caracter) {
    const entidades = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return entidades[caracter];
  });
}

function mostrarMensaje(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className = `notice notice-${tipo}`;
  elemento.hidden = false;
}

function ocultarMensaje(elemento) {
  elemento.hidden = true;
  elemento.textContent = "";
}

// REQUISITO: función agregarProducto con validación de campos, precio y stock.
function agregarProducto(evento) {
  evento.preventDefault();
  const nombre = document.getElementById("nombre-producto").value.trim();
  const precioIngresado = document.getElementById("precio-producto").value;
  const stockIngresado = document.getElementById("stock-producto").value;
  const categoria = document.getElementById("categoria-producto").value;
  const codigo = document.getElementById("codigo-producto").value.trim();
  const precio = Number(precioIngresado);
  const stock = Number(stockIngresado);

  if (nombre === "" || precioIngresado === "" || stockIngresado === "" || categoria === "") {
    mostrarMensaje(mensajeProductos, "Completá nombre, precio, stock y categoría antes de agregar.", "error");
  } else if (!Number.isFinite(precio) || precio < 0) {
    mostrarMensaje(mensajeProductos, "El precio no puede ser negativo y debe ser un número válido.", "error");
  } else if (precio === 0) {
    mostrarMensaje(mensajeProductos, "El precio debe ser mayor que cero.", "error");
  } else if (!Number.isInteger(stock) || stock < 0) {
    mostrarMensaje(mensajeProductos, "El stock debe ser un número entero igual o mayor que cero.", "error");
  } else {
    // REQUISITO: objeto producto con propiedades descriptivas.
    const producto = { id: siguienteIdProducto++, nombre, precio, stock, categoria, codigo };
    productos.push(producto);
    guardarDatos();
    formularioProducto.reset();
    mostrarProductos();
    mostrarMensaje(mensajeProductos, `Producto "${nombre}" agregado al inventario.`, "success");
  }
}

// REQUISITO: switch para asignar una marca visual según la categoría del producto.
function obtenerClaseCategoria(categoria) {
  switch (categoria) {
    case "Almacén": return "almacen";
    case "Bebidas": return "bebidas";
    case "Limpieza": return "limpieza";
    case "Perfumería": return "perfumeria";
    default: return "otros";
  }
}

function mostrarProductos() {
  listaProductos.innerHTML = "";
  if (productos.length === 0) {
    listaProductos.innerHTML = '<tr><td colspan="5" class="table-empty">No hay productos registrados todavía.</td></tr>';
    return;
  }
  // REQUISITO: for para recorrer productos y construir sus filas en la tabla.
  for (let indice = 0; indice < productos.length; indice += 1) {
    const producto = productos[indice];
    const fila = document.createElement("tr");
    const stockClase = producto.stock <= 3 ? "stock-low" : "";
    fila.innerHTML = `<td><span class="product-title">${escaparHTML(producto.nombre)}</span><span class="product-code">${producto.codigo ? `Ref. ${escaparHTML(producto.codigo)}` : "Sin referencia"}</span></td>
      <td><span class="category-tag ${obtenerClaseCategoria(producto.categoria)}">${escaparHTML(producto.categoria)}</span></td>
      <td>${formatearMoneda(Number(producto.precio))}</td><td class="${stockClase}">${Number(producto.stock)}</td>
      <td><button class="button button-cart" type="button" data-agregar="${Number(producto.id)}" ${Number(producto.stock) <= 0 ? "disabled" : ""}>Agregar</button></td>`;
    listaProductos.appendChild(fila);
  }
}

// REQUISITO: función agregarAlCarrito y validación de stock insuficiente.
function agregarAlCarrito(idProducto) {
  const producto = productos.find(function (elemento) { return Number(elemento.id) === Number(idProducto); });
  if (!producto || producto.stock <= 0) {
    mostrarMensaje(mensajeVenta, "No hay stock disponible para ese producto.", "error");
    return;
  }
  const articuloExistente = carrito.find(function (item) { return item.productoId === producto.id; });
  const cantidadSolicitada = articuloExistente ? articuloExistente.cantidad + 1 : 1;
  if (cantidadSolicitada > producto.stock) {
    mostrarMensaje(mensajeVenta, `Stock insuficiente de ${producto.nombre}. Disponible: ${producto.stock}.`, "error");
  } else if (articuloExistente) {
    articuloExistente.cantidad += 1;
    ocultarMensaje(mensajeVenta);
  } else {
    carrito.push({ productoId: producto.id, nombre: producto.nombre, precio: Number(producto.precio), cantidad: 1 });
    ocultarMensaje(mensajeVenta);
  }
  mostrarCarrito();
}

function modificarCantidad(idProducto, cantidadNueva) {
  const articulo = carrito.find(function (item) { return item.productoId === Number(idProducto); });
  const producto = productos.find(function (item) { return item.id === Number(idProducto); });
  if (!articulo || !producto) return;
  if (!Number.isInteger(cantidadNueva) || cantidadNueva < 1) {
    eliminarDelCarrito(idProducto);
  } else if (cantidadNueva > producto.stock) {
    mostrarMensaje(mensajeVenta, `Stock insuficiente de ${producto.nombre}. Disponible: ${producto.stock}.`, "error");
    mostrarCarrito();
  } else {
    articulo.cantidad = cantidadNueva;
    ocultarMensaje(mensajeVenta);
    mostrarCarrito();
  }
}

function eliminarDelCarrito(idProducto) {
  carrito = carrito.filter(function (articulo) { return articulo.productoId !== Number(idProducto); });
  mostrarCarrito();
}

// REQUISITO: calcula subtotal, descuentos acumulables con tope, base, IVA y total final.
function calcularTotales() {
  let subtotal = 0;
  // REQUISITO: forEach recorre los artículos del carrito para sumar importes.
  carrito.forEach(function (articulo) {
    subtotal += articulo.precio * articulo.cantidad;
  });
  let porcentajeDescuento = 0;
  if (casillaContado.checked) porcentajeDescuento += configuracion.descuentoContado;
  if (subtotal > configuracion.limiteCompraGrande) porcentajeDescuento += configuracion.descuentoCompraGrande;
  if (casillaFrecuente.checked) porcentajeDescuento += configuracion.descuentoFrecuente;
  if (porcentajeDescuento > configuracion.descuentoMaximo) porcentajeDescuento = configuracion.descuentoMaximo;
  const descuento = subtotal * porcentajeDescuento / 100;
  const baseImponible = subtotal - descuento;
  const iva = baseImponible * configuracion.iva;
  const total = baseImponible + iva;
  return { subtotal, porcentajeDescuento, descuento, baseImponible, iva, total };
}

// REQUISITO: mostrarCarrito actualiza filas y recalcula totales en tiempo real.
function mostrarCarrito() {
  listaCarrito.innerHTML = "";
  const carritoVacio = document.getElementById("carrito-vacio");
  carritoVacio.hidden = carrito.length > 0;
  carrito.forEach(function (articulo) {
    const fila = document.createElement("tr");
    fila.innerHTML = `<td><span class="product-title">${escaparHTML(articulo.nombre)}</span></td>
      <td>${formatearMoneda(articulo.precio)}</td>
      <td><label class="sr-only" for="cantidad-${articulo.productoId}">Cantidad de ${escaparHTML(articulo.nombre)}</label><input class="quantity-input" id="cantidad-${articulo.productoId}" type="number" min="1" step="1" value="${articulo.cantidad}" data-cantidad="${articulo.productoId}"></td>
      <td>${formatearMoneda(articulo.precio * articulo.cantidad)}</td>
      <td><button class="button button-remove" type="button" data-quitar="${articulo.productoId}" aria-label="Quitar ${escaparHTML(articulo.nombre)}">Quitar</button></td>`;
    listaCarrito.appendChild(fila);
  });
  actualizarTotales();
}

function actualizarTotales() {
  const totales = calcularTotales();
  document.getElementById("valor-subtotal").textContent = formatearMoneda(totales.subtotal);
  document.getElementById("porcentaje-descuento").textContent = `(${totales.porcentajeDescuento}%)`;
  document.getElementById("valor-descuento").textContent = `− ${formatearMoneda(totales.descuento)}`;
  document.getElementById("valor-base").textContent = formatearMoneda(totales.baseImponible);
  document.getElementById("valor-iva").textContent = formatearMoneda(totales.iva);
  document.getElementById("valor-total").textContent = formatearMoneda(totales.total);
  botonFinalizar.disabled = carrito.length === 0 || ultimoTicket !== null;
}

function obtenerDescuentosAplicados(totales) {
  const detalle = [];
  if (casillaContado.checked) detalle.push("10% por pago al contado");
  if (totales.subtotal > configuracion.limiteCompraGrande) detalle.push("15% por compra superior a $50.000");
  if (casillaFrecuente.checked) detalle.push("5% por cliente frecuente");
  return detalle;
}

// REQUISITO: finaliza la venta, descuenta stock, conserva ticket e historial y muestra confirmación.
function finalizarVenta() {
  if (carrito.length === 0) {
    mostrarMensaje(mensajeVenta, "El carrito está vacío. Agregá al menos un producto.", "error");
    return;
  }
  let stockValido = true;
  carrito.forEach(function (articulo) {
    const producto = productos.find(function (item) { return item.id === articulo.productoId; });
    if (!producto || articulo.cantidad > producto.stock) stockValido = false;
  });
  if (!stockValido) {
    mostrarMensaje(mensajeVenta, "Hay cantidades que superan el stock disponible. Corregí el carrito.", "error");
    return;
  }
  const totales = calcularTotales();
  const ahora = new Date();
  // REQUISITO: objeto ticket que contiene fecha, hora, productos y resumen de importes.
  const ticket = {
    numero: historialVentas.length + 1,
    fechaHora: ahora.toISOString(),
    productos: carrito.map(function (articulo) { return { ...articulo }; }),
    subtotal: totales.subtotal,
    porcentajeDescuento: totales.porcentajeDescuento,
    descuento: totales.descuento,
    baseImponible: totales.baseImponible,
    iva: totales.iva,
    total: totales.total,
    descuentosAplicados: obtenerDescuentosAplicados(totales)
  };
  carrito.forEach(function (articulo) {
    const producto = productos.find(function (item) { return item.id === articulo.productoId; });
    producto.stock -= articulo.cantidad;
  });
  historialVentas.push(ticket);
  ultimoTicket = ticket;
  guardarDatos();
  mostrarProductos();
  mostrarTicket(ticket);
  actualizarTotales();
  botonImprimir.disabled = false;
  botonNuevaVenta.disabled = false;
  mostrarMensaje(mensajeVenta, `¡Venta ${ticket.numero} finalizada! Revisá el ticket y elegí imprimir o iniciar una nueva venta.`, "success");
  document.getElementById("seccion-ticket").scrollIntoView({ behavior: "smooth", block: "start" });
}

function mostrarTicket(ticket) {
  const fecha = new Date(ticket.fechaHora);
  document.getElementById("ticket-placeholder").hidden = true;
  document.getElementById("ticket").hidden = false;
  document.getElementById("ticket-numero").textContent = `N° ${String(ticket.numero).padStart(5, "0")}`;
  document.getElementById("ticket-fecha").textContent = fecha.toLocaleDateString("es-AR") + " · " + fecha.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
  const detalle = document.getElementById("ticket-detalle");
  detalle.innerHTML = "";
  ticket.productos.forEach(function (articulo) {
    const linea = document.createElement("div");
    linea.className = "ticket-line";
    linea.innerHTML = `<span>${escaparHTML(articulo.nombre)}<small>${articulo.cantidad} × ${formatearMoneda(articulo.precio)}</small></span><span class="ticket-line-total">${formatearMoneda(articulo.cantidad * articulo.precio)}</span>`;
    detalle.appendChild(linea);
  });
  document.getElementById("ticket-subtotal").textContent = formatearMoneda(ticket.subtotal);
  document.getElementById("ticket-descuento").textContent = `− ${formatearMoneda(ticket.descuento)} (${ticket.porcentajeDescuento}%)`;
  document.getElementById("ticket-iva").textContent = formatearMoneda(ticket.iva);
  document.getElementById("ticket-total").textContent = formatearMoneda(ticket.total);
  document.getElementById("ticket-descuentos-aplicados").textContent = ticket.descuentosAplicados.length ? `Descuentos: ${ticket.descuentosAplicados.join(" · ")}.` : "No se aplicaron descuentos.";
}

function iniciarNuevaVenta() {
  carrito = [];
  ultimoTicket = null;
  casillaContado.checked = false;
  casillaFrecuente.checked = false;
  document.getElementById("ticket").hidden = true;
  document.getElementById("ticket-placeholder").hidden = false;
  botonImprimir.disabled = true;
  botonNuevaVenta.disabled = true;
  ocultarMensaje(mensajeVenta);
  mostrarCarrito();
  document.getElementById("seccion-productos").scrollIntoView({ behavior: "smooth", block: "start" });
}

// REQUISITO: event listeners para formulario, carrito, descuentos, impresión y nueva venta.
formularioProducto.addEventListener("submit", agregarProducto);
listaProductos.addEventListener("click", function (evento) {
  const boton = evento.target.closest("[data-agregar]");
  if (boton && !boton.disabled) agregarAlCarrito(Number(boton.dataset.agregar));
});
listaCarrito.addEventListener("click", function (evento) {
  const boton = evento.target.closest("[data-quitar]");
  if (boton) eliminarDelCarrito(Number(boton.dataset.quitar));
});
listaCarrito.addEventListener("change", function (evento) {
  if (evento.target.matches("[data-cantidad]")) modificarCantidad(Number(evento.target.dataset.cantidad), Number(evento.target.value));
});
casillaContado.addEventListener("change", actualizarTotales);
casillaFrecuente.addEventListener("change", actualizarTotales);
botonFinalizar.addEventListener("click", finalizarVenta);
botonImprimir.addEventListener("click", function () { if (ultimoTicket) window.print(); });
botonNuevaVenta.addEventListener("click", iniciarNuevaVenta);

// REQUISITO: primera representación de productos y carrito al abrir index.html.
mostrarProductos();
mostrarCarrito();
