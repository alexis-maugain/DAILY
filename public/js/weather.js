// Météo du jour via Open-Meteo (gratuit, sans clé). La ville choisie est gardée dans le navigateur.
const KEY = 'daily.city.v1';
const DEFAULT = { name: 'Paris', lat: 48.85, lon: 2.35 };

const CODES = {
  0: ['Ciel dégagé', '☀️'], 1: ['Plutôt dégagé', '🌤️'], 2: ['Partiellement nuageux', '⛅'], 3: ['Couvert', '☁️'],
  45: ['Brouillard', '🌫️'], 48: ['Brouillard givrant', '🌫️'],
  51: ['Bruine légère', '🌦️'], 53: ['Bruine', '🌦️'], 55: ['Bruine dense', '🌧️'], 56: ['Bruine verglaçante', '🌧️'], 57: ['Bruine verglaçante', '🌧️'],
  61: ['Pluie faible', '🌦️'], 63: ['Pluie', '🌧️'], 65: ['Forte pluie', '🌧️'], 66: ['Pluie verglaçante', '🌧️'], 67: ['Pluie verglaçante', '🌧️'],
  71: ['Neige faible', '🌨️'], 73: ['Neige', '🌨️'], 75: ['Forte neige', '❄️'], 77: ['Grains de neige', '🌨️'],
  80: ['Averses', '🌦️'], 81: ['Averses', '🌧️'], 82: ['Fortes averses', '⛈️'], 85: ['Averses de neige', '🌨️'], 86: ['Averses de neige', '🌨️'],
  95: ['Orage', '⛈️'], 96: ['Orage avec grêle', '⛈️'], 99: ['Orage avec grêle', '⛈️'],
};

export function getCity() {
  try { return JSON.parse(localStorage.getItem(KEY)) || DEFAULT; } catch { return DEFAULT; }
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

export async function getWeather(city = getCity()) {
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1`;
  const j = await (await fetch(u)).json();
  const code = j.current?.weather_code;
  const [label, emoji] = CODES[code] || ['', '🌡️'];
  return {
    city: city.name,
    temp: Math.round(j.current.temperature_2m),
    label,
    emoji,
    max: Math.round(j.daily.temperature_2m_max[0]),
    min: Math.round(j.daily.temperature_2m_min[0]),
    rain: j.daily.precipitation_probability_max?.[0] ?? null,
  };
}
