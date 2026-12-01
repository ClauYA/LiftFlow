const Athlete = require("../models/athlete");
module.exports = {

      getAthleteData: async (req, res) => {
      try {
        const athlete = await Athlete.findOne({ user: req.user._id }).lean();
        res.json(athlete || {});
      } catch (err) {
        console.error(err);
        res.status(500).json({ ok: false, message: 'Could not load athlete data' });
      }
    },
    createAthleteProfile: async (req, res) => {
      try {
        const result =  await Athlete.findOneAndUpdate(
            {user: req.user.id},
            {$set: {...req.body}}
        );
        console.log("profile has been added!");
        res.status(200).json(result)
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