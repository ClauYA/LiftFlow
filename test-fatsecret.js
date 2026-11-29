require('dotenv').config();

const id = process.env.FATSECRET_CLIENT_ID;
const sc = process.env.FATSECRET_CLIENT_SECRET;
const url = 'https://oauth.fatsecret.com/connect/token';

async function attempt(label, headers, params) {
  const res = await fetch(url, { method: 'POST', headers, body: new URLSearchParams(params) });
  const body = await res.json();
  console.log(label, '->', res.status, body.access_token ? 'Token OK' : JSON.stringify(body));
}

(async () => {
  const basic = 'Basic ' + Buffer.from(`${id}:${sc}`).toString('base64');
  const form  = { 'Content-Type': 'application/x-www-form-urlencoded' };

  await attempt('A) Basic + scope basic', { ...form, Authorization: basic }, { grant_type: 'client_credentials', scope: 'basic' });
  await attempt('B) Basic, sin scope',    { ...form, Authorization: basic }, { grant_type: 'client_credentials' });
  await attempt('C) Credenciales en el body', form, { grant_type: 'client_credentials', client_id: id, client_secret: sc, scope: 'basic' });
})();

function check(name, value) {
  if (!value) return console.log(name, '-> NO está definida');
  const odd = [...value].map((c, i) => ({ c, i })).filter(x => /[^A-Za-z0-9]/.test(x.c));
  console.log(
    name, '-> longitud:', value.length,
    '| caracteres raros:', odd.length
      ? odd.map(x => `posición ${x.i} (código ${x.c.charCodeAt(0)})`).join(', ')
      : 'ninguno'
  );
}

check('FATSECRET_CLIENT_ID', process.env.FATSECRET_CLIENT_ID);
check('FATSECRET_CLIENT_SECRET', process.env.FATSECRET_CLIENT_SECRET);