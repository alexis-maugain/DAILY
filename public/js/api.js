// Accès aux données de DAILY. Tout se passe dans le navigateur (voir core/routes.js) :
// il n'y a pas de serveur à joindre.
import { handle } from './core/routes.js';

export class ApiError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function api(path, { method = 'GET', body } = {}) {
  try {
    const out = await handle(method, path, body ? JSON.parse(JSON.stringify(body)) : {});
    // Copie : les vues ne modifient jamais l'état enregistré par erreur.
    return JSON.parse(JSON.stringify(out ?? {}));
  } catch (err) {
    if (err.status) throw new ApiError(err.status, err.message, err.code);
    console.error(err);
    throw new ApiError(500, 'Erreur inattendue.');
  }
}

export const get = (p) => api(p);
export const post = (p, body = {}) => api(p, { method: 'POST', body });
export const put = (p, body = {}) => api(p, { method: 'PUT', body });
export const del = (p) => api(p, { method: 'DELETE' });
