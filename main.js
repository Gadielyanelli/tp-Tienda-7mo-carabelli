"use strict";

// Aplicación en un solo archivo JavaScript para que funcione al abrir index.html.
const CLAVE_STOCK = "lavadero_gly_stock_v1";
const CLAVE_VENTAS = "lavadero_gly_ventas_v1";
const IVA = 0.21;
const catalogoInicial = [
    { codigo: "LAV-EXT-01", nombre: "Lavado exterior de auto", categoria: "Lavados", marca: "GLY", precio: 7000, stock: 30 },
    { codigo: "LAV-COM-01", nombre: "Lavado completo interior y exterior", categoria: "Lavados", marca: "GLY", precio: 12000, stock: 25 },
    { codigo: "LAV-ASP-01", nombre: "Aspirado de interior y baúl", categoria: "Limpieza interior", marca: "GLY", precio: 5000, stock: 30 },
    { codigo: "TRA-CER-01", nombre: "Encerado de carrocería", categoria: "Tratamientos", marca: "GLY", precio: 15000, stock: 15 },
    { codigo: "TRA-LLA-01", nombre: "Limpieza y brillo de neumáticos", categoria: "Tratamientos", marca: "GLY", precio: 4500, stock: 25 },
    { codigo: "PRO-SHA-01", nombre: "Shampoo para autos 500 ml", categoria: "Productos", marca: "GLY", precio: 6500, stock: 12 }
];

function leerLista(clave, valorInicial) {
    try {
        const guardado = localStorage.getItem(clave);
        if (!guardado) return valorInicial;
        const datos = JSON.parse(guardado);
        return Array.isArray(datos) ? datos : valorInicial;
    } catch (error) {
        console.warn("No se pudieron recuperar los datos guardados.", error);
        return valorInicial;
    }
}

let inventario = leerLista(CLAVE_STOCK, null);
if (!inventario) {
    inventario = catalogoInicial;
    localStorage.setItem(CLAVE_STOCK, JSON.stringify(inventario));
}
let carrito = [];
let historialVentas = leerLista(CLAVE_VENTAS, []);

const formProducto = document.getElementById("form-producto");
const mensajeForm = document.getElementById("mensaje-form");
const tablaProductosBody = document.getElementById("lista-productos");
const buscadorProd = document.getElementById("buscador-prod");
const tablaCarritoBody = document.getElementById("lista-carrito");
const selectMetodoPago = document.getElementById("metodo-pago");
const inputCliente = document.getElementById("nombre-cliente");
const spanSubtotal = document.getElementById("subtotal-venta");
const spanEtiquetaAjuste = document.getElementById("etiqueta-ajuste");
const spanMontoAjuste = document.getElementById("monto-ajuste");
const spanMontoIva = document.getElementById("monto-iva");
const spanTotalFinal = document.getElementById("total-final");
const contenedorTicket = document.getElementById("contenedor-ticket");
const ticketImprimible = document.getElementById("ticket-imprimible");

function guardarDatos() {
    localStorage.setItem(CLAVE_STOCK, JSON.stringify(inventario));
    localStorage.setItem(CLAVE_VENTAS, JSON.stringify(historialVentas));
}

function escaparHTML(valor) {
    return String(valor).replace(/[&<>"']/g, caracter => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[caracter]);
}

function formatoMoneda(valor) {
    return `$${Number(valor).toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function mostrarMensajeForm(texto, esError) {
    mensajeForm.textContent = texto;
    mensajeForm.className = esError ? "alerta-form alerta-error" : "alerta-form alerta-ok";
}

function buscarProductos(filtro = "") {
    const termino = filtro.trim().toLowerCase();
    if (termino === "") return inventario;
    return inventario.filter(producto =>
        producto.codigo.toLowerCase().includes(termino) ||
        producto.nombre.toLowerCase().includes(termino) ||
        producto.marca.toLowerCase().includes(termino) ||
        producto.categoria.toLowerCase().includes(termino)
    );
}

function renderizarTablaProductos(filtro = "") {
    const resultados = buscarProductos(filtro);
    tablaProductosBody.innerHTML = "";
    if (resultados.length === 0) {
        tablaProductosBody.innerHTML = '<tr><td colspan="6" class="texto-vacio">No se encontraron servicios o productos.</td></tr>';
        return;
    }
    resultados.forEach(producto => {
        const fila = document.createElement("tr");
        const sinDisponibilidad = producto.stock <= 0;
        fila.innerHTML = `
            <td><strong>${escaparHTML(producto.codigo)}</strong></td>
            <td>${escaparHTML(producto.nombre)}<br><small>${escaparHTML(producto.marca)}</small></td>
            <td>${escaparHTML(producto.categoria)}</td>
            <td>${formatoMoneda(producto.precio)}</td>
            <td class="${producto.stock <= 3 ? "stock-bajo" : "stock-ok"}">${producto.stock}</td>
            <td><button type="button" class="btn-agregar-item" data-codigo="${escaparHTML(producto.codigo)}" ${sinDisponibilidad ? "disabled" : ""}>${sinDisponibilidad ? "Sin disponibilidad" : "+ Agregar"}</button></td>`;
        tablaProductosBody.appendChild(fila);
    });
}

function calcularTotales() {
    let subtotal = 0;
    carrito.forEach(item => { subtotal += item.precio * item.cantidad; });
    let tasaAjuste = 0;
    let descripcionAjuste = "Sin ajuste (0%)";
    switch (selectMetodoPago.value) {
        case "efectivo": tasaAjuste = -0.10; descripcionAjuste = "Descuento efectivo (-10%)"; break;
        case "transferencia": tasaAjuste = -0.05; descripcionAjuste = "Descuento transferencia (-5%)"; break;
        case "credito": tasaAjuste = 0.15; descripcionAjuste = "Recargo crédito (+15%)"; break;
        case "debito":
        default: descripcionAjuste = "Débito (0%)";
    }
    const montoAjuste = subtotal * tasaAjuste;
    const baseImponible = subtotal + montoAjuste;
    const montoIva = baseImponible * IVA;
    return { subtotal, montoAjuste, descripcionAjuste, montoIva, totalFinal: baseImponible + montoIva };
}

function renderizarCarrito() {
    tablaCarritoBody.innerHTML = "";
    if (carrito.length === 0) {
        tablaCarritoBody.innerHTML = '<tr><td colspan="5" class="texto-vacio">El carrito está vacío. Agregá servicios o productos del catálogo.</td></tr>';
    } else {
        carrito.forEach(item => {
            const fila = document.createElement("tr");
            fila.innerHTML = `<td>${escaparHTML(item.nombre)}</td><td>${item.cantidad}</td><td>${formatoMoneda(item.precio)}</td><td>${formatoMoneda(item.precio * item.cantidad)}</td><td><button type="button" class="btn-quitar" data-quitar="${escaparHTML(item.codigo)}" aria-label="Quitar ${escaparHTML(item.nombre)}">×</button></td>`;
            tablaCarritoBody.appendChild(fila);
        });
    }
    const totales = calcularTotales();
    spanSubtotal.textContent = formatoMoneda(totales.subtotal);
    spanEtiquetaAjuste.textContent = `${totales.descripcionAjuste}:`;
    spanMontoAjuste.textContent = formatoMoneda(totales.montoAjuste);
    spanMontoIva.textContent = formatoMoneda(totales.montoIva);
    spanTotalFinal.textContent = formatoMoneda(totales.totalFinal);
}

function agregarAlCarrito(producto) {
    if (!producto || producto.stock <= 0) {
        alert("No hay disponibilidad para este servicio o producto.");
        return;
    }
    const existente = carrito.find(item => item.codigo === producto.codigo);
    if (existente) {
        if (existente.cantidad + 1 > producto.stock) {
            alert(`Disponibilidad máxima alcanzada (${producto.stock}).`);
            return;
        }
        existente.cantidad += 1;
    } else {
        carrito.push({ codigo: producto.codigo, nombre: producto.nombre, precio: producto.precio, cantidad: 1 });
    }
    renderizarCarrito();
}

function quitarDelCarrito(codigo) {
    carrito = carrito.filter(item => item.codigo !== codigo);
    renderizarCarrito();
}

function generarTicket(cliente, metodoPago, items, totales) {
    const numeroTicket = Math.floor(100000 + Math.random() * 900000);
    const fechaHora = new Date().toLocaleString("es-AR");
    const filas = items.map(item => `<div class="ticket-item"><span>${item.cantidad}x ${escaparHTML(item.nombre)}</span><span>${formatoMoneda(item.precio * item.cantidad)}</span></div>`).join("");
    ticketImprimible.innerHTML = `
        <h4>LAVADERO GLY</h4>
        <p class="ticket-centro">Servicios de lavado y cuidado vehicular</p>
        <p class="ticket-centro">Coronel Brandsen, Buenos Aires</p>
        <div class="ticket-linea"></div>
        <p><strong>TICKET N°:</strong> 0001-${numeroTicket}</p>
        <p><strong>FECHA:</strong> ${fechaHora}</p>
        <p><strong>CLIENTE / VEHÍCULO:</strong> ${escaparHTML(cliente)}</p>
        <p><strong>FORMA DE PAGO:</strong> ${escaparHTML(metodoPago.toUpperCase())}</p>
        <div class="ticket-linea"></div>${filas}<div class="ticket-linea"></div>
        <div class="ticket-item"><span>SUBTOTAL:</span><span>${formatoMoneda(totales.subtotal)}</span></div>
        <div class="ticket-item"><span>${escaparHTML(totales.descripcionAjuste)}:</span><span>${formatoMoneda(totales.montoAjuste)}</span></div>
        <div class="ticket-item"><span>IVA (21%):</span><span>${formatoMoneda(totales.montoIva)}</span></div>
        <div class="ticket-linea"></div><div class="ticket-item ticket-total"><span>TOTAL ABONADO:</span><span>${formatoMoneda(totales.totalFinal)}</span></div>
        <div class="ticket-linea"></div><p class="ticket-centro">¡Gracias por elegir Lavadero GLY!</p>`;
    contenedorTicket.className = "ticket-visible";
    return { numeroTicket, fechaHora };
}

formProducto.addEventListener("submit", evento => {
    evento.preventDefault();
    const codigo = document.getElementById("codigo-prod").value.trim().toUpperCase();
    const nombre = document.getElementById("nombre-prod").value.trim();
    const categoria = document.getElementById("categoria-prod").value;
    const marca = document.getElementById("marca-prod").value.trim();
    const precioCampo = document.getElementById("precio-prod").value;
    const stockCampo = document.getElementById("stock-prod").value;
    const precio = Number(precioCampo);
    const stock = Number(stockCampo);

    if (!codigo || !nombre || !categoria || !marca || !precioCampo || !stockCampo) {
        mostrarMensajeForm("Error: completá todos los campos antes de guardar.", true);
    } else if (!Number.isFinite(precio) || precio <= 0) {
        mostrarMensajeForm("Error: el precio debe ser un número mayor que cero.", true);
    } else if (!Number.isInteger(stock) || stock <= 0) {
        mostrarMensajeForm("Error: la disponibilidad o stock debe ser un entero mayor que cero.", true);
    } else {
        const existente = inventario.find(producto => producto.codigo.toUpperCase() === codigo);
        if (existente) {
            existente.stock += stock;
            existente.precio = precio;
            existente.nombre = nombre;
            existente.categoria = categoria;
            existente.marca = marca;
            mostrarMensajeForm(`Disponibilidad actualizada para "${nombre}". Total: ${existente.stock}.`, false);
        } else {
            inventario.push({ codigo, nombre, categoria, marca, precio, stock });
            mostrarMensajeForm(`Nuevo servicio o producto "${nombre}" registrado.`, false);
        }
        guardarDatos();
        formProducto.reset();
        renderizarTablaProductos(buscadorProd.value);
    }
});

document.getElementById("btn-limpiar").addEventListener("click", () => {
    formProducto.reset();
    mensajeForm.textContent = "";
});
buscadorProd.addEventListener("input", evento => renderizarTablaProductos(evento.target.value));
tablaProductosBody.addEventListener("click", evento => {
    const boton = evento.target.closest("[data-codigo]");
    if (boton && !boton.disabled) {
        const producto = inventario.find(item => item.codigo === boton.dataset.codigo);
        agregarAlCarrito(producto);
    }
});
tablaCarritoBody.addEventListener("click", evento => {
    const boton = evento.target.closest("[data-quitar]");
    if (boton) quitarDelCarrito(boton.dataset.quitar);
});
selectMetodoPago.addEventListener("change", renderizarCarrito);
document.getElementById("btn-vaciar-carrito").addEventListener("click", () => {
    carrito = [];
    renderizarCarrito();
});
document.getElementById("btn-finalizar-venta").addEventListener("click", () => {
    if (carrito.length === 0) {
        alert("Agregá al menos un servicio o producto al carrito para confirmar la venta.");
        return;
    }
    const stockDisponible = carrito.every(item => {
        const producto = inventario.find(elemento => elemento.codigo === item.codigo);
        return producto && item.cantidad <= producto.stock;
    });
    if (!stockDisponible) {
        alert("La disponibilidad cambió. Revisá los artículos del carrito.");
        return;
    }
    const cliente = inputCliente.value.trim() || "Consumidor final";
    const metodoPago = selectMetodoPago.value;
    const totales = calcularTotales();
    const itemsVendidos = carrito.map(item => ({ ...item }));
    const datosTicket = generarTicket(cliente, metodoPago, itemsVendidos, totales);
    itemsVendidos.forEach(item => {
        const producto = inventario.find(elemento => elemento.codigo === item.codigo);
        producto.stock = Math.max(0, producto.stock - item.cantidad);
    });
    historialVentas.push({ ...datosTicket, cliente, metodoPago, items: itemsVendidos, ...totales });
    guardarDatos();
    carrito = [];
    renderizarCarrito();
    renderizarTablaProductos(buscadorProd.value);
    document.getElementById("contenedor-ticket").scrollIntoView({ behavior: "smooth", block: "start" });
});
document.getElementById("btn-imprimir-ticket").addEventListener("click", () => window.print());

const fechaEl = document.getElementById("fecha-actual");
fechaEl.textContent = new Date().toLocaleDateString("es-AR", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
});
renderizarTablaProductos();
renderizarCarrito();
