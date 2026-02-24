"use strict";

/**
 * Estado global minimo de la interfaz.
 * Se usa para recordar la ultima consulta de clima y la lista actual de ciudades.
 */
const state = {
  lastWeather: null,
  cities: [],
};

/**
 * Referencias a elementos del DOM.
 * Se resuelven una sola vez para evitar buscar elementos repetidamente.
 */
const ui = {
  apiBaseUrlInput: document.getElementById("apiBaseUrl"),
  healthBtn: document.getElementById("healthBtn"),
  reloadCitiesBtn: document.getElementById("reloadCitiesBtn"),
  weatherForm: document.getElementById("weatherForm"),
  weatherCityInput: document.getElementById("weatherCity"),
  weatherResult: document.getElementById("weatherResult"),
  cityForm: document.getElementById("cityForm"),
  cityNameInput: document.getElementById("cityName"),
  cityNicknameInput: document.getElementById("cityNickname"),
  cityIsActiveInput: document.getElementById("cityIsActive"),
  fillFromWeatherBtn: document.getElementById("fillFromWeatherBtn"),
  citiesList: document.getElementById("citiesList"),
  citiesCount: document.getElementById("citiesCount"),
  statusBox: document.getElementById("statusBox"),
};

/**
 * Devuelve la URL base de la API normalizada (sin slash final).
 * Esto evita URLs como "http://localhost:3000//api/cities".
 * @returns {string}
 */
function getApiBaseUrl() {
  return ui.apiBaseUrlInput.value.trim().replace(/\/+$/, "");
}

/**
 * Escribe mensajes de estado para dar feedback al usuario.
 * @param {string} message - Texto principal del estado.
 * @param {"info"|"ok"|"error"} [level="info"] - Tipo visual/logico del mensaje.
 * @param {unknown} [details] - Datos extra (respuesta o error) para depuracion.
 * @returns {void}
 */
function setStatus(message, level = "info", details) {
  const timestamp = new Date().toLocaleTimeString("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const prefixMap = {
    info: "[INFO]",
    ok: "[OK]",
    error: "[ERROR]",
  };

  let output = `${prefixMap[level] || "[INFO]"} ${timestamp} - ${message}`;

  // Se agrega informacion adicional en formato legible cuando existe.
  if (typeof details !== "undefined") {
    try {
      output += `\n${JSON.stringify(details, null, 2)}`;
    } catch (_error) {
      output += `\n${String(details)}`;
    }
  }

  ui.statusBox.textContent = output;
}

/**
 * Realiza una peticion HTTP a la API y normaliza el manejo de errores.
 * @param {string} path - Ruta relativa de la API (ej. "/api/cities").
 * @param {RequestInit} [options={}] - Configuracion de fetch.
 * @returns {Promise<any>} JSON de respuesta.
 */
async function apiRequest(path, options = {}) {
  const url = `${getApiBaseUrl()}${path}`;

  // Se mezclan headers por defecto con headers personalizados si existen.
  const requestOptions = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  };

  let response;

  try {
    response = await fetch(url, requestOptions);
  } catch (networkError) {
    // Errores de red suelen incluir CORS, API apagada o URL incorrecta.
    throw new Error(
      "No se pudo conectar con la API. Verifica la URL, que el servidor este encendido y si existe un error de CORS."
    );
  }

  let body = null;
  try {
    body = await response.json();
  } catch (_parseError) {
    // Algunas respuestas (o errores) pueden no venir en JSON.
    body = null;
  }

  if (!response.ok) {
    const apiMessage =
      body && typeof body.message === "string"
        ? body.message
        : `Error HTTP ${response.status}`;
    throw new Error(apiMessage);
  }

  return body;
}

/**
 * Convierte fecha ISO en un formato corto legible.
 * Si la fecha no es valida, regresa el valor original.
 * @param {string} value - Fecha ISO.
 * @returns {string}
 */
function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("es-MX");
}

/**
 * Renderiza el resultado del clima en pantalla.
 * @param {any} weatherData - Objeto "data" entregado por /api/weather.
 * @returns {void}
 */
function renderWeather(weatherData) {
  if (!weatherData) {
    ui.weatherResult.classList.add("is-empty");
    ui.weatherResult.innerHTML = "<p>Sin consulta todavia.</p>";
    return;
  }

  const { city, country, coordinates, weather } = weatherData;

  ui.weatherResult.classList.remove("is-empty");
  ui.weatherResult.innerHTML = `
    <p class="weather-main"><strong>${city}, ${country}</strong> - ${weather.description}</p>
    <div class="weather-grid">
      <p><strong>Temperatura:</strong> ${weather.temperatureCelsius} °C</p>
      <p><strong>Viento:</strong> ${weather.windSpeedKmH} km/h</p>
      <p><strong>Codigo WMO:</strong> ${weather.weatherCode}</p>
      <p><strong>Observado:</strong> ${formatDate(weather.observedAt)}</p>
      <p><strong>Latitud:</strong> ${coordinates.latitude}</p>
      <p><strong>Longitud:</strong> ${coordinates.longitude}</p>
    </div>
  `;
}

/**
 * Renderiza la lista de ciudades favoritas y sus botones de accion.
 * @param {Array<any>} cities - Registros devueltos por /api/cities.
 * @returns {void}
 */
function renderCities(cities) {
  state.cities = Array.isArray(cities) ? cities : [];
  ui.citiesCount.textContent = String(state.cities.length);

  if (state.cities.length === 0) {
    ui.citiesList.innerHTML =
      '<p class="empty-list">Aun no hay ciudades registradas.</p>';
    return;
  }

  ui.citiesList.innerHTML = state.cities
    .map((cityRecord) => {
      const activeClass = cityRecord.isActive ? "active" : "inactive";
      const activeLabel = cityRecord.isActive ? "Activa" : "Inactiva";

      return `
        <article class="city-item" data-city-id="${cityRecord.id}">
          <div class="city-row">
            <p class="city-title">
              <strong>${cityRecord.nickname}</strong> (${cityRecord.city}, ${cityRecord.country})
              <span class="pill ${activeClass}">${activeLabel}</span>
            </p>
            <div class="actions-row">
              <button type="button" class="secondary" data-action="toggle-active">
                ${cityRecord.isActive ? "Desactivar" : "Activar"}
              </button>
              <button type="button" class="danger" data-action="delete-city">
                Eliminar
              </button>
            </div>
          </div>
          <p class="city-meta">
            ID: ${cityRecord.id}<br />
            Creada: ${formatDate(cityRecord.createdAt)}<br />
            Actualizada: ${formatDate(cityRecord.updatedAt)}
          </p>
        </article>
      `;
    })
    .join("");
}

/**
 * Consulta el endpoint de salud para validar conectividad.
 * @returns {Promise<void>}
 */
async function checkHealth() {
  setStatus("Consultando /health...");

  try {
    const response = await apiRequest("/health", { method: "GET" });
    setStatus("Health check exitoso.", "ok", response);
  } catch (error) {
    setStatus(error.message, "error");
  }
}

/**
 * Consulta el clima por ciudad usando el formulario.
 * @param {SubmitEvent} event - Evento submit del formulario de clima.
 * @returns {Promise<void>}
 */
async function handleWeatherSubmit(event) {
  event.preventDefault();

  const city = ui.weatherCityInput.value.trim();
  if (!city) {
    setStatus("Debes escribir una ciudad para consultar el clima.", "error");
    return;
  }

  setStatus(`Consultando clima para "${city}"...`);

  try {
    const response = await apiRequest(
      `/api/weather?city=${encodeURIComponent(city)}`,
      { method: "GET" }
    );

    // La API devuelve { message, data }, por eso se guarda response.data.
    state.lastWeather = response.data;
    renderWeather(state.lastWeather);
    setStatus(response.message || "Consulta de clima exitosa.", "ok", response);
  } catch (error) {
    renderWeather(null);
    setStatus(error.message, "error");
  }
}

/**
 * Carga todas las ciudades favoritas registradas en la API.
 * @returns {Promise<void>}
 */
async function loadCities() {
  setStatus("Cargando ciudades favoritas...");

  try {
    const response = await apiRequest("/api/cities", { method: "GET" });
    renderCities(response.data || []);
    setStatus("Listado de ciudades cargado.", "ok", {
      total: response.total,
      message: response.message,
    });
  } catch (error) {
    renderCities([]);
    setStatus(error.message, "error");
  }
}

/**
 * Crea una ciudad favorita usando los datos del formulario.
 * @param {SubmitEvent} event - Evento submit del formulario de ciudad.
 * @returns {Promise<void>}
 */
async function handleCityCreate(event) {
  event.preventDefault();

  const payload = {
    city: ui.cityNameInput.value.trim(),
    // Se envia nickname solo si tiene contenido para respetar la API.
    ...(ui.cityNicknameInput.value.trim()
      ? { nickname: ui.cityNicknameInput.value.trim() }
      : {}),
    isActive: ui.cityIsActiveInput.checked,
  };

  if (!payload.city) {
    setStatus("El campo ciudad es obligatorio.", "error");
    return;
  }

  setStatus(`Registrando ciudad "${payload.city}"...`);

  try {
    const response = await apiRequest("/api/cities", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    setStatus(response.message || "Ciudad registrada.", "ok", response);
    ui.cityForm.reset();
    ui.cityIsActiveInput.checked = true;
    await loadCities();
  } catch (error) {
    setStatus(error.message, "error");
  }
}

/**
 * Cambia el estado isActive de una ciudad usando PATCH.
 * @param {string} id - ID del registro.
 * @param {boolean} nextIsActive - Nuevo valor para isActive.
 * @returns {Promise<void>}
 */
async function updateCityActiveState(id, nextIsActive) {
  setStatus(`Actualizando estado de la ciudad (${id})...`);

  try {
    const response = await apiRequest(`/api/cities/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: nextIsActive }),
    });

    setStatus(response.message || "Ciudad actualizada.", "ok", response);
    await loadCities();
  } catch (error) {
    setStatus(error.message, "error");
  }
}

/**
 * Elimina una ciudad favorita por ID.
 * @param {string} id - ID del registro.
 * @returns {Promise<void>}
 */
async function deleteCity(id) {
  setStatus(`Eliminando ciudad (${id})...`);

  try {
    const response = await apiRequest(`/api/cities/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });

    setStatus(response.message || "Ciudad eliminada.", "ok", response);
    await loadCities();
  } catch (error) {
    setStatus(error.message, "error");
  }
}

/**
 * Usa delegacion de eventos para manejar botones creados dinamicamente
 * dentro de la lista de ciudades.
 * @param {MouseEvent} event - Click dentro del contenedor de ciudades.
 * @returns {Promise<void>}
 */
async function handleCitiesListClick(event) {
  const target = event.target;

  // Se valida que el click venga de un boton dentro de un item.
  if (!(target instanceof HTMLButtonElement)) {
    return;
  }

  const action = target.dataset.action;
  const container = target.closest("[data-city-id]");

  if (!action || !container) {
    return;
  }

  const id = container.getAttribute("data-city-id");
  if (!id) {
    return;
  }

  const cityRecord = state.cities.find((item) => item.id === id);
  if (!cityRecord) {
    setStatus("No se encontro la ciudad seleccionada en el estado local.", "error");
    return;
  }

  if (action === "toggle-active") {
    await updateCityActiveState(id, !cityRecord.isActive);
    return;
  }

  if (action === "delete-city") {
    const confirmed = window.confirm(
      `¿Eliminar "${cityRecord.nickname}" (${cityRecord.city})?`
    );

    if (!confirmed) {
      return;
    }

    await deleteCity(id);
  }
}

/**
 * Copia la ultima ciudad consultada en el formulario de registro.
 * Esto acelera el flujo: buscar clima -> guardar favorita.
 * @returns {void}
 */
function fillCityFormFromLastWeather() {
  if (!state.lastWeather) {
    setStatus("Primero consulta el clima de una ciudad.", "error");
    return;
  }

  ui.cityNameInput.value = state.lastWeather.city || "";

  // Solo se autocompleta nickname si estaba vacio para no sobrescribir al usuario.
  if (!ui.cityNicknameInput.value.trim()) {
    ui.cityNicknameInput.value = state.lastWeather.city || "";
  }

  setStatus("Formulario de ciudad completado con la ultima consulta.", "ok");
}

/**
 * Registra todos los listeners de la interfaz.
 * @returns {void}
 */
function bindEvents() {
  ui.healthBtn.addEventListener("click", checkHealth);
  ui.reloadCitiesBtn.addEventListener("click", loadCities);
  ui.weatherForm.addEventListener("submit", handleWeatherSubmit);
  ui.cityForm.addEventListener("submit", handleCityCreate);
  ui.fillFromWeatherBtn.addEventListener("click", fillCityFormFromLastWeather);
  ui.citiesList.addEventListener("click", handleCitiesListClick);
}

/**
 * Inicializa la aplicacion.
 * Se renderizan estados vacios y se intenta cargar la lista de ciudades.
 * @returns {Promise<void>}
 */
async function init() {
  bindEvents();
  renderWeather(null);
  renderCities([]);
  await loadCities();
}

init();
