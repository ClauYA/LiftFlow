const Athlete = require("../models/athlete");
const units = require("../public/js/units");
const CheckIn = require("../models/checkIn");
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

module.exports = {
   
    getMember: async (req, res) => {
      if (req.user.role === 'athlete') {
      const athlete = await Athlete.findOne({ user: req.user._id }).lean();

      //new athlete
      const account     = (athlete && athlete.account) || {};
      const currentStep = (athlete && athlete.onboarding && athlete.onboarding.currentStep) || 'account';
      //saving the unitsystem from DB
      const unitSytemDB = athlete.unitSystem || "Metric"

      return res.render('profile-athlete.ejs', {
        user: req.user,
        athlete: athlete || {},
        //sending the unitSystem to the method in units
        unitSytemDB,
        labels: units.unitLabels(unitSytemDB),
        account,
        currentStep,
        
        });
      }
      res.render('profile-coach.ejs', { user: req.user });
    },

    createAthleteProfile: async (req, res) => {
      try {
        await Athlete.findOneAndUpdate(
            {user: req.user.id},
            {$set: { account: req.body.account } }, // ya no mando todo el body ...req.body
            { runValidators : true }

        );
        const next = STEPS[STEPS.indexOf(section) + 1];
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
        const next = STEPS[STEPS.indexOf(section) + 1];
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
        const next = STEPS[STEPS.indexOf(section) + 1];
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
        const next = STEPS[STEPS.indexOf(section) + 1];
        res.json({ ok: true, next });
        //res.status(200).json(result)
      } catch (err) {
        console.log(err);
        res.status(500).json("Could not create the profile: " + err.message);
      }
    },
    saveStartingPoint: async (req, res) => {
      try {
        //buscamos al atleta
        const athlete = await Athlete.findOne({ user: req.user.id }).lean();
        const unitSytemDB = athlete.unitSystem || "Metric"
        const sp = req.body.startingPoint;

        const names = ['neck', 'leftArm', 'rightArm', 'waist', 'hips', 'leftThigh', 'rightThigh', 'calves'];
        const measurementsCm = {};
        names.forEach(function (name) {
        measurementsCm[name] = units.lengthToCm(sp[name], unitSytemDB);
        });

        
        await CheckIn.findOneAndUpdate(
          { athlete: athlete._id, kind: 'startingPoint' },
          {
            $set: {
              heightCm: units.lengthToCm(sp.height, unitSytemDB),
              weightKg: units.weightToKg(sp.weight, unitSytemDB),
              measurementsCm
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
    }

}