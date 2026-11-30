const {user}= require("./user.schema");
module.exports ={
    addUserValdation:async(req,res,next)=>
        {
            const value= await user.validate(req.body);
            if(value.error)
            {
                res.json(
                    {
                        success:false,
                        status:400,
                        message:value.error.details[0].message
                    }
                )
            }else{
                next();
            }
        }
}
