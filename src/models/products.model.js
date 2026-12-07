const { randomUUID } = require('node:crypto');
const { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const carpeta = join(__dirname, '..', '..', 'data');
const archivo = join(carpeta, 'products.json');

function guardar(catalogo) {
  mkdirSync(carpeta, { recursive: true });
  const temporal = join(carpeta, `products-${randomUUID()}.tmp`);

  try {
    writeFileSync(temporal, JSON.stringify(catalogo, null, 2) + '\n', { flag: 'wx' });
    renameSync(temporal, archivo);
  } finally {
    rmSync(temporal, { force: true });
  }
}

function leer() {
  let contenido;
  try {
    contenido = readFileSync(archivo, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const catalogo = { siguienteId: 1, productos: [] };
    guardar(catalogo);
    return catalogo;
  }

  const catalogo = JSON.parse(contenido);
  if (!Number.isSafeInteger(catalogo?.siguienteId) || catalogo.siguienteId < 1 ||
      !Array.isArray(catalogo.productos)) {
    throw new Error('El archivo de productos tiene un formato inválido');
  }
  return catalogo;
}

function aRespuesta({ id, nombre, precioCentavos, stock }) {
  return { id, nombre, precio: precioCentavos / 100, stock };
}

function listar() {
  return leer().productos.map(aRespuesta);
}

function buscar(id) {
  const producto = leer().productos.find((item) => item.id === id);
  return producto && aRespuesta(producto);
}

function crear(datos) {
  const catalogo = leer();
  const producto = { id: catalogo.siguienteId, ...datos };
  catalogo.siguienteId += 1;
  catalogo.productos.push(producto);
  guardar(catalogo);
  return aRespuesta(producto);
}

function actualizar(id, datos) {
  const catalogo = leer();
  const indice = catalogo.productos.findIndex((item) => item.id === id);
  if (indice === -1) return;

  const producto = { id, ...datos };
  catalogo.productos[indice] = producto;
  guardar(catalogo);
  return aRespuesta(producto);
}

function eliminar(id) {
  const catalogo = leer();
  const indice = catalogo.productos.findIndex((item) => item.id === id);
  if (indice === -1) return false;

  catalogo.productos.splice(indice, 1);
  guardar(catalogo);
  return true;
}

module.exports = { listar, buscar, crear, actualizar, eliminar };
