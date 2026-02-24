# MiPrimeraWeb - Cliente web para Weather City API

Aplicacion web sencilla en **HTML + CSS + JavaScript vanilla** para consumir la API REST ubicada en:

`C:\Users\Man_S\Documents\Github\ApiRest-DS-1\src`

Permite:

- Probar el endpoint `GET /health`
- Consultar clima por ciudad (`GET /api/weather?city=...`)
- Crear ciudades favoritas (`POST /api/cities`)
- Listar ciudades favoritas (`GET /api/cities`)
- Activar/desactivar una ciudad (`PATCH /api/cities/:id`)
- Eliminar una ciudad (`DELETE /api/cities/:id`)

## Estructura del proyecto

```text
MiPrimeraWeb/
├── index.html     # Estructura de la interfaz
├── styles.css     # Estilos visuales (responsive)
├── app.js         # Logica JS para consumir la API (comentada)
└── README.md      # Guia de uso y explicacion del proyecto
```

## Requisitos

- Node.js instalado (para ejecutar la API)
- Navegador web moderno
- (Opcional) Un servidor estatico simple para abrir el frontend (ej. Python HTTP Server o VS Code Live Server)

## Como correr la API (proyecto `ApiRest-DS-1`)

1. Abre una terminal en:

```powershell
cd C:\Users\Man_S\Documents\Github\ApiRest-DS-1
```

2. Instala dependencias (si aun no lo hiciste):

```powershell
npm install
```

3. Inicia la API en uno de estos modos:

Modo normal (`start`, puerto 3000):

```powershell
npm start
```

Modo desarrollo (`dev`, puerto 4000):

```powershell
npm run dev
```

La API expone, entre otros, estos endpoints:

- `GET /health`
- `GET /api/weather?city=Monterrey`
- `GET /api/cities`
- `POST /api/cities`
- `PATCH /api/cities/:id`
- `DELETE /api/cities/:id`

## Como correr el frontend (este proyecto)

Opcion A: abrir `index.html` directamente

- Puedes hacer doble clic en `index.html`.
- En algunos navegadores funcionara la UI, pero las llamadas a la API pueden fallar por **CORS** (ver seccion de CORS).

Opcion B (recomendada): levantar servidor estatico local

Desde la carpeta de este proyecto:

```powershell
cd C:\Users\Man_S\Documents\Github\MiPrimeraWeb
python -m http.server 5500
```

Luego abre:

- `http://localhost:5500`

## Configuracion de la URL base

En la parte superior de la pagina hay un campo **"URL base de la API"**.

- Si ejecutas la API con `npm start`, usa: `http://localhost:3000`
- Si ejecutas la API con `npm run dev`, usa: `http://localhost:4000`

## Importante: CORS (posible bloqueo del navegador)

La API actual (`ApiRest-DS-1`) no muestra middleware `cors` en `src/app.js`.  
Si el navegador bloquea las peticiones, veras errores tipo:

- `Failed to fetch`
- `CORS policy`

### Solucion recomendada en la API

1. Instalar `cors` en `ApiRest-DS-1`:

```powershell
cd C:\Users\Man_S\Documents\Github\ApiRest-DS-1
npm install cors
```

2. En `ApiRest-DS-1\src\app.js`, agregar:

```js
const cors = require("cors");
app.use(cors());
```

Colocalo despues de crear `app` y antes de las rutas.

## Flujo de uso sugerido

1. Probar `health` para validar conexion.
2. Consultar clima de una ciudad.
3. Usar **"Usar ultima consulta"** para autocompletar el formulario de favorito.
4. Guardar ciudad favorita.
5. Recargar/listar ciudades, activar/desactivar o eliminar.

## Funciones relevantes en `app.js`

### `getApiBaseUrl()`

- Lee la URL base ingresada por el usuario.
- Elimina `/` al final para evitar rutas mal formadas.

### `setStatus(message, level, details)`

- Muestra mensajes en el panel de estado.
- Sirve para feedback de exito, error o informacion.
- Puede imprimir detalles JSON de respuestas de la API.

### `apiRequest(path, options)`

- Funcion central para consumir la API con `fetch`.
- Agrega headers JSON por defecto.
- Maneja errores de red (API apagada, URL incorrecta, CORS).
- Lanza errores con mensajes legibles para la UI.

### `renderWeather(weatherData)`

- Dibuja el resultado de la consulta de clima en pantalla.
- Muestra ciudad, pais, coordenadas, temperatura, viento y fecha de observacion.

### `renderCities(cities)`

- Renderiza la lista de ciudades favoritas.
- Crea botones de acciones por registro (activar/desactivar, eliminar).

### `checkHealth()`

- Llama `GET /health`.
- Se usa para validar rapidamente si la API esta viva.

### `handleWeatherSubmit(event)`

- Procesa el formulario de clima.
- Llama `GET /api/weather?city=...`.
- Guarda la ultima respuesta en `state.lastWeather`.

### `loadCities()`

- Llama `GET /api/cities`.
- Actualiza la lista visual y el contador.

### `handleCityCreate(event)`

- Procesa el formulario de registro.
- Llama `POST /api/cities` con `{ city, nickname?, isActive }`.

### `updateCityActiveState(id, nextIsActive)`

- Llama `PATCH /api/cities/:id`.
- Cambia solo el campo `isActive`.

### `deleteCity(id)`

- Llama `DELETE /api/cities/:id`.

### `handleCitiesListClick(event)`

- Usa **delegacion de eventos** para manejar botones creados dinamicamente en la lista.

### `fillCityFormFromLastWeather()`

- Copia la ultima ciudad consultada al formulario de favoritos.
- Acelera el flujo de uso.

### `bindEvents()` e `init()`

- Registran listeners y arrancan la aplicacion.
- `init()` tambien carga la lista inicial de ciudades.

## Notas tecnicas

- `app.js` esta comentado con explicaciones de cada funcion y bloques relevantes.
- La API de ciudades usa almacenamiento en memoria, por lo que los datos se pierden al reiniciar el servidor.
- La interfaz esta hecha sin frameworks, solo HTML/CSS/JS vanilla.
