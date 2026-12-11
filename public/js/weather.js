// Météo du jour via Open-Meteo (gratuit, sans clé).
// Ville : celle choisie à la main si tu en as choisi une, sinon ta position actuelle
// (le navigateur demande l'autorisation), sinon Nantes.
const KEY = 'daily.city.v1';
export const DEFAULT = { name: 'Nantes', lat: 47.22, lon: -1.55 };

const CODES = {
  0: ['Ciel dégagé', '☀️'], 1: ['Plutôt dégagé', '🌤️'], 2: ['Partiellement nuageux', '⛅'], 3: ['Couvert', '☁️'],
  45: ['Brouillard', '🌫️'], 48: ['Brouillard givrant', '🌫️'],
  51: ['Bruine légère', '🌦️'], 53: ['Bruine', '🌦️'], 55: ['Bruine dense', '🌧️'], 56: ['Bruine verglaçante', '🌧️'], 57: ['Bruine verglaçante', '🌧️'],
  61: ['Pluie faible', '🌦️'], 63: ['Pluie', '🌧️'], 65: ['Forte pluie', '🌧️'], 66: ['Pluie verglaçante', '🌧️'], 67: ['Pluie verglaçante', '🌧️'],
  71: ['Neige faible', '🌨️'], 73: ['Neige', '🌨️'], 75: ['Forte neige', '❄️'], 77: ['Grains de neige', '🌨️'],
  80: ['Averses', '🌦️'], 81: ['Averses', '🌧️'], 82: ['Fortes averses', '⛈️'], 85: ['Averses de neige', '🌨️'], 86: ['Averses de neige', '🌨️'],
  95: ['Orage', '⛈️'], 96: ['Orage avec grêle', '⛈️'], 99: ['Orage avec grêle', '⛈️'],
};

// Ville choisie à la main, ou null pour suivre la position actuelle.
export function savedCity() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}

export function useMyPosition() {
  localStorage.removeItem(KEY);
}

export async function findCity(query) {
  const u = `https://geocoding-api.open-meteo.com/v1/search?count=1&language=fr&format=json&name=${encodeURIComponent(query)}`;
  const j = await (await fetch(u)).json();
  const c = j.results?.[0];
  if (!c) return null;
  const city = { name: c.name, lat: Math.round(c.latitude * 100) / 100, lon: Math.round(c.longitude * 100) / 100 };
  localStorage.setItem(KEY, JSON.stringify(city));
  return city;
}

function currentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('indisponible'));
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000, maximumAge: 30 * 60_000 });
  });
}

// Nom de la ville correspondant à la position (BigDataCloud, service gratuit prévu pour être appelé depuis le navigateur).
async function cityName(lat, lon) {
  try {
    const u = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=fr`;
    const j = await (await fetch(u)).json();
    return j.city || j.locality || 'Ma position';
  } catch {
    return 'Ma position';
  }
}

// Renvoie la ville à utiliser et d'où elle vient : 'choisie', 'position' ou 'défaut'.
export async function resolveCity() {
  const saved = savedCity();
  if (saved) return { ...saved, from: 'choisie' };
  try {
    const p = await currentPosition();
    // Position arrondie à ~1 km : assez pour la météo, sans transmettre l'adresse exacte.
    const lat = Math.round(p.coords.latitude * 100) / 100;
    const lon = Math.round(p.coords.longitude * 100) / 100;
    return { name: await cityName(lat, lon), lat, lon, from: 'position' };
  } catch {
    return { ...DEFAULT, from: 'défaut' };
  }
}

export async function getWeather(city) {
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1`;
  const j = await (await fetch(u)).json();
  const [label, emoji] = CODES[j.current?.weather_code] || ['', '🌡️'];
  return {
    city: city.name,
    from: city.from,
    temp: Math.round(j.current.temperature_2m),
    label,
    emoji,
    max: Math.round(j.daily.temperature_2m_max[0]),
    min: Math.round(j.daily.temperature_2m_min[0]),
    rain: j.daily.precipitation_probability_max?.[0] ?? null,
  };
}
