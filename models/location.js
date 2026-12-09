const mongoose = require('mongoose');

const LocationSchema = new mongoose.Schema({
  // lo que escribe el usuario
country:    { 
    type: String, 
    required: [true, 'Please choose a country'], 
    uppercase: true, match: /^[A-Z]{2}$/ 
    }, 
city:       { 
    type: String, 
    required: [true, 'Please enter your city'], 
    trim: true, maxlength: 100 
},
postalCode: { 
    type: String, 
    trim: true, maxlength: 12 
},   
placeId: String

}, { _id: false });

module.exports = LocationSchema;