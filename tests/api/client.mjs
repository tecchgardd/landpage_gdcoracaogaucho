// Cliente HTTP dos testes de API: guarda os cookies (sessão da equipe, do aluno e do visitante) como um navegador.
export const BASE = process.env.API_BASE_URL ?? 'http://localhost:3147';
export function client() {
  const jar = new Map();
  async function call(method, path, body) {
    const headers = { origin: BASE, 'content-type': 'application/json' };
    if (jar.size) headers.cookie = [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
    const response = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), redirect: 'manual' });
    for (const line of response.headers.getSetCookie?.() ?? []) {
      const [pair, ...attrs] = line.split(';');
      const [name, ...rest] = pair.split('=');
      const value = rest.join('=');
      if (/max-age=0/i.test(attrs.join(';')) || !value) jar.delete(name.trim()); else jar.set(name.trim(), value);
    }
    const text = await response.text();
    let json; try { json = text ? JSON.parse(text) : undefined; } catch { json = text; }
    return { status: response.status, body: json };
  }
  return {
    jar,
    get: path => call('GET', path),
    post: (path, body) => call('POST', path, body),
    cmd: async (name, ...args) => {
      const result = await call('POST', `/api/painel/comandos/${name}`, { args });
      if (result.status >= 400) { const error = new Error(`${name} → ${result.status}: ${result.body?.message ?? JSON.stringify(result.body)}`); error.status = result.status; error.body = result.body; throw error; }
      return result.body?.data;
    },
    raw: (name, ...args) => call('POST', `/api/painel/comandos/${name}`, { args }),
    state: async () => (await call('GET', '/api/painel/estado')).body
  };
}
