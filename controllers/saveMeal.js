const Athlete = require('../models/athlete');
const FoodLog = require('../models/foodLog');
const SavedMeal = require('../models/saveMeal');

module.exports = {
  // guarda una comida del dia 
  saveMeal: async (req, res) => {
    try {
      const athlete = await Athlete.findOne({ user: req.user._id });
      const { date, mealNumber, name } = req.body;

      // solo los logs del atleta
      const logs = await FoodLog.find({
        athlete: athlete._id, date, 'meal.number': Number(mealNumber)
      }).lean();
      if (!logs.length) return res.redirect('/nutrition?date=' + date);

      const items = [];
      const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
      for (const l of logs) {
        items.push({
          foodId: l.foodId, name: l.name, brand: l.brand,
          servingDescription: l.servingDescription, quantity: l.quantity, unit: l.unit,
          calories: l.calories, protein: l.protein, carbs: l.carbs, fat: l.fat
        });
        totals.calories += l.calories || 0;
        totals.protein  += l.protein  || 0;
        totals.carbs    += l.carbs    || 0;
        totals.fat      += l.fat      || 0;
      }

      await SavedMeal.create({ athlete: athlete._id, name: (name || 'My meal').trim(), items, totals });
      res.redirect('/nutrition?date=' + date);
    } catch (err) {
      console.log(err);
      res.status(500).send('Could not save the meal');
    }
  },

  // vuelve a agregar un saved meal al dia elegido
  logSavedMeal: async (req, res) => {
    try {
      const athlete = await Athlete.findOne({ user: req.user._id });
      const { date, mealNumber, mealName } = req.body;

      const saved = await SavedMeal.findOne({ _id: req.params.id, athlete: athlete._id }).lean();
      if (!saved) return res.status(404).send('Meal not found');

      const docs = [];
      for (const item of saved.items) {
        docs.push({
          ...item,
          athlete: athlete._id,
          date,
          meal: { number: Number(mealNumber), name: mealName }
        });
      }
      await FoodLog.insertMany(docs);
      res.redirect('/nutrition?date=' + date);
    } catch (err) {
      console.log(err);
      res.status(500).send('Could not add the meal');
    }
  }
};