const Athlete = require("../models/athlete");
const units = require("../public/js/units");
const CheckIn = require("../models/checkIn");
const cloudinary = require("../middleware/cloudinary");
const { estimateBodyFatopenRouter } = require("../services/openRouter/openRouter");

const Plan = require("../models/Plan");
const NutritionPlan = require("../models/nutritionPlan");
//const TrainingPlan = require("../models/trainingPlan");
const { buildPlan, defaultPlanName } = require("../utils/plan-calculations");
const Coach = require("../models/coach");


module.exports = {

    getMember: async (req, res) => {
      if (req.user.role === 'athlete') {
      const athlete = await Athlete.findOne({ user: req.user._id }).lean();
      // si ya termino el onboarding, no se lo volvemos a mostrar
      if (athlete?.registration === 'completed') {
        return res.redirect('/dashboard');
      }
      //new athlete
      const account     = athlete?.account || {};
      const currentStep =  athlete?.onboarding?.currentStep || 'account';
      //saving the unitsystem from DB
      // el unitSystem vive dentro de account
      const unitSytemDB = account.unitSystem || "Metric"

      //checkIn inicial del atleta q es el startingPoint
      const startingPoint = athlete
        ? await CheckIn.findOne({ athlete: athlete._id, kind: 'startingPoint' }).lean()
        : null;

      //mandamos los steps completed
      const { steps, allDone } = getStepsStatus(athlete, startingPoint); 

      return res.render('profile-athlete.ejs', {
        user: req.user,
        athlete: athlete || {},
        //sending the unitSystem to the method in units
        unitSytemDB,
        labels: units.unitLabels(unitSytemDB),
        // para mostrar en el ejs lo guardado en cm/kg en la unidad del atleta
        units,
        account,
        currentStep,
        startingPoint,
        steps,
        allDone
        
        });
      }
      const coach = await Coach.findOne({ user: req.user._id }).lean();
      res.render('profile-coach.ejs', {
        user: req.user,
        coach: coach || {},
        errors: {},
        saved: req.query.saved === '1',
        currentPath: '/profile'
      });
    },
    createAthleteProfile: async (req, res) => {
      try {

        const a = req.body.account;

        await Athlete.findOneAndUpdate(
            { user: req.user.id },
            { $set: { account: {
              birthdayDate: a.birthdayDate,
              sex:          a.sex,
              language:     a.language,
              unitSystem:   a.unitSystem,
              location: {
                country:    a.country,
                city:       a.city,
                postalCode: a.postalCode || undefined
            }
        } } },
        { runValidators: true }

        );
        const next = await saveStep(req.user.id, 'account');
        res.json({ ok: true, next });
        //res.status(200).json(result)
      } catch (err) {
        console.log(err);
        res.status(500).json("Could not create the profile: " + err.message);
      }

    },

    saveAthleteBackground: async (req, res) => {
      try {
        await Athlete.findOneAndUpdate(
            {user: req.user.id},
            {$set: { background: req.body.background } }, // ya no mando todo el body ...req.body
            { runValidators : true }

        );
        const next = await saveStep(req.user.id, 'background');
        res.json({ ok: true, next });
        //res.status(200).json(result)
      } catch (err) {
        console.log(err);
        res.status(500).json("Could not create the profile: " + err.message);
      }
    },

    saveAthleteGoals: async (req, res) => {
      try {
        await Athlete.findOneAndUpdate(
            {user: req.user.id},
            {$set: { goals: req.body.goals } }, // ya no mando todo el body ...req.body
            { runValidators : true }

        );
        const next = await saveStep(req.user.id, 'goals');
        res.json({ ok: true, next });
        //res.status(200).json(result)
      } catch (err) {
        console.log(err);
        res.status(500).json("Could not create the profile: " + err.message);
      }
    },

    saveAthleteAvailability: async (req, res) => {
      try {
        await Athlete.findOneAndUpdate(
            {user: req.user.id},
            {$set: { availability: req.body.availability } }, // ya no mando todo el body ...req.body
            { runValidators : true }

        );
        const next = await saveStep(req.user.id, 'availability');
        res.json({ ok: true, next });
        //res.status(200).json(result)
      } catch (err) {
        console.log(err);
        res.status(500).json("Could not create the profile: " + err.message);
      }
    },

    saveStartingPoint: async (req, res) => {
      console.log(req.file,req.files)
      console.log(req.body)
      try {
        // Upload image to cloudinary
        const [front, back, side] = await Promise.all([
              req.files.frontPhoto ? cloudinary.uploader.upload(req.files.frontPhoto[0].path, { folder: 'liftflow/check-ins' }) : null,
              req.files.backPhoto  ? cloudinary.uploader.upload(req.files.backPhoto[0].path,  { folder: 'liftflow/check-ins' }) : null,
              req.files.sidePhoto  ? cloudinary.uploader.upload(req.files.sidePhoto[0].path,  { folder: 'liftflow/check-ins' }) : null,
            ]);
        
        let bodyFatPhotoEstimate;
        if(front){
          try {
            bodyFatPhotoEstimate = await estimateBodyFatopenRouter(front.secure_url)    
          } catch (err) {
            console.log('AI estimate failed:', err.message);
          }
        }    
      

        //const result = await cloudinary.uploader.upload(req.file.path);
        //buscamos al atleta
        const athlete = await Athlete.findOne({ user: req.user.id }).lean();
        // el unitSystem vive dentro de account
        const unitSytemDB = athlete?.account?.unitSystem || "Metric"

        const names = ['neck', 'leftArm', 'rightArm', 'waist', 'hips', 'leftThigh', 'rightThigh', 'calves'];
        const measurementsCm = {};
        names.forEach(function (name) {
        measurementsCm[name] = units.lengthToCm(req.body[name], unitSytemDB);
        });

        await CheckIn.findOneAndUpdate(
          { athlete: athlete._id, kind: 'startingPoint' },
          {
            $set: {
              // los inputs del form se llaman heightCm y weightKg
              heightCm: units.lengthToCm(req.body.heightCm, unitSytemDB),
              weightKg: units.weightToKg(req.body.weightKg, unitSytemDB),
              measurementsCm,
              bodyFatSelfEstimate: req.body.bodyFatSelfEstimate,
              frontPhoto: { 
                url:front.secure_url, 
                cloudinaryId:front.public_id },
              backPhoto: { 
                url:back.secure_url, 
                cloudinaryId:back.public_id },
              sidePhoto: { 
                url:side.secure_url, 
                cloudinaryId:side.public_id },
              bodyFatPhotoEstimate
            }
          },
          { upsert: true, runValidators: true }
        );
        const next = await saveStep(req.user.id, 'starting-point');
        res.json({ ok: true, next });
      } catch (err) {
        console.log(err);
        res.status(500).json("Could not create the section: " + err.message);
      }
    },

    saveAthleteNutritionPreferences: async (req, res) => {
      try {
        await Athlete.findOneAndUpdate(
            {user: req.user.id},
            {$set: { nutritionPreferences: req.body.nutritionPreferences } }, // ya no mando todo el body ...req.body
            { runValidators : true }

        );
        const next = await saveStep(req.user.id, 'nutrition');
        res.json({ ok: true, next });
        //res.status(200).json(result)
      } catch (err) {
        console.log(err);
        res.status(500).json("Could not create the profile: " + err.message);
      }
    },
    
    


    saveReview: async (req, res) => {
      try {
        const athlete = await Athlete.findOne({ user: req.user.id });
        const startingPoint = await CheckIn.findOne({ athlete: athlete._id, kind: 'startingPoint' }).lean();

        const { allDone } = getStepsStatus(athlete, startingPoint);
        if (!allDone) {
          return res.status(400).json({ error: 'Complete all the steps first' });
        }

        // si ya tiene un plan, no crear otro
        const existing = await Plan.findOne({ athlete: athlete._id, status: { $in: ['active', 'waiting-coach'] } });
        if (existing) return res.json({ ok: true, redirect: '/dashboard' });

        // tipo de plan según el coach
        const hasCoach = athlete.background.hasCoach;
        let mode = 'estimated';
        if (hasCoach === 'Yes')     mode = 'coach';
        if (hasCoach === 'Looking') mode = 'temporary';

        const calculated = buildPlan(athlete, startingPoint);

        // el contenedor
        const plan = await Plan.create({
          athlete: athlete._id,
          name: defaultPlanName(calculated.phase, athlete),
          phase: calculated.phase,
          mode,
          status: mode === 'coach' ? 'waiting-coach' : 'active',
          targetDate: athlete.goals.targetDate,
          startCheckIn: startingPoint._id,
          prep: calculated.prep
        });

        // nutrition
        await NutritionPlan.create({
          plan: plan._id,
          athlete: athlete._id,
          changedBy: 'auto',
          reason: 'initial',
          basedOnCheckIn: startingPoint._id,
          targets: calculated.targets,
          method: calculated.nutrition.method,
          portions: calculated.nutrition.portions,
          perMeal: calculated.nutrition.perMeal
        });

        athlete.registration = 'completed';
        await athlete.save();
        res.json({ ok: true, redirect: '/dashboard' });
      } catch (err) {
        console.log(err);
        res.status(400).json({ error: err.message });
      }
    },
}


 //stepper para los tabs
const STEPS = ['account', 'background', 'goals', 'availability', 'starting-point', 'nutrition', 'review'];

//function para guardar el step
async function saveStep(userId, section) {
  const athlete = await Athlete.findOne({ user: userId }).lean();
  const next    = STEPS[STEPS.indexOf(section) + 1];
  const current = athlete.onboarding.currentStep || 'account';

  if (STEPS.indexOf(next) > STEPS.indexOf(current)) {
    await Athlete.updateOne({ 
      user: userId 
    }, { 
      $set: { 'onboarding.currentStep': next } 
    });
  }
  return next;
}
//Review Tab => revisa q todos los datos esten llenos
function getStepsStatus(athlete, startingPoint) {
  const a = athlete || {};
  const steps = {
    account: !!(a.account?.sex && a.account?.language && a.account?.unitSystem && a.account?.birthdayDate),
    background: !!(a.background?.level && a.background?.hasCoach &&
                  (a.background.hasCoach !== 'Yes' || a.background.coachEmail)),
    goals: !!a.goals?.primary,
    availability: !!(a.availability?.daysPerWeek && a.availability?.trainingLocation),
    startingPoint: !!(startingPoint?.heightCm && startingPoint?.weightKg),
    nutrition: !!(a.nutritionPreferences?.approach && a.nutritionPreferences?.dietType),
  };
  const allDone = Object.values(steps).every(Boolean);
  return { steps, allDone };
}