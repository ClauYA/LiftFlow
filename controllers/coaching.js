const Athlete = require("../models/athlete");
const Coach = require("../models/coach");

module.exports = {
  getCoachingHub: async (req, res) => {
    try {
      const athlete = await Athlete.findOne({ user: req.user._id }).lean();
      if (athlete?.registration !== 'completed') return res.redirect('/profile');

      const loc = athlete.account?.location || {};
      const hasCoach = athlete.background?.hasCoach;

      const coaches = await Coach.find({ acceptingClients: true }).lean();

      // separamos en 3 grupos
      const sameZip = [];
      const sameCity = [];
      const online = [];

      for (const coach of coaches) {
        const c = coach.location || {};
        const sameCountry = c.country === loc.country;
        const cityMatch = sameCountry && c.city?.toLowerCase() === loc.city?.toLowerCase();

        if (loc.postalCode && sameCountry && c.postalCode === loc.postalCode) {
          sameZip.push(coach);
        } else if (cityMatch) {
          sameCity.push(coach);
        } else if (coach.offersOnline) {
          online.push(coach);
        }
      }

      const mapQuery = [loc.postalCode, loc.city, loc.country].filter(Boolean).join(' ');

      res.render('coaching.ejs', {
        user: req.user,
        currentPath: '/coaching',
        athlete, loc, hasCoach,
        sameZip, sameCity, online,
        mapQuery,
        mapsKey: process.env.GOOGLE_MAPS_KEY
      });
    } catch (err) {
      console.log(err);
      res.status(500).send('Could not load the coaching hub');
    }
  }
};