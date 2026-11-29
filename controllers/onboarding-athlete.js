const Athlete = require("../models/athlete");
module.exports = {
   createAthlete: async (req, res) => {
      try {
        const result =  await Athlete.findOneAndUpdate(
            {user: req.user.id},
            {$set: {...req.body}}
        );
        console.log("Post has been added!");
        res.status(200).json(result)
      } catch (err) {
        console.log(err);
        res.status(500).send("Could not create the post: " + err.message);
      }
    }
}