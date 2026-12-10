const FoodLog = require('../models/foodLog');

// escapa caracteres especiales regex
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// FoodLog guarda el total que comio 
// asi que dividimos entre la cantidad para tener el valor de 1 unidad
function perUnit(value, quantity) {
  const v = Number(value) || 0;
  return quantity > 0 ? v / quantity : v;
}

// convierte un FoodLog en una porcion con el mismo formato que FatSecret
function toServing(log) {
  const qty = Number(log.quantity) || 1;
  const isGrams = log.unit === 'g';
  const factor = isGrams ? 100 : 1; // en gramos mostramos por 100 g

  return {
    id: 'local',
    description: isGrams ? '100 g' : (log.servingDescription || '1 serving'),
    metricAmount: isGrams ? 100 : null,
    metricUnit: isGrams ? 'g' : null,
    calories: Math.round(perUnit(log.calories, qty) * factor),
    protein: Math.round(perUnit(log.protein, qty) * factor * 10) / 10,
    carbs: Math.round(perUnit(log.carbs, qty) * factor * 10) / 10,
    fat: Math.round(perUnit(log.fat, qty) * factor * 10) / 10
  };
}

async function searchLocalFoods(query) {
  const docs = await FoodLog.aggregate([
    { $match: { name: { $regex: escapeRegex(query), $options: 'i' } } },
    { $sort: { createdAt: -1 } },
    // un solo resultado por alimento (sin repetidos)
    { $group: {
        _id: { name: '$name', brand: '$brand', serving: '$servingDescription', unit: '$unit' },
        doc: { $first: '$$ROOT' }
    } },
    { $limit: 10 }
  ]);

  const foods = [];
  for (const item of docs) {
    const log = item.doc;
    const s = toServing(log);
    foods.push({
      id: 'local-' + log._id,
      name: log.name,
      brand: log.brand || null,
      description: `Per ${s.description} - Calories: ${s.calories}kcal | Fat: ${s.fat}g | Carbs: ${s.carbs}g | Protein: ${s.protein}g`
    });
  }
  return { total: foods.length, foods };
}

async function getLocalFood(localId) {
  const log = await FoodLog.findById(localId.replace('local-', '')).lean();
  if (!log) return null;
  return { id: 'local-' + log._id, name: log.name, brand: log.brand || null, servings: [toServing(log)] };
}

module.exports = { searchLocalFoods, getLocalFood };