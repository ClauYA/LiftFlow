const mongoose = require('mongoose');
const { Schema } = mongoose;

const foodLogSchema = new Schema({
  athlete: { 
    type: Schema.Types.ObjectId, 
    ref: 'Athlete', required: true 
  },
  date:    { 
    type: String, 
    required: true, match: /^\d{4}-\d{2}-\d{2}$/ 
  },  
  meal: {
  number: { 
    type: Number, 
    min: 1, max: 8, required: true 
  },
  name:   String          
  },
  foodId: String,
  name:   { 
    type: String, 
    required: true 
  },
  brand:  String,
  servingDescription: String,   // '1 cup' or 'g'
  quantity: { 
    type: Number, 
    min: 0 
  },
  unit:     { 
    type: String, 
    enum: ['serving', 'g'] 
  },
  calories: Number,
  protein:  Number,
  carbs:    Number,
  fat:      Number
}, { timestamps: true });

foodLogSchema.index({ athlete: 1, date: 1 });

module.exports = mongoose.model('FoodLog', foodLogSchema);