import {
  plantilla,
  mostrarPares,
  conectarGaleria,
} from "../componentes/dom.js";
import {
  catalogoActivo,
  nombreDivision,
  moneda,
  textoEn,
  origenPrenda,
  conectarFavorito,
} from "../componentes/catalogo.js";


export class VistaPrendaDetalle {
  constructor(estado) {
    this.estado = estado;
    this.titulo = "Diseño";
  }
  mount() {
    if (!this.video) return;
    this.video.muted = true;
    this.video.play().catch(() => {});
  }
  unmount() {
    if (this.video) {
      this.video.pause();
      this.video.removeAttribute("src");
      this.video.load();
      this.video = null;
    }
  }
  render(contexto = {}) {
    const nodo = plantilla("plantilla-prenda-detalle");
    const volver = nodo.querySelector("[data-volver]");
    volver.dataset.vista = origenPrenda(contexto.origen);
    volver.dataset.conservar = "true";
    if (contexto.origen === "perfil") volver.dataset.seccion = "favoritos";
    if (contexto.origen === "coleccion-detalle")
      volver.dataset.id = contexto.coleccionId;
    if (
      ["tecnicas-detalle", "pasarelas-detalle", "revista-detalle"].includes(
        contexto.origen,
      )
    )
      volver.dataset.id = contexto.editorialId;
    const { colecciones, prendas } = catalogoActivo(this.estado.casaDeModas);
    const prenda = prendas.find((p) => p.id === contexto.id);
    if (!prenda) {
      nodo.querySelector("[data-detalle]").hidden = true;
      const aviso = nodo.querySelector("[data-vacio]");
      aviso.hidden = false;
      aviso.textContent = "Este diseño no está disponible.";
      return nodo;
    }
    textoEn(nodo, "[data-division]", nombreDivision(prenda.division));
    textoEn(nodo, "[data-nombre]", prenda.nombre);
    textoEn(nodo, "[data-codigo]", prenda.codigo);
    textoEn(nodo, "[data-precio]", moneda(prenda.precioBase));
    textoEn(nodo, "[data-descripcion]", prenda.descripcion);
    textoEn(nodo, "[data-inspiracion]", "Inspiración: " + prenda.inspiracion);
    const atributos = {
      Colección:
        colecciones.find((c) => c.id === prenda.coleccionId)?.nombre || "",
      Categoría: prenda.categoria,
      Material: prenda.material,
      Color: prenda.color,
      Silueta: prenda.silueta,
      Disponibilidad: prenda.disponibilidad,
      Complementos: prenda.complementos.join(", ") || "Ninguno",
      "Detalles específicos": prenda.descripcionEspecial(),
    };
    mostrarPares(
      nodo.querySelector("[data-atributos]"),
      Object.entries(atributos),
    );
    conectarGaleria(
      nodo,
      prenda.imagenes,
      prenda.nombre,
      "[data-imagen-principal]",
    );
    const panel = nodo.querySelector("[data-pasarela]");
    const video = panel.querySelector("video");
    if (/^(HC|XV|BR)-[0-9]{3}$/.test(prenda.codigo)) {
      this.video = video;
      video.poster = prenda.imagenes[0];
      video.setAttribute("aria-label", "Pasarela de " + prenda.nombre);
      panel.hidden = false;
      video.addEventListener("error", () => {
        panel.hidden = true;
      });
      video.src = "recursos/videos/" + prenda.codigo.toLowerCase() + ".mp4";
    }
    conectarFavorito(
      nodo.querySelector("[data-favorito]"),
      prenda,
      this.estado,
    );
    for (const boton of nodo.querySelectorAll(
      "[data-personalizar], [data-cita]",
    )) {
      boton.dataset.id = prenda.id;
      boton.dataset.origen = origenPrenda(contexto.origen);
      boton.dataset.coleccionId = prenda.coleccionId;
      if (contexto.editorialId)
        boton.dataset.editorialId = contexto.editorialId;
    }
    return nodo;
  }
}
