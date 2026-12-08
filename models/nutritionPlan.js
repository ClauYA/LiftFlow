const mongoose = require('mongoose');
const { Schema } = mongoose;

const NutritionPlanSchema = new Schema({
plan:    { 
    type: Schema.Types.ObjectId, 
    ref: 'Plan', required: 
    true, index: true 
},
athlete: { 
    type: Schema.Types.ObjectId, 
    ref: 'Athlete', 
    required: true 
},  
version:  { 
    type: Number, 
    default: 1 
},
previous: { 
    type: Schema.Types.ObjectId, 
    ref: 'NutritionPlan' 
},
status:   { 
    type: String, 
    enum: ['active', 'archived'], 
    default: 'active' 
},
changedBy: { 
    type: String, 
    enum: ['auto', 'coach', 'athlete'] 
},
createBy:    { 
    type: Schema.Types.ObjectId, 
    ref: 'User' 
},
reason:    { 
    type: String, 
    enum: ['initial', 'weekly-adjustment', 'coach-edit', 'athlete-edit', 'refeed'] 
},
notes: String,
basedOnCheckIn: { 
    type: Schema.Types.ObjectId, 
    ref: 'CheckIn' 
},
targets: {
    bodyFat: Number, ffmKg: Number, fmKg: Number,
    bmr: Number, activity: Number, tdee: Number, adjustment: Number,
    calories: Number, proteinG: Number, fatG: Number, carbsG: Number
},
method:   { 
    type: String, 
    enum: ['portions', 'grams'] 
},
portions: { 
    veggies: Number, 
    fruit: Number, 
    dairy: Number, 
    carbs: Number, 
    protein: Number, 
    fat: Number 
},
perMeal:  [{
    name: String,              
    weight: Number,            
    veggies: Number, fruit: Number, dairy: Number, carbs: Number, protein: Number, fat: Number
  }],
refeeds: { 
    daysPerWeek: Number, 
    lowDayDeficitPct: Number 
}   
}, { timestamps: true });

NutritionPlanSchema.index(
  { plan: 1 },
  { unique: true, partialFilterExpression: { status: 'active' } }
);

module.exports = mongoose.model('NutritionPlan', NutritionPlanSchema);