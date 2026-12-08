const mongoose = require('mongoose');
const { Schema } = mongoose;

const TrainingPlanSchema = new Schema({
plan:    { 
    type: Schema.Types.ObjectId, 
    ref: 'Plan', 
    required: true, index: true 
},
athlete: { 
    type: Schema.Types.ObjectId, 
    ref: 'Athlete', required: true 
},
version:  { 
    type: Number, default: 1 
},
previous: { 
    type: Schema.Types.ObjectId, 
    ref: 'TrainingPlan' 
},
status:   { 
    type: String, 
    enum: ['active', 'archived'], default: 'active' 
},
changedBy: { 
    type: String, 
    enum: ['auto', 'coach', 'athlete'] 
},
author:    { 
    type: Schema.Types.ObjectId, 
    ref: 'User' 
},
reason:    { 
    type: String, 
    enum: ['initial', 'new-block', 'coach-edit', 'athlete-edit', 'deload'] 
},
notes: String,
name: String,                
split: String,                
daysPerWeek: Number,
minutesPerSession: Number,
location: String,             
weeks: Number,                
days: [{
    name: String,               
    exercises: [{
    name: String,
    sets: Number,
    reps: String,             
    rir: Number,              
    restSec: Number,
    notes: String
    }]
  }]

}, { timestamps: true });

TrainingPlanSchema.index(
  { plan: 1 },
  { unique: true, partialFilterExpression: { status: 'active' } }
);

module.exports = mongoose.model('TrainingPlan', TrainingPlanSchema);