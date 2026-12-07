# Parcial API REST 2

API de productos en Node.js y Express. MySQL guarda los usuarios, sus roles y estados. El catálogo vive en un archivo JSON. Las rutas de productos exigen un JWT vigente durante **30 segundos**.

## Instalación

Requiere Node.js 24 o superior, MySQL o MariaDB, y Postman. En XAMPP inicia MySQL y abre phpMyAdmin.

1. En la Terminal 1, desde la carpeta del proyecto, ejecuta:

   ```powershell
   npm ci
   Copy-Item .env.example .env
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

2. Importa `database/mysql.sql` en phpMyAdmin. Crea la cuenta de la aplicación con una cuenta administradora. Sustituye `TU_CLAVE_MYSQL` por tu propia contraseña.

   ```sql
   CREATE USER 'parcial_api_2'@'127.0.0.1' IDENTIFIED BY 'TU_CLAVE_MYSQL';
   GRANT SELECT, INSERT ON parcial_api_rest_2.* TO 'parcial_api_2'@'127.0.0.1';
   ```

3. Completa `MYSQL_PASSWORD` y `JWT_SECRET` en `.env`. Usa la clave generada para el JWT y asigna a `DEMO_PASSWORD` una contraseña de al menos 12 caracteres y hasta 72 bytes. Ajusta el puerto de MySQL si XAMPP usa uno distinto de `3306`.

4. Registra el usuario de prueba e inicia el servidor:

   ```powershell
   npm run db:seed
   npm start
   ```

El servidor queda en `http://127.0.0.1:3001`. La primera consulta a productos crea `data/products.json`. El archivo guarda el arreglo de productos y el siguiente ID. Las contraseñas se almacenan con bcrypt.

## Rutas

| Método | Ruta | Respuesta de éxito |
| --- | --- | --- |
| GET | `/api/health` | 200 |
| POST | `/api/auth/login` | 200 con el JWT y el rol |
| GET | `/api/products` | 200 con el catálogo |
| GET | `/api/products/:id` | 200 con el producto |
| POST | `/api/products` | 201 con el producto creado |
| PUT | `/api/products/:id` | 200 con el producto actualizado |
| DELETE | `/api/products/:id` | 204 |

El login recibe `correo` y `password`. Para crear o actualizar un producto se envían los tres campos siguientes.

```json
{
  "nombre": "Filtro de aceite",
  "precio": 25000.5,
  "stock": 10
}
```

La API devuelve `400` para datos incorrectos, `401` para credenciales incorrectas o un JWT ausente, inválido o vencido, `403` si el usuario está inactivo y `404` si el producto o la ruta no existen.

## Pruebas en Postman

1. Importa `postman/Parcial_API_REST_2.postman_collection.json` y configura los valores locales `correo` y `password` con las credenciales de prueba.
2. Envía **01 Login**. Debe devolver `200` con `expiresIn: 30`. La colección guarda el JWT como variable y lo envía en el encabezado de autorización de las rutas protegidas.
3. Ejecuta la carpeta **02 Productos** con el token vigente. El orden esperado es `201, 200, 200, 200, 204, 404`. El POST guarda el ID para las consultas siguientes.
4. Haz login otra vez, espera **35 segundos** y ejecuta **03 Listar con token vencido después de 35 segundos**. Debe devolver `401` con `{"mensaje":"Token expirado"}`.
5. La carpeta **03 Casos de autenticación** también incluye consultas sin token y con un token inválido que deben devolver `401`.

También puedes ejecutar `npm test` para comprobar el límite de 30 segundos del JWT y la persistencia del CRUD en un archivo JSON temporal. Estas pruebas usan un usuario simulado para comprobar el login sin conectarse a MySQL.

## Sustentación

Muestra cómo `server.js` arranca Express y `src/app.js` aplica el middleware a las rutas de productos. En `src/models/users.model.js`, muestra la consulta que une usuarios, roles y estados. En `src/config/jwt.js`, señala los 30 segundos de vigencia. Abre `src/models/products.model.js` y `data/products.json` para explicar dónde se guardan los productos. Cierra con el CRUD en Postman y la consulta que devuelve `401` después de vencer el JWT.
