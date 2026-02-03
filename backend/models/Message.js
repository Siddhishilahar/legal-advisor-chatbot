// const mongoose = require('mongoose');

// const MessageSchema = new mongoose.Schema({
//     userMessage: String,
//     botResponse: String,
//     timestamp: { type: Date, default: Date.now }
// });

// module.exports = mongoose.model('Message', MessageSchema);


const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
    sender: { type: String, required: true }, // Assuming sender is a String}
    message: String,
    timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Message", messageSchema);