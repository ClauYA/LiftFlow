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
    sex:   { 
      type: String, 
      enum: ['Female', 'Masculine'] ,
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
    enum: [[0, 1, 3, 5],'Choose a valid option' ]
    },
    dailyActivity: {
      type: String,
      enum: ['VeryLow', 'Low', 'Active', 'VeryActive']
    },
    hasCoach:   { 
      type: String, 
      enum: ['Yes', 'No', 'Looking'], 
      required: function(){return this.registration === 'completed'}, 
    }, 
    coachEmail: {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: [120, 'Keep it under 120 characters'],
        match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'],
        required: function(){ return this.registration === 'completed' && this.background.hasCoach === 'Yes'; }
      },
    hasInjuries:   {
      type: Boolean, 
      required: function(){return this.registration === 'completed'},  
    },
    injuryNotes: {
      type: String,
      trim: true,
      maxlength: [300, 'Keep it under 300 characters'],
      required: function(){return this.registration === 'completed' && 
        this.background.hasInjuries === true;
      }, 
    } 

  },
  goals: {
    primary:    { 
      type: String, 
      enum: ['Lose-Fat', 'Build-Muscle', 'Get-Stronger', 'Compete', 'Build-Consistency', 'General-Health'],
      required: function(){return this.registration === 'completed'}, 
    },
    wantToCompete: { 
      type: Boolean, 
      required: function(){return this.registration === 'completed'},  
    },
    sport:        { 
      type: String, 
      enum: ['bodybuilding', 'powerlifting', 'weightlifting', 'strongman', 'other'],
      required: function(){return this.registration === 'completed' && this.goals.wantToCompete === true;},
    },
    otherSportNotes: {
      type: String,
      trim: true,
      maxlength: [300, 'Keep it under 300 characters'],
      // solo se pide si compite y eligio "other"
      required: function(){return this.registration === 'completed' && this.goals.wantToCompete === true && this.goals.sport === 'other';},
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
      enum: ['gym', 'home', 'outdoors', 'mixed'],
      required: function(){return this.registration === 'completed'}
    },
  },
  nutritionPreferences: {
    approach:         { 
      type: String, 
      enum: ['flexible', 'meal-plan'],
      required: function(){return this.registration === 'completed'}
    },
    mealsPerDay:  { 
      type: Number, 
      min: 1, max: 8 
    },
    dietType:         { 
      type: String, 
      enum: ['none', 'vegetarian', 'omnivore', 'vegan', 'keto', 'other'],
      required: function(){return this.registration === 'completed'}
    },
    otherDietNotes: { 
      type: String, 
      maxlength: 300 
    },
    hasAllergies: {
      type: Boolean, 
      required: function(){return this.registration === 'completed'},  
    },
    allergiesNotes: {
      type: String,
      trim: true,
      maxlength: [300, 'Keep it under 300 characters'],
      required: function(){return this.registration === 'completed' && this.background.hasInjuries === true;}, 
    } 
  },
  onboarding: {
    currentStep: {
      type: String,
      enum: ['account', 'background', 'goals', 'availability', 'starting-point', 'nutrition-preferences', 'review'],
      default: 'account'
    }
  },
  plan: {
    source: { 
      type: String, 
      enum: ['coach', 'auto'] 
    },
    status: { 
      type: String, enum: 
      ['waiting-coach', 'temporary', 'estimated'] 
    },
    requestedAt: Date
  },
  registration: {
    type: String, 
    enum: ['not started','in progress', 'completed'],
    default: 'not started'
  },
}, { timestamps: true });

module.exports = mongoose.model('Athlete', AthleteSchema);