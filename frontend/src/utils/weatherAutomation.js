/**
 * Weather Automation using Open-Meteo (free, no API key required).
 * Maps live temperature, precipitation/code, and humidity into VESH weather presets
 * so outfit suggestions automatically adapt when weather changes.
 */

const CACHE_KEY = 'vesh_weather_cache_v1';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

export function mapToVeshWeather({ tempC, weatherCode, humidity = 50 }) {
  // Rain / drizzle / thunderstorm WMO codes
  const isRainy =
    (weatherCode >= 51 && weatherCode <= 67) ||
    (weatherCode >= 80 && weatherCode <= 82) ||
    weatherCode >= 95;

  if (isRainy || (humidity >= 78 && tempC >= 24)) {
    return 'Humid / Monsoon';
  }
  if (tempC <= 13) {
    return 'Chilly Winter';
  }
  if (tempC <= 20) {
    return 'Cool & Breezy';
  }
  if (tempC <= 26) {
    return 'Mild Evening';
  }
  return 'Warm & Sunny';
}

export function describeWeatherCode(code) {
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code <= 48) return 'Misty / Foggy';
  if (code <= 57) return 'Light drizzle';
  if (code <= 67) return 'Rainy';
  if (code <= 77) return 'Snow / Chilly';
  if (code <= 82) return 'Rain showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Mild weather';
}

export function getCachedWeather() {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.fetchedAt > CACHE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveWeatherCache(data) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

export async function fetchWeatherByCoords(lat, lon, locationLabel = 'Your Location') {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}` +
    `&longitude=${encodeURIComponent(lon)}` +
    `&current=temperature_2m,relative_humidity_2m,weather_code&timezone=auto`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Could not fetch live weather right now.');
  }
  const json = await res.json();
  const current = json.current || {};
  const tempC = Math.round(current.temperature_2m ?? 24);
  const humidity = Math.round(current.relative_humidity_2m ?? 50);
  const weatherCode = current.weather_code ?? 0;

  const result = {
    location: locationLabel,
    tempC,
    humidity,
    weatherCode,
    condition: describeWeatherCode(weatherCode),
    veshWeather: mapToVeshWeather({ tempC, weatherCode, humidity }),
    fetchedAt: Date.now(),
  };
  saveWeatherCache(result);
  return result;
}

export async function fetchWeatherByCity(cityName) {
  const query = cityName.trim();
  if (!query) throw new Error('Please enter a city name.');

  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`
  );
  if (!geoRes.ok) {
    throw new Error('Could not look up that city right now.');
  }
  const geo = await geoRes.json();
  const match = geo.results?.[0];
  if (!match) {
    throw new Error(`Could not find weather for "${query}". Try a nearby major city.`);
  }

  const label = [match.name, match.admin1 || match.country].filter(Boolean).join(', ');
  return fetchWeatherByCoords(match.latitude, match.longitude, label);
}

export function detectBrowserWeather() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser. Try entering your city.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const data = await fetchWeatherByCoords(
            pos.coords.latitude,
            pos.coords.longitude,
            'Local Forecast'
          );
          resolve(data);
        } catch (err) {
          reject(err);
        }
      },
      () => {
        reject(new Error('Location access was declined. Enter a city name to sync weather.'));
      },
      { timeout: 8000 }
    );
  });
}
