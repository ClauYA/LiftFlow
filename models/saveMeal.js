const mongoose = require('mongoose');
const { Schema } = mongoose;


const savedItemSchema = new Schema({
  foodId: String,
  name: { 
    type: String, required: true 
  },
  brand: String,
  servingDescription: String,
  quantity: Number,
  unit: { 
    type: String, enum: ['serving', 'g'] 
  },
  calories: Number,
  protein: Number,
  carbs: Number,
  fat: Number
}, { _id: false });

const savedMealSchema = new Schema({
  athlete: { 
    type: Schema.Types.ObjectId, 
    ref: 'Athlete', required: true 
  },
  name: { 
    type: String, 
    required: true, 
    trim: true, maxlength: 60 
  },
  items: { 
    type: [savedItemSchema], 
    validate: v => v.length > 0 
  },
  totals: { 
    calories: Number, 
    protein: Number, 
    carbs: Number, fat: Number 
  }
}, { timestamps: true });

savedMealSchema.index({ athlete: 1, createdAt: -1 });

module.exports = mongoose.model('SavedMeal', savedMealSchema);