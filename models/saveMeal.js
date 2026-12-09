const mongoose = require('mongoose');
const { Schema } = mongoose;

const foodLogSchema = new Schema({
    
  }, { timestamps: true });

foodLogSchema.index({ athlete: 1, date: 1 });