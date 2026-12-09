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
 const { final: bodyFat } = bodyFatEstimates(sex, checkIn);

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
// estimacion entre los 3 tipos de % fat estimacion y el promedio 
function bodyFatEstimates(sex, checkIn){
  const navy =  navyBodyFat(sex, checkIn.heightCm, checkIn.measurementsCm);
  const photo = checkIn.bodyFatPhotoEstimate;
  const self = checkIn.bodyFatSelfEstimate;
  
  let sum = 0;
  let weights = 0;
  //formula con la entrada de datos mas confiabilidad 
  if (navy) {
    sum = sum + navy * 0.5; 
    weights = weights + 0.5;
  }
  //esta depende de como se suba la foto  
  if (photo) {
    sum = sum + photo * 0.3;
    weights = weights + 0.3;
  }
  //menos objetiva xq depende como se ve el atleta cuestion de perspectiva
  if (self) {
    sum = sum + self * 0.2;
    weights = weights + 0.2;
  }

  let final = null;
  if (weights > 0) {
    final = sum / weights;
  }

  return { navy, photo, self, final}
}
//Compara las % body fat y te muestra las diferencias 
function startingSnapshot(athlete, checkIn) {
  const est = bodyFatEstimates(athlete.account.sex, checkIn);
  if (!est.final || !checkIn.weightKg) 
    return null;

  const fatMassKg  = checkIn.weightKg * (est.final / 100);
  const leanMassKg = checkIn.weightKg - fatMassKg;

  // percepcion: tu guess body fat vs Navy + IA based on the photos
  const objective = [est.navy, est.photo].filter(Boolean);
  let perception = null;
  if (est.self && objective.length) {
    const dataAvg = objective.reduce((a, b) => a + b, 0) / objective.length;
    const diff = est.self - dataAvg;
    if (diff >= 3) {
      perception = `You see yourself at ${est.self}%, but the data points to ~${Math.round(dataAvg)}%. 
      You're leaner than you think!`;
    } else if (diff <= -3) {
      perception = `You estimated ${est.self}%, and the data points to ~${Math.round(dataAvg)}%. 
      Knowing your real starting point is your first win!`;
    } else {
      perception = `Your estimate of ${est.self}% matches the data. You know your body well!`;
    }
  }

  const goalMessages = {
    'Lose-Fat':     'Your goal: drop fat mass while protecting your lean mass.',
    'Build-Muscle': 'Your goal: grow your lean mass.',
    'Compete':      'Your goal: peak lean mass with minimal fat on stage day.'
  };

  return {
    estimates: [
      { label: 'How you see yourself', value: est.self },
      { label: 'AI photo analysis',    value: est.photo },
      { label: 'Your measurements',    value: est.navy }
    ],
    final: Math.round(est.final * 10) / 10,
    fatMassKg, leanMassKg,
    perception,
    goalMessage: goalMessages[athlete.goals.primary] || 'Your goal: build a stronger, healthier body.'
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

module.exports = { buildPlan, defaultPlanName, getAge, navyBodyFat, mealNames, bodyFatEstimates,startingSnapshot};