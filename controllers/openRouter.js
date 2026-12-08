//const openRouterSent   = require("../services/openRouter/openRouter");
const CheckIn = require("../models/checkIn");

module.exports = {
    calculateBodyFat: async (req, res) => {
        try{
            const photos = await CheckIn.findOne({ athlete: req.user._id  }, {frontPhoto: 1 , sidePhoto: 1}).lean();
            console.log(photos)
            console.log(req.user)
            console.log(req.body)
            //await openRouterSent("I am going to send two images from people one front and one side and I need to know what is the body percentage fat",)
            res.json(200,{ success:true })
        }catch(err){

        }    
    }
}