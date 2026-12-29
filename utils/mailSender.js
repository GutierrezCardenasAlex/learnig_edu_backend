const nodemailer = require("nodemailer");

const getMailConfig = () => {
    const host = process.env.MAIL_HOST;
    const port = Number(process.env.MAIL_PORT || 587);
    const user = process.env.MAIL_USER;
    const rawPass = process.env.MAIL_PASS || "";
    const pass = host === "smtp.gmail.com" ? rawPass.replace(/\s/g, "") : rawPass;

    return {
        host,
        port,
        secure: port === 465,
        auth: {
            user,
            pass,
        },
    };
};

const mailSender = async (email, title, body) => {
    try {
        const transporter = nodemailer.createTransport(getMailConfig());

        const info = await transporter.sendMail({
            from: `"Academia Sigzen" <${process.env.MAIL_USER}>`,
            to: email,
            subject: title,
            html: body,
        });

        console.log("Correo enviado:", info.messageId);
        return info;
    } catch (error) {
        console.log("ERROR EMAIL:", error.message);
        throw error;
    }
};

module.exports = mailSender;
module.exports.getMailConfig = getMailConfig;
