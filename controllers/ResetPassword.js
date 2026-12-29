const User = require("../models/User");
const mailSender = require("../utils/mailSender");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
require("dotenv").config();

function normalizeEmail(email = "") {
    return email.trim().toLowerCase();
}

//resetPasswordTOKEN
exports.resetPasswordToken = async (req, res) => {
    try{
        //fetching.. email
        const email = normalizeEmail(req.body.email);

        if (!email) {
            return res.status(400).json({
                success:false,
                message:'Email is required',
            });
        }

        //check user for email i.e. EMAIL-VALIDATION
        const user = await User.findOne({email: email});
            if(!user) {
                return res.json({success:false,
                message:'Your Email is not registered with us'});
            }

        //generating... token
        const token  = crypto.randomBytes(20).toString("hex");

        //updating... user by adding token and expirationTime
        await User.findOneAndUpdate(
                                            {email:email},
                                            {
                                                token:token,
                                                resetPasswordExpires: Date.now() + 5*60*1000,
                                            },
                                            {new:true}

        );

        //link generation...
        //create url
        const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
        const url = `${frontendUrl.replace(/\/$/, "")}/update-password/${token}`;

        //sending... mail
        await mailSender(email, 
            " Reset Ur Password => ",
            `Password Reset Link: ${url}`);

        //returning... final response
        return res.json({
            success:true,
            message:'Email sent successfully, please check email and change password',
        });

    } catch(error){
        console.log(error);
        return res.status(500).json({
            success:false,
            message:'Something went wrong while sending reset PASSWORD mail'
        })

    }
    
}

//resetPassword\

exports.resetPassword = async (req, res) => {
    try {
        // fetching... data
        const {password, confirmPassword, token} = req.body;

        if (!password || !confirmPassword || !token) {
            return res.status(400).json({
                success:false,
                message:'Password, confirm password and token are required',
            });
        }

        //validation
        if(password !== confirmPassword) {
            return res.status(400).json({
                success:false,
                message:'Password does not MATCHED',
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success:false,
                message:'Password must be at least 6 characters long',
            });
        }
        //getting.. userdetails from db using token
        const userDetails = await User.findOne({token: token});
        //if no entry - invalid token
        if(!userDetails) {
            return res.status(400).json({
                success:false, 
                message:'Token is invalid',
            });
        }
        //token time check 
        if( userDetails.resetPasswordExpires < Date.now()  ) {
                return res.status(400).json({
                    success:false,
                    message:'Token is expired, please regenerate your token',
                });
        }
        //hashing... password
        const hashedPassword = await bcrypt.hash(password, 10);

        // updating password
        await User.findOneAndUpdate(
            {token:token},
            {
                password:hashedPassword,
                token:null,
                resetPasswordExpires:null,
            },
            {new:true},
        );
        //sending... final response
        return res.status(200).json({
            success:true,
            message:'Password reset successful',
        });
    }
    catch(error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:'Something went wrong while sending reset pwd mail'
        })
    }
}
