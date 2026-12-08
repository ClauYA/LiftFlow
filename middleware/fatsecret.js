let cached = { token: null, expiresAt: 0 };
//comunicacion servidor a servidor desde las credenciales de mi cuenta
//con Oauth2 de fat secret
async function getToken() {
  if (cached.token && Date.now() < cached.expiresAt) 
    return cached.token;
  //codificacion en base 64, base estandar de autorization
  const basic = Buffer.from(
    `${process.env.FATSECRET_CLIENT_ID}:${process.env.FATSECRET_CLIENT_SECRET}`
  ).toString('base64');
  //pedimos el token
  const res = await fetch('https://oauth.fatsecret.com/connect/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({ grant_type: 'client_credentials', scope: 'basic' })
  });
  if (!res.ok) throw new Error(`FatSecret token error (${res.status})`);
  //guardamos el token
  const data = await res.json();
  cached = { token: data.access_token, expiresAt: Date.now() + (data.expires_in - 60) * 1000 };
  return cached.token;
}

//llamamos al API con el token q tenemos guardado metodo search food with autocomplete
async function searchFoods(query, page = 0) {
  const token = await getToken();

  const res = await fetch('https://platform.fatsecret.com/rest/server.api', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({
      //endopoint
      method: 'foods.search',
      search_expression: query,
      page_number: String(page),
      max_results: '10',
      format: 'json'
    })
  });

  const data = await res.json();
  if (data.error) throw new Error(data.error.message || 'FatSecret error');

  // Con un solo resultado, FatSecret devuelve un objeto en vez de un array
  const list = data.foods && data.foods.food ? [].concat(data.foods.food) : [];

  return {
    total: Number((data.foods && data.foods.total_results) || 0),
    foods: list.map(f => ({
      id: f.food_id,
      name: f.food_name,
      brand: f.brand_name || null,
      description: f.food_description
    }))
  };
}

// obtenemos la comida seleccionada
async function getFood(foodId) {
  const token = await getToken();
  const res = await fetch('https://platform.fatsecret.com/rest/server.api', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({
      method: 'food.get.v4',
      food_id: String(foodId),
      format: 'json'
    })
  });
  const data = await res.json();
    if (data.error) throw new Error(data.error.message || 'FatSecret error');

    const f = data.food;
    // FatSecret devuelve un objeto, no un array con una sola porcion
    const servings = [].concat(f.servings?.serving || []).map(s => ({
      id: s.serving_id,
      description: s.serving_description,
      metricAmount: Number(s.metric_serving_amount) || null,   
      metricUnit: s.metric_serving_unit || null,               
      calories: Number(s.calories) || 0,
      protein: Number(s.protein) || 0,
      carbs: Number(s.carbohydrate) || 0,
      fat: Number(s.fat) || 0
    }));

    return { id: f.food_id, name: f.food_name, brand: f.brand_name || null, servings };
}

module.exports = { searchFoods, getFood };