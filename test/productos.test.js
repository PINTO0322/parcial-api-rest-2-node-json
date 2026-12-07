const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

test('El catálogo guarda el CRUD en JSON y conserva el siguiente ID al cargar de nuevo', (t) => {
  const directorio = fs.mkdtempSync(path.join(os.tmpdir(), 'parcial-api-rest-2-'));
  const modelos = path.join(directorio, 'src', 'models');
  const modelo = path.join(modelos, 'products.model.js');
  const carpetaDatos = path.join(directorio, 'data');
  const archivoDatos = path.join(carpetaDatos, 'products.json');

  t.after(() => {
    for (const archivo of [modelo, archivoDatos]) {
      fs.rmSync(archivo, { force: true });
    }
    for (const carpeta of [modelos, path.dirname(modelos), carpetaDatos, directorio]) {
      if (fs.existsSync(carpeta)) fs.rmdirSync(carpeta);
    }
  });

  fs.mkdirSync(modelos, { recursive: true });
  fs.copyFileSync(require.resolve('../src/models/products.model'), modelo);
  const productos = require(modelo);
  assert.deepEqual(productos.listar(), []);

  const creado = productos.crear({ nombre: 'Filtro', precioCentavos: 2500050, stock: 10 });
  assert.deepEqual(creado, { id: 1, nombre: 'Filtro', precio: 25000.5, stock: 10 });
  assert.deepEqual(productos.buscar(creado.id), creado);
  productos.actualizar(creado.id, { nombre: 'Filtro', precioCentavos: 2800000, stock: 8 });

  delete require.cache[modelo];
  const recargados = require(modelo);
  assert.equal(recargados.buscar(creado.id).stock, 8);
  assert.equal(recargados.eliminar(creado.id), true);
  assert.equal(recargados.buscar(creado.id), undefined);
  assert.equal(recargados.crear({ nombre: 'Bujía', precioCentavos: 130000, stock: 2 }).id, 2);

  const contenido = JSON.parse(fs.readFileSync(archivoDatos, 'utf8'));
  assert.equal(contenido.siguienteId, 3);
  assert.deepEqual(contenido.productos.map(({ id }) => id), [2]);
});
