const checkIn = require('../models/checkIn');
const N = require('./plan-nutrition-formulas');


// edad con la fecha de nacimiento
function getAge(birthday) {
  const diff = Date.now() - new Date(birthday).getTime();
  return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
}

// % grasa con el método Navy (medidas en cm)
function navyBodyFat(sex, heightCm, m) {
  if (!m?.waist || !m?.neck || !heightCm) 
    return null;
  if (sex === 'Masculine') {
    return 495 / (1.0324 - 0.19077 * Math.log10(m.waist - m.neck) + 0.15456 * Math.log10(heightCm)) - 450;
  }
  if (!m.hips) return null;
  return 495 / (1.29579 - 0.35004 * Math.log10(m.waist + m.hips - m.neck) + 0.22100 * Math.log10(heightCm)) - 450;
}
//training
function getSplit(days) {
  if (days <= 3) return 'Full body';
  if (days === 4) return 'Upper/Lower';
  return 'Push/Pull/Legs';
}

// nombre del Plan
function defaultPlanName(phase, athlete) {
  const year = new Date().getFullYear();
  const names = {
    prep:        `Prep ${athlete.goals?.sport || ''} ${year}`.replace('  ', ' '),
    cut:         `Fat loss ${year}`,
    bulk:        `Off-season ${year}`,
    maintenance: `Maintenance ${year}`,
    'post-show': `Post-show ${year}`
  };
  return names[phase];
}

function buildPlan(athlete, checkIn) {
  const sex    = athlete.account.sex;
  const age    = getAge(athlete.account.birthdayDate);
  const weight = checkIn.weightKg;
  const height = checkIn.heightCm;

  //  % de grasa: medidas ingresadas por el usuario
  const navy = navyBodyFat(sex, height, checkIn.measurementsCm);
  const self = checkIn.bodyFatSelfEstimate;
  const sources = [];
  if (navy) sources.push([navy, 0.5]);
  if (checkIn.bodyFatPhotoEstimate && checkIn.photoAnalysis?.confidence !== 'low') sources.push([checkIn.bodyFatPhotoEstimate, 0.3]);
  if (self) sources.push([self, 0.2]);

  let bodyFat = null;
  if (sources.length) {
    let sum = 0, weights = 0;
    for (const [value, w] of sources) { sum += value * w; weights += w; }
    bodyFat = sum / weights;
  }
  const bf = bodyFat || (sex === 'Masculine' ? 20 : 28);

  // calorías (método BMR IIAFF  Excel)
  const { fmKg, ffmKg, bmr } = N.BMR({ weightKg: weight, bodyFat: bf, age, sex });
  const activity = N.activityMultiplier(athlete.availability.daysPerWeek, athlete.background.dailyActivity);
  const tdee = bmr * activity * 1.1;

  let prep = null;
  if (athlete.goals.wantToCompete && athlete.goals.targetDate) {
    prep = N.prepTimeline({ weightKg: weight, ffmKg, sex, targetDate: athlete.goals.targetDate });
  }
  const isPrep = !!prep && prep.weeksOut <= 20;

  const adjustment = N.calorieAdjustment({
    goal: athlete.goals.primary,
    level: athlete.background.level,
    isPrep,
    wantToCompete: athlete.goals.wantToCompete
  });
  const calories = Math.round(tdee * (1 + adjustment));

  // macros y porciones 
  const macros = N.macrosGrams({ calories, weightKg: weight, ffmKg, sex, inDeficit: adjustment < 0, isPrep });
  const method = (isPrep || athlete.nutritionPreferences.approach === 'flexible') ? 'grams' : 'portions';

  let portions = null;
  let perMeal = null;
  if (method === 'portions') {
    const result = N.toPortions(macros);
    portions = result.portions;
    const meals = athlete.nutritionPreferences.mealsPerDay || 4;
    perMeal = N.splitByMeals(result.portions, Array(meals).fill(1));
  }

  // fase 
  let phase = 'maintenance';
  if (isPrep) phase = 'prep';
  else if (adjustment < 0) phase = 'cut';
  else if (adjustment > 0) phase = 'bulk';

  return {
    phase,
    targets: {
      bodyFat: Math.round(bf * 10) / 10,
      ffmKg: Math.round(ffmKg * 10) / 10,
      fmKg: Math.round(fmKg * 10) / 10,
      bmr: Math.round(bmr),
      activity,
      tdee: Math.round(tdee),
      adjustment,
      calories,
      ...macros
    },
    nutrition: { method, portions, perMeal },
    prep,
    training: {
      daysPerWeek: athlete.availability.daysPerWeek,
      minutesPerSession: athlete.availability.minutesPerSession,
      split: getSplit(athlete.availability.daysPerWeek)
    }
  };
}

const DEFAULT_MEAL_NAMES = {
  1: ['Meal'],
  2: ['Breakfast', 'Dinner'],
  3: ['Breakfast', 'Lunch', 'Dinner'],
  4: ['Breakfast', 'Lunch', 'Snack', 'Dinner'],
  5: ['Breakfast', 'Snack 1', 'Lunch', 'Snack 2', 'Dinner'],
  6: ['Breakfast', 'Snack 1', 'Lunch', 'Snack 2', 'Dinner','Snack 3']
};
//funcion para si la cantidad de comidas q eligio
function mealNames(count) {
  if (DEFAULT_MEAL_NAMES[count]) return DEFAULT_MEAL_NAMES[count];
  return Array.from({ length: count }, (_, i) => `Meal ${i + 1}`);
}

module.exports = { buildPlan, defaultPlanName, getAge, navyBodyFat, mealNames };