const Athlete = require("../models/athlete");
const FoodLog = require("../models/foodLog");

module.exports = {
  
  addFood: async (req, res) => {
    try {
      const athlete = await Athlete.findOne({ user: req.user._id }).lean();
      if (!athlete) return res.status(404).json({ error: 'Athlete not found' });

      const b = req.body;
      const item = await FoodLog.create({
        athlete: athlete._id,
        date: b.date,
        meal: b.meal,
        foodId: b.foodId,
        name: b.name,
        brand: b.brand,
        servingDescription: b.servingDescription,
        quantity: b.quantity,
        unit: b.unit,
        calories: b.calories,
        protein: b.protein,
        carbs: b.carbs,
        fat: b.fat
      });
      res.json({ ok: true, item });
    } catch (err) {
      console.log(err);
      res.status(400).json({ error: err.message });
    }
  }
};