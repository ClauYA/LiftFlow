const mongoose = require('mongoose');
const LocationSchema = require('./location');

const CoachSchema = new mongoose.Schema({
 user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    unique: true, 
    sparse: true //unique no deja tener dos coaches sin user
},
  displayName: { 
    type: String, 
    required: true, 
    trim: true, maxlength: 80 
},
  bio:         { 
    type: String, 
    trim: true, maxlength: 500 
},
  photo:       { 
    url: String, 
    cloudinaryId: String 
},   
  contactEmail: {
    type: String, 
    required: true, trim: true, lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Enter a valid email']
  },

  specialties: [{ 
    type: String, 
    enum: ['Bodybuilding', 'Powerlifting', 'Powerbuilding', 'General-Health'] 
    }],
  yearsCoaching: { 
    type: Number, 
    min: 0, max: 60 
},
  location: { 
    type: LocationSchema, required: true 
},
  offersInPerson: { 
    type: Boolean,
     default: true 
    },
  offersOnline:   { 
    type: Boolean, 
    default: false 
},
  acceptingClients: { 
    type: Boolean, default: true 
}
}, { timestamps: true });

module.exports = mongoose.model('Coach', CoachSchema);