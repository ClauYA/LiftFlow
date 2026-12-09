const Coach = require("../models/coach");
const cloudinary = require("../middleware/cloudinary");

module.exports = {
  saveCoachProfile: async (req, res) => {
    // solo coaches pueden guardar esto
    if (req.user.role === 'athlete') return res.redirect('/profile');

    const b = req.body;

    // form
    const data = {
      displayName:   b.displayName,
      contactEmail:  b.contactEmail,
      bio:           b.bio,
      yearsCoaching: b.yearsCoaching || undefined,
      // con 1 checkbox llega un string, con varios un array → siempre array
      specialties:   [].concat(b.specialties || []),
      location: {
        country:    b.country,
        city:       b.city,
        postalCode: b.postalCode || undefined
      },
      // checkbox 
      offersInPerson:   b.offersInPerson === 'on',
      offersOnline:     b.offersOnline === 'on',
      acceptingClients: b.acceptingClients === 'on'
    };

    try {
      // foto opcional
      if (req.file) {
        const result = await cloudinary.uploader.upload(req.file.path, { folder: 'liftflow/coaches' });
        data.photo = { url: result.secure_url, cloudinaryId: result.public_id };
      }

      await Coach.findOneAndUpdate(
        { user: req.user._id },
        { $set: { ...data, user: req.user._id } },
        { upsert: true, runValidators: true }
      );

      res.redirect('/profile?saved=1');
    } catch (err) {
      if (err.name === 'ValidationError') {
        const errors = {};
        for (const [path, e] of Object.entries(err.errors)) {
          errors[path.split('.').pop()] = e.message;   // 'location.city' → 'city'
        }
        // volvemos a mostrar el form con lo que escribió y los errores
        return res.status(400).render('profile-coach.ejs', {
          user: req.user, coach: data, errors, saved: false, currentPath: '/profile'
        });
      }
      console.log(err);
      res.status(500).send('Could not save your coach profile');
    }
  }
};