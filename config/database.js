const mongoose = require("mongoose");
const dns = require("dns");
require("dotenv").config();

exports.connect = () => {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGODB_URL || process.env.DATABASE_URL;

    if (!mongoUri) {
        console.error("ERROR FACED IN DATABASE CONNECTION !!");
        console.error("MongoDB URI is missing. Define MONGODB_URI in your .env file.");
        process.exit(1);
    }

    if (mongoUri.startsWith("mongodb+srv://")) {
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }

    mongoose.connect(mongoUri, {
        useNewUrlParser : true,
        useUnifiedTopology : true,
    })
    .then( () => console.log("DATABASE CONNECTED SUCESSFULLY !! "))
    .catch( (error) => {
        console.log("ERROR FACED IN DATABASE CONNECTION !!");

        if (error.message.includes("bad auth")) {
            console.error("MongoDB authentication failed. Check the username and password in MONGODB_URI.");
        } else {
            console.error(error.message);
        }

        process.exit(1);
    })
}; 
