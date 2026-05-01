const mongoose = require("mongoose");
const SignUpSchema = mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["admin", "sales"], default: "sales" },
    createdAt: { type: Date, default: Date.now }
})
const SignUpModel = mongoose.model("C-EmptorSignUp", SignUpSchema)
module.exports = SignUpModel;