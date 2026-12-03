const mongoose = require('mongoose');
const { Schema } = mongoose;

const AthleteSchema = new Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', 
    required: function(){return this.registration === 'completed'}, 
    unique: true 
  },
  account: {
    birthdayDate: {
    type: Date,
    required: function(){return this.registration === 'completed'}, 
    },
    language:   { 
      type: String, 
      enum: ['English', 'Spanish'] ,
      required: function(){return this.registration === 'completed'}, 
    },
    unitSystem: { 
      type: String, 
      enum: ['Metric', 'Imperial'] ,
      required: function(){return this.registration === 'completed'}, 
    }
  },
  background: {
    discipline:        { 
      type: String, 
      enum: ['Bodybuilding', 'Powerbuilding', 'Powerlifting'] 
    },
    level:         { 
      type: String, 
      enum: ['Beginner', 'Intermediate', 'Advanced'] 
    },
    yearsTraining: {
    type: Number,
    required: function(){return this.registration === 'completed'}, 
    enum: { values: [0, 1, 3, 5], message: 'Choose a valid option' }
    },
    hasCoach:   { 
      type: String, 
      enum: ['Yes', 'No', 'Looking'], 
      required: function(){return this.registration === 'completed'}, 
    }, 
    hasInjuries:   {
      type: Boolean, 
      required: function(){return this.registration === 'completed'},  
    },
    injuryNotes: {
      type: String,
      trim: true,
      maxlength: [300, 'Keep it under 300 characters'],
      required: function(){return this.registration === 'completed'}, 
    } 

  },
  goals: {
    primary:    { 
      type: String, 
      enum: ['Build-Muscle', 'Improve-Streigth', 'Body-Composition', 'Improve-Consistency'],
      required: function(){return this.registration === 'completed'}, 
    },
    wantToCompete: { 
      type: Boolean, 
      required: function(){return this.registration === 'completed'},  
    },
    targetDate: {
    type: Date,
    min: [() => new Date(), 'Pick a date in the future'],
    required: function(){return this.registration === 'completed' && this.goals.wantToCompete === true;}, 
    },
    competitionNotes: {
      type: String,
      trim: true,
      maxlength: [300, 'Keep it under 300 characters'],
      required: function(){return this.registration === 'completed' && this.goals.wantToCompete === true;}, 
    } 
  },
  availability: {
    daysPerWeek: { 
      type: Number,
       min: 1,
        max: 7 
      },
    minutesPerSession: { 
      type: Number, 
      min: 10, 
      max: 240 
    },
    trainingLocation: { 
      type: String, 
      enum: ['gym', 'home', 'outdoors', 'mixed'] 
    },
  },
  startingPoint: {
    heightCm: { 
      type: Number, 
      min: 50, 
      max: 260 
    },
    weightKg: { 
      type: Number, 
      min: 20, 
      max: 400 
    },
    measurementsCm: {
      neck: Number, 
      leftArm: Number, 
      rightArm: Number,
      waist: Number, 
      hips: Number,
      leftThigh: Number,
      rightThigh: Number, 
      calves: Number
    },
    photos: {
      front: { 
        cloudinaryId: {
          type: String
        }
      },
    },
    cloudinaryId: {
    type: String,
    require: true,
    },
  },

  nutrition: {
    diet:         { 
      type: String, 
      enum: ['none', 'vegetarian', 'vegan', 'keto', 'other'] 
    },
    mealsPerDay:  { 
      type: Number, 
      min: 1, max: 8 
    },
    restrictions: { 
      type: String, 
      maxlength: 300
     }
  },
  onboarding: {
    currentStep: {
      type: String,
      enum: ['account', 'discipline', 'goals', 'availability', 'starting-point', 'nutrition', 'review'],
      default: 'account'
    }
  },
  registration: {
    type: String, enum: ['not started','in progress', 'completed']},
}, { timestamps: true });

module.exports = mongoose.model('Athlete', AthleteSchema);