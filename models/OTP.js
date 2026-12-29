const mongoose = require("mongoose");
const mailSender = require("../utils/mailSender");
const emailTemplate = require("../mail/templates/emailVerificationTemplate");

const OTPSchema = new mongoose.Schema({
    email:{
        type:String,
        required: true,
        lowercase:true,
        trim:true,
    },
    otp: {
        type:String,
        required:true,
    },
    createdAt: {
        type:Date,
        default:Date.now,
        expires: 5 * 60,
    }
});


// FUNCTION FOR SENDING... EMAILS
async function sendVerificationEmail(email, otp) {
    try{
        const mailResponse = await mailSender(email,
             "Codigo de verificacion - Academia Sigzen",
             emailTemplate(otp));
        console.log("Verification email sent:", mailResponse?.messageId);
    } catch(error) {
        console.log("error while SENDING.. EMAIL", error.message);

        if (process.env.NODE_ENV === "production") {
            throw error;
        }

        console.log("DEV OTP FALLBACK ENABLED. OTP was not emailed.");
    }
}

OTPSchema.pre("save", async function(next) {
    // Only send an email when a new document is created
	if (this.isNew) {
		await sendVerificationEmail(this.email, this.otp);
	}
	next();
} )

const OTP = mongoose.model("OTP", OTPSchema);

module.exports = OTP;
