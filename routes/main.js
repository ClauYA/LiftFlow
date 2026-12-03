const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth");
const homeController = require("../controllers/home");
const postsController = require("../controllers/posts");
const { ensureAuth, ensureGuest } = require("../middleware/auth");
const { searchFoods } = require('../middleware/fatsecret');
const onboardingAthlete = require("../controllers/onboarding-athlete");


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
//router.get('/api/athlete', ensureAuth, onboardingAthlete.getAthlete);
router.post('/profile-onboarding/starting-point', ensureAuth, onboardingAthlete.saveStartingPoint);



router.get('/nutrition', ensureAuth, (req, res) => {
  res.render('nutrition.ejs', { user: req.user, posts:[] });
});


router.get('/api/foods', ensureAuth, async (req, res) => {
  const q = (req.query.q || '').trim();
  if (q.length < 2) return res.json({ total: 0, foods: [] });

  try {
    res.json(await searchFoods(q, Number(req.query.page) || 0));
  } catch (err) {
    console.error(err.message);
    res.status(502).json({ error: 'Food search is unavailable right now' });
  }
});

module.exports = router;
