const Athlete = require("../models/athlete");
const Plan = require("../models/Plan");
const NutritionPlan = require("../models/nutritionPlan");
const TrainingPlan = require("../models/trainingPlan");
const FoodLog = require("../models/foodLog");
const { mealNames, startingSnapshot } = require("../utils/plan-calculations");
const CheckIn = require("../models/checkIn");
const units = require("../public/js/units");
const SavedMeal = require("../models/saveMeal");
module.exports = {

  getDashboard: async (req, res) => {
    try {
      const data = await getAthletePlan(req.user._id);
      // si no ha terminado el onboarding, de regreso
      if (data.athlete?.registration !== 'completed'){
        return res.redirect('/profile');
        }

      const checkIn = await CheckIn.findOne({ athlete: data.athlete._id, kind: 'startingPoint' }).lean();
      const snapshot = checkIn ? startingSnapshot(data.athlete, checkIn) : null;
      const systemUnit = data.athlete.account.unitSystem;
      
      res.render('dashboard.ejs', { 
        user: req.user, 
        currentPath: '/dashboard', 
        ...data, 
        snapshot, 
        systemUnit,
        units,
        photoUrl: checkIn?.frontPhoto?.url
      });
    } catch (err) {
      console.log(err);
      res.status(500).send('Could not load your dashboard');
    }
  },

  getTrainingPlan: async (req, res) => {
    try {
      const data = await getAthletePlan(req.user._id);
      if (data.athlete?.registration !== 'completed') return res.redirect('/profile');

      res.render('plans.ejs', { user: req.user, currentPath: '/plans', ...data });
    } catch (err) {
      console.log(err);
      res.status(500).send('Could not load your plan');
    }
  },

  getNutrition: async (req, res) => {
    try {
      const data = await getAthletePlan(req.user._id);
      if (data.athlete?.registration !== 'completed') return res.redirect('/profile');

      const t = data.nutrition?.targets;

      const date = /^\d{4}-\d{2}-\d{2}$/.test(req.query.date || '') ? req.query.date : todayLocal();

      const foodLog = await FoodLog.find({ athlete: data.athlete._id, date }).sort({ createdAt: 1 }).lean();
      // comidas del atleta: [{ number: 1, name: 'Breakfast' },{ number: 2, name: 'lunch' }, etc]
      const perMeal  = data.nutrition?.perMeal || [];
      const count    = perMeal.length || data.athlete.nutritionPreferences?.mealsPerDay || 4;
      const defaults = mealNames(count);

      const planMeals = [];
      for (let i = 0; i < count; i++) {
        planMeals.push({
          number: i + 1,
          name: perMeal[i]?.name || defaults[i]   // si el coach usa el nombre renombrado
        });
      }
      const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
      for (const item of foodLog) {
        totals.calories += item.calories || 0;
        totals.protein  += item.protein  || 0;
        totals.carbs    += item.carbs    || 0;
        totals.fat      += item.fat      || 0;
      }
      //para q mande save neak a la vista
      const savedMeals = await SavedMeal.find({ athlete: data.athlete._id }).sort({ createdAt: -1 }).lean();
      
      res.render('nutrition.ejs', {
        user: req.user,
        currentPath: '/nutrition',
        ...data,
        // macro-summary usa calories/protein/carbs/fat
        targets: t ? { calories: t.calories, protein: t.proteinG, carbs: t.carbsG, fat: t.fatG } : null,
        
        totals,
        planMeals,
        foodLog,
        date,
        savedMeals
      });
    } catch (err) {
      console.log(err);
      res.status(500).send('Could not load your nutrition');
    }
  }
};

// atleta // plan activo 
async function getAthletePlan(userId) {
  const athlete = await Athlete.findOne({ user: userId }).lean();
  if (!athlete) return { athlete: null, plan: null, nutrition: null, training: null };

  const plan = await Plan.findOne({ athlete: athlete._id, status: { $in: ['active', 'waiting-coach'] } }).lean();

  let nutrition = null;
  let training = null;
  if (plan) {
    [nutrition, training] = await Promise.all([
      NutritionPlan.findOne({ plan: plan._id, status: 'active' }).lean(),
      TrainingPlan.findOne({ plan: plan._id, status: 'active' }).lean()
    ]);
  }
  return { athlete, plan, nutrition, training };
}
// fecha local del servidor en formato YYYY-MM-DD
function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}