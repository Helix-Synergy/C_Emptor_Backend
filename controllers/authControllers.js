const SignUpModel = require("../models/signupmodel")
const bcypt=require("bycrypt")
async function SignUp(req, res) {
    try {
        const { name, email, password, role } = req.body
        if (!name?.trim() || !email?.trim() || !password?.trim() || !role?.trim()) {
            return res.status(400).json({ message: "All The Fields Are Required" })
        }
        else {
            const user = await SignUpModel.findOne({email})
            if(!user){
                return res.status(400).json({message:"User Already Exists"})
            }
            else{
        const bycryptpassword=await bcypt.hash(password,10)
                const newUser=await SignUpModel.create({
                    user_id:user._id,
                    name:name,
                    email:email,
                   
                })
                
                return res.status(201).json({message:"User Created Successfylly",newUser})
            }
   }
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}
async function Login(req, res) {
    try {
const {email,password}=req.body;
const user=await SignUpModel.findOne({email:email.trim()});
if(!user){
   return res.status(400).json({message:"Invalid email or password"}) 
}
const checkpassword=await bcypt.compare(password,user.password)
if(!checkpassword){
 return res.status(400).json({message:"Invalid email or password"}) 
}
const jwt=jwt.sign({user_id:user._id,name:name,email:email},)
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}
module.exports = { SignUp, Login }
