const mongoose = require("mongoose");

mongoose.connect("")


// User Schema
const userSchema = new mongoose.Schema({
    username: String,
    password: String,
    firstName: String,
    lastName: String,
})


//Account schema
const accountSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,   //Reference to a User model
        ref: 'User',
        required: true 
    },
    balance: {
        type: Number,
        required: true 
    }
});

const User = mongoose.model("User", userSchema);
const Account = mongoose.model('Account', accountSchema);

module.exports = {
    User,
    Account
};
