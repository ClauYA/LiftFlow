//EXCEL formulas
//índice = días de gym por semana (0-7)
const ACTIVITY_BY_DAYS = [1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.8];

// estilo de vida sube o baja un poco
const LIFESTYLE_ADJUST = { VeryLow: -0.1, Low: 0, Active: 0.1, VeryActive: 0.2 };

function activityMultiplier(daysPerWeek, dailyActivity) {
  const base = ACTIVITY_BY_DAYS[daysPerWeek] ?? 1.2;
  const m = base + (LIFESTYLE_ADJUST[dailyActivity] ?? 0);
  return Math.min(1.9, Math.max(1.2, Math.round(m * 10) / 10));
}
 
// BMR bodyFat en % , no en decimal y masa magra
function BMR({ weightKg, bodyFat, age, sex }) {
  const fmKg  = weightKg * bodyFat / 100;
  const ffmKg = weightKg - fmKg;
  const bmr = 13.587 * ffmKg + 9.613 * fmKg - 3.351 * age + 674 + (sex === 'Masculine' ? 198 : 0);
  return { fmKg, ffmKg, bmr };
}

// Semanas para la competencia y si el ritmo es realista 
function prepTimeline({ weightKg, ffmKg, sex, targetDate }) {
  const weeksOut = (new Date(targetDate) - Date.now()) / (7 * 24 * 60 * 60 * 1000);
  const stageBf = sex === 'Masculine' ? 0.05 : 0.11;        // % aproximado de escenario
  const stageWeight = (ffmKg * 0.98) / (1 - stageBf);       // asume perder ~2% de masa magra
  const toLoseKg = Math.max(0, weightKg - stageWeight);
  const ratePct = weeksOut > 0 ? (toLoseKg / weeksOut) / weightKg * 100 : null;

  let warning = null;
  if (ratePct > 1)        warning = 'Timeline too tight: needs more than 1% bodyweight per week.';
  else if (ratePct > 0.7) warning = 'Tight timeline: little room for plateaus.';

  return {
    weeksOut: Math.round(weeksOut),
    stageWeight: Math.round(stageWeight * 10) / 10,
    toLoseKg: Math.round(toLoseKg * 10) / 10,
    ratePct: ratePct ? Math.round(ratePct * 100) / 100 : null,
    warning
  };
}

// % de ajuste calórico 
function calorieAdjustment({ goal, level, isPrep, wantToCompete }) {
  if (isPrep) return -0.20;   // punto de partida; luego manda la báscula
  if (goal === 'Lose-Fat') return -0.20;
  if (goal === 'Build-Muscle' || (wantToCompete && !isPrep)) {
    // off-season: superávit pequeño; los avanzados ganan músculo más lento
    return level === 'Beginner' ? 0.10 : 0.05;
  }
  return 0;
}

// Macros en g/kg
function macrosGrams({ calories, weightKg, ffmKg, sex, inDeficit, isPrep }) {
  // prep: 2.3–3.1 g por kg de masa MAGRA (Helms 2014); uso 2.6
  const proteinG = isPrep ? ffmKg * 2.6 : weightKg * (inDeficit ? 2.2 : 1.8);
  // grasa mínima para salud hormonal; las mujeres un poco más
  let fatPerKg = sex === 'Female' ? 0.9 : 0.8;
  if (isPrep) fatPerKg = fatPerKg * 0.85;
  const fatG = weightKg * fatPerKg;
  const carbsG = Math.max(0, (calories - proteinG * 4 - fatG * 9) / 4);
  return {
    proteinG: Math.round(proteinG),
    fatG: Math.round(fatG),
    carbsG: Math.round(carbsG)
  };
}

// Macros metodo en PORCIONES
const EXCHANGES = {
  dairy:   { c: 12, p: 8,   f: 2.5 },
  protein: { c: 0,  p: 7,   f: 4 },
  carbs:   { c: 15, p: 2.5, f: 0 },
  fat:     { c: 0,  p: 0,   f: 5 },
  fruit:   { c: 15, p: 0,   f: 0 }
};

function toPortions({ proteinG, carbsG, fatG }, fixed) {
  const fx = fixed || { veggies: 5, fruit: 2, dairy: 1 };
  const E = EXCHANGES;
  // carbos -> proteínas -> grasas
  const carbs   = Math.max(0, Math.round((carbsG - fx.fruit * E.fruit.c - fx.dairy * E.dairy.c) / E.carbs.c));
  const protein = Math.max(0, Math.round((proteinG - fx.dairy * E.dairy.p - carbs * E.carbs.p) / E.protein.p));
  const fat     = Math.max(0, Math.round((fatG - fx.dairy * E.dairy.f - protein * E.protein.f) / E.fat.f));
  const portions = { veggies: fx.veggies, fruit: fx.fruit, dairy: fx.dairy, carbs, protein, fat };

  // data real vs objetivo
  const realP = fx.dairy * E.dairy.p + carbs * E.carbs.p + protein * E.protein.p;
  const realC = fx.fruit * E.fruit.c + fx.dairy * E.dairy.c + carbs * E.carbs.c;
  const realF = fx.dairy * E.dairy.f + protein * E.protein.f + fat * E.fat.f;
  const real = { proteinG: realP, carbsG: realC, fatG: realF, calories: realP * 4 + realC * 4 + realF * 9 };

  return { portions, real };
}

// split by Nro meals
function splitByMeals(portions, weights) {
  let total = 0;
  for (const w of weights) total += w;
  return weights.map(function (w) {
    const meal = {};
    for (const group in portions) {
      meal[group] = Math.round(portions[group] * w / total * 2) / 2;   // redondea a 0.5
    }
    return meal;
  });
}

module.exports = {
  activityMultiplier, BMR, prepTimeline,
  calorieAdjustment, macrosGrams, toPortions, splitByMeals
};