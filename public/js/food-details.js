// elementos del HTML
const panelBox     = document.getElementById('food-detail');
const panelName    = document.getElementById('detail-name');
const panelClose   = document.getElementById('detail-close');
const panelForm    = document.getElementById('detail-form');
const panelQty     = document.getElementById('detail-qty');
const panelServing = document.getElementById('detail-serving');
const panelMeal    = document.getElementById('detail-meal');

// los 4 numeritos de la vista previa
const preview = {
  calories: document.getElementById('pv-calories'),
  protein:  document.getElementById('pv-protein'),
  carbs:    document.getElementById('pv-carbs'),
  fat:      document.getElementById('pv-fat')
};

// Eestado
// el alimento que está abierto ahora (lo que devuelve /api/foods/:id)
// { id, name, brand, servings: [{ description, metricAmount, metricUnit, calories, protein, carbs, fat }] }
let currentFood = null;


//Abrir el panel 
// nutrition.js la llama asi: openFood(food.id)
async function openFood(id) {
  panelBox.hidden = false;
  panelName.textContent = 'Loading...';
  panelServing.replaceChildren();          // vacía las unidades del alimento anterior
  currentFood = null;

  try {
    const res  = await fetch('/api/foods/' + encodeURIComponent(id));
    const data = await res.json();

    if (!res.ok) {
      panelName.textContent = data.error || 'Could not load this food';
      return;
    }

    currentFood = data;
    panelName.textContent = data.brand ? data.name + ' (' + data.brand + ')' : data.name;
    fillServings();
    panelQty.value = 1;
    updatePreview();
    panelBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (err) {
    panelName.textContent = 'Could not reach the server.';
  }
}

// Llenar el <select> de unidades 
// Cada porcion de FatSecret es una opcion ("1 cup", "100 g" etc..)
// value = su posición en el array (0, 1, 2...).
// Si alguna porción esta medida en gramos, agregamos también la opcian "grams".
function fillServings() {
  let index = 0;
  for (const s of currentFood.servings) {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = s.description;
    panelServing.append(option);
    index++;
  }

  if (gramServing()) {
    const option = document.createElement('option');
    option.value = 'g';
    option.textContent = 'grams (g)';
    panelServing.append(option);
  }
}

// busca la primera porcion que traiga su peso en gramos
// convertir gramos a macros
function gramServing() {
  for (const s of currentFood.servings) {
    if (s.metricUnit === 'g' && s.metricAmount > 0) return s;
  }
  return null;
}


// La matemática
// Devuelve q porcion se usa, cuantas veces y los macros finales.
// Metodo:
//   Porcion:  2 × "1 cup" (150 kcal)  → factor = 2      → 300 kcal
//   Gramos:   80 g, y la porcion de referencia es 100 g → factor = 0.8 → 0.8 × sus macros
function calculate() {
  const qty    = Number(panelQty.value) || 0;
  const choice = panelServing.value;

  let serving, factor, unit;
  if (choice === 'g') {
    serving = gramServing();
    factor  = qty / serving.metricAmount;
    unit    = 'g';
  } else {
    serving = currentFood.servings[Number(choice)];
    factor  = qty;
    unit    = 'serving';
  }

  return {
    serving, unit, quantity: qty,
    calories: serving.calories * factor,
    protein:  serving.protein  * factor,
    carbs:    serving.carbs    * factor,
    fat:      serving.fat      * factor
  };
}

// Se recalcula cada vez que cambias la cantidad o la unidad.
function updatePreview() {
  if (!currentFood) return;
  const r = calculate();
  preview.calories.textContent = Math.round(r.calories);
  preview.protein.textContent  = Math.round(r.protein) + ' g';
  preview.carbs.textContent    = Math.round(r.carbs) + ' g';
  preview.fat.textContent      = Math.round(r.fat) + ' g';
}

panelQty.addEventListener('input', updatePreview);       // al escribir
panelServing.addEventListener('change', function () {
  // al pasar a gramos, sugerir 100; al volver a porcion, sugerir 1
  panelQty.value = panelServing.value === 'g' ? 100 : 1;
  updatePreview();
});


//Cerrar 
panelClose.addEventListener('click', function () {
  panelBox.hidden = true;
  currentFood = null;
});


// Add to plate" 
// Manda al servidor exactamente los campos que espera controllers/foodLog.js (addFood)
panelForm.addEventListener('submit', async function (e) {
  e.preventDefault();                       // no recargar con el submit normal
  if (!currentFood) return;

  const r = calculate();
  if (r.quantity <= 0) return;

  const date = document.getElementById('date').value;

  const body = {
    date:  date,
    meal: {
      number: Number(panelMeal.value),
      name:   panelMeal.options[panelMeal.selectedIndex].text
    },
    foodId: currentFood.id,
    name:   currentFood.name,
    brand:  currentFood.brand,
    servingDescription: r.serving.description,
    quantity: r.quantity,
    unit:     r.unit,
    calories: r.calories,
    protein:  r.protein,
    carbs:    r.carbs,
    fat:      r.fat
  };

  try {
    const res = await fetch('/api/food-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();

    if (!res.ok) {
      alert(data.error || 'Could not save');
      return;
    }
    // reload para q salga el mismo dia
    window.location.href = '/nutrition?date=' + encodeURIComponent(date);
  } catch (err) {
    alert('Could not reach the server.');
  }
});