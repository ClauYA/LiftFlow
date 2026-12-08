const mongoose = require('mongoose');
const { Schema } = mongoose;

const PlanSchema = new Schema({
athlete: { 
    type: Schema.Types.ObjectId, 
    ref: 'Athlete', 
    required: true, 
    index: true 
},
coach:   { 
    type: Schema.Types.ObjectId, 
    ref: 'User' 
},
name: { 
    type: String, 
    trim: true, 
    maxlength: 80, 
    required: true 
},   
phase: { 
    type: String, 
    enum: ['maintenance', 'cut', 'bulk', 'prep', 'post-show'], 
    required: true
   },
mode:  { 
    type: String, 
    enum: ['coach', 'temporary', 'estimated'] 
},
status: {
    type: String,
    enum: ['waiting-coach', 'active', 'completed'],
    default: 'active'
},
startDate:  { 
    type: Date, 
    default: Date.now },
    targetDate: Date,            
    endDate:    Date,            
startCheckIn: { 
    type: Schema.Types.ObjectId, 
    ref: 'CheckIn' 
},
prep: { 
    weeksOut: Number, 
    stageWeight: Number, 
    toLoseKg: Number, 
    ratePct: Number, 
    warning: String 
}
}, { timestamps: true });

PlanSchema.index(
  { 
    athlete: 1 
  },
  { unique: true, 
    partialFilterExpression: { 
        status: { 
            $in: ['active', 'waiting-coach'] 
        } }
  }
);

module.exports = mongoose.model('Plan', PlanSchema);