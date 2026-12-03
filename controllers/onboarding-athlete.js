const Athlete = require("../models/athlete");
 //stepper para los tabs
const STEPS = ['account', 'background', 'goals', 'availability', 'starting-point', 'nutrition', 'review'];
    
module.exports = {
   
   getMember: async (req, res) => {
     if (req.user.role === 'athlete') {
    const athlete = await Athlete.findOne({ user: req.user._id }).lean();

    //new athlete
    const account     = (athlete && athlete.account) || {};
    const currentStep = (athlete && athlete.onboarding && athlete.onboarding.currentStep) || 'account';

    return res.render('profile-athlete.ejs', {
      user: req.user,
      athlete: athlete || {},
      account,
      currentStep
      });
    }
  res.render('profile-coach.ejs', { user: req.user });
    },
    createAthleteProfile: async (req, res) => {
      try {

        const result =  await Athlete.findOneAndUpdate(
            {user: req.user.id},
            {$set: {...req.body}}
        );
        let section;
        console.log("profile has been added!");
        res.status(200).json(result)

        const next = STEPS[STEPS.indexOf(section) + 1];

      } catch (err) {
        console.log(err);
        res.status(500).send("Could not create the profile: " + err.message);
      }

    },

     saveAthleteBackground: async (req, res) => {
      try {
        const result =  await Athlete.findOneAndUpdate(
            {user: req.user.id},
            {$set: {...req.body}}
        );
        console.log("background has been added!");
        res.status(200).json(result)
      } catch (err) {
        console.log(err);
        res.status(500).send("Could not create the background: " + err.message);
      }
    },
    saveAthleteGoals: async (req, res) => {
      try {
        const result =  await Athlete.findOneAndUpdate(
            {user: req.user.id},
            {$set: {...req.body}}
        );
        console.log("goals has been added!");
        res.status(200).json(result)
      } catch (err) {
        console.log(err);
        res.status(500).send("Could not create the goals: " + err.message);
      }
    },
     saveAthleteAvailability: async (req, res) => {
      try {
        const result =  await Athlete.findOneAndUpdate(
            {user: req.user.id},
            {$set: {...req.body}}
        );
        console.log("has been added!");
        res.status(200).json(result)
      } catch (err) {
        console.log(err);
        res.status(500).send("Could not create the section: " + err.message);
      }
    },
     saveStartingPoint: async (req, res) => {
      try {
        const result =  await Athlete.findOneAndUpdate(
            {user: req.user.id},
            {$set: {...req.body}}
        );
        console.log("has been added!");
        res.status(200).json(result)
      } catch (err) {
        console.log(err);
        res.status(500).send("Could not create the section: " + err.message);
      }
    }
}