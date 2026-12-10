const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth");
const homeController = require("../controllers/home");
const postsController = require("../controllers/posts");
const { ensureAuth, ensureGuest } = require("../middleware/auth");
const { searchFoods, getFood } = require('../middleware/fatsecret');
const onboardingAthlete = require("../controllers/onboarding-athlete");
const upload = require("../middleware/multer");
const dashboardController = require("../controllers/dashboard");
const foodLogController = require("../controllers/foodLog");
const openRouterController = require("../controllers/openRouter");
const coachingController = require("../controllers/coaching");
const coachController = require("../controllers/coach");
const { searchLocalFoods, getLocalFood } = require('../services/localFoods');
const savedMealController = require("../controllers/saveMeal");
//Main Routes - simplified for now
router.get("/", homeController.getIndex);
//router.get("/profile", ensureAuth, postsController.getProfile);
router.get("/profile", ensureAuth,onboardingAthlete.getMember);
router.get("/feed", ensureAuth, postsController.getFeed);
router.get("/login", authController.getLogin);
router.post("/login", authController.postLogin);
router.get("/logout", authController.logout);
router.get("/signup", authController.getSignup);
router.post("/signup", authController.postSignup);

router.post('/profile-onboarding/profile',        ensureAuth, onboardingAthlete.createAthleteProfile);
router.post('/profile-onboarding/background',     ensureAuth, onboardingAthlete.saveAthleteBackground);
router.post('/profile-onboarding/goals',          ensureAuth, onboardingAthlete.saveAthleteGoals);
router.post('/profile-onboarding/availability',  ensureAuth, onboardingAthlete.saveAthleteAvailability);
router.post('/profile-onboarding/starting-point', upload.fields([
  { name: 'frontPhoto', maxCount: 1 },
  { name: 'backPhoto',  maxCount: 1 },
  { name: 'sidePhoto',  maxCount: 1 },
]), ensureAuth, onboardingAthlete.saveStartingPoint);
router.post('/profile-onboarding/bodyPorcentage', ensureAuth, openRouterController.calculateBodyFat)
router.post('/profile-onboarding/nutrition-preferences', ensureAuth, onboardingAthlete.saveAthleteNutritionPreferences);
router.post('/profile-onboarding/review', ensureAuth, onboardingAthlete.saveReview);

router.get('/dashboard', ensureAuth, dashboardController.getDashboard);
router.get('/plans',     ensureAuth, dashboardController.getTrainingPlan);
router.get('/nutrition', ensureAuth, dashboardController.getNutrition);
router.get('/coaching', ensureAuth, coachingController.getCoachingHub);
router.post('/coach/profile', ensureAuth, upload.single('photo'), coachController.saveCoachProfile);
router.post('/saved-meals', ensureAuth, savedMealController.saveMeal);
router.post('/saved-meals/:id/log', ensureAuth, savedMealController.logSavedMeal);

router.get('/api/foods', ensureAuth, async (req, res) => {
  const q = (req.query.q || '').trim();
  if (q.length < 2) return res.json({ total: 0, foods: [] });

  // intentamos FatSecret
  try {
    //throw new Error('trying to wait the error')
    const result = await searchFoods(q, Number(req.query.page) || 0);
    if (result.foods.length) return res.json(result);
  } catch (err) {
    console.error('FatSecret search failed:', err.message);
  }

  // si fallo o no encunetra buscamos en Mongo
  try {
    res.json(await searchLocalFoods(q));
  } catch (err) {
    console.error('Local food search failed:', err.message);
    res.status(502).json({ error: 'Food search is unavailable right now' });
  }
});

router.get('/api/foods/:id', ensureAuth, async (req, res) => {
  try {
    // los alimentos de Mongo empiezan con "local-"
    if (req.params.id.startsWith('local-')) {
      const food = await getLocalFood(req.params.id);
      if (!food) return res.status(404).json({ error: 'Food not found' });
      return res.json(food);
    }
    res.json(await getFood(req.params.id));
  } catch (err) {
    console.error(err.message);
    res.status(502).json({ error: 'Could not load this food' });
  }
});

const { searchPlaces } = require('../services/places');

router.get('/api/places', ensureAuth, async (req, res) => {
  const q = (req.query.q || '').trim();
  if (q.length < 2) return res.json({ places: [] });

  try {
    res.json({ places: await searchPlaces(q) });
  } catch (err) {
    console.error(err.message);
    res.status(502).json({ error: 'Location search is unavailable right now' });
  }
});

router.post('/api/food-log', ensureAuth, foodLogController.addFood);
module.exports = router;
