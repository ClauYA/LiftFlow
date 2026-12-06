const mongoose = require('mongoose');
const { Schema } = mongoose;

const CheckInSchema = new Schema({
    athlete: { 
        type: Schema.Types.ObjectId, 
        ref: 'Athlete', 
        required: true 
    },
    kind: { 
        type: String, 
        enum: ['startingPoint', 'regular'], 
        default: 'regular' 
    },
    createAt: { 
        type: Date, 
        default: Date.now 
    },
  
    heightCm: { 
        type: Number, 
        //min: 50, 
        //max: 260 
    },
    weightKg: { 
        type: Number, 
        //min: 20, 
        //max: 400 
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
    bodyFatSelfEstimate: { 
        type: Number, 
    },
    bodyFatPhotoEstimate: {
        type: Number
    },

    frontPhoto: { 
            url: String, 
            cloudinaryId: String 
        },
    backPhoto:  { 
            url: String, 
            cloudinaryId: String 
        },
    sidePhoto:  { 
        url: String, 
        cloudinaryId: String 
        }

}, { timestamps: true });
module.exports = mongoose.model('CheckIn', CheckInSchema);