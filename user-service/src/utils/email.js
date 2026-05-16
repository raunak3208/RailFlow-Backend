const sgMail = require('@sendgrid/mail');
const { config } = require('../config');
const logger = require('../config/logger');

if (config.SENDGRID_API_KEY) {
    sgMail.setApiKey(config.SENDGRID_API_KEY);
}

async function sendOtpEmail(email, otp) {
    // If SendGrid is not configured, log the OTP to console (dev mode)
    if (!config.SENDGRID_API_KEY || !config.MAIL_SEND) {
        logger.warn(`[DEV MODE] OTP for ${email}: ${otp}`);
        console.log(`\n========================================`);
        console.log(`  OTP for ${email}: ${otp}`);
        console.log(`========================================\n`);
        return;
    }

    const msg = {
        to: email,
        from: config.MAIL_SEND,
        subject: 'IRCTC Backend Authentication Code',
        text: `Your OTP is: ${otp}. It is valid for ${Math.floor(config.OTP_TTL / 60)} minutes.`,
        html: `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 500px; margin: 40px auto; padding: 30px; border: 1px solid #eaeaea; border-radius: 10px; background-color: #ffffff; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
                <div style="text-align: center; border-bottom: 2px solid #f0f0f0; padding-bottom: 20px; margin-bottom: 25px;">
                    <h2 style="color: #2c3e50; margin: 0; font-size: 24px;">Verification Required</h2>
                </div>
                
                <p style="color: #555555; font-size: 16px; line-height: 1.5; margin-bottom: 20px;">Hello,</p>
                <p style="color: #555555; font-size: 16px; line-height: 1.5; margin-bottom: 25px;">You recently requested to authenticate your account. Please use the verification code below to proceed:</p>
                
                <div style="background-color: #f8f9fa; border: 1px solid #e9ecef; border-radius: 8px; padding: 20px; text-align: center; margin-bottom: 25px;">
                    <span style="display: inline-block; font-size: 36px; font-weight: 700; letter-spacing: 6px; color: #0056b3;">${otp}</span>
                </div>
                
                <p style="color: #777777; font-size: 14px; text-align: center; margin-top: 0;">This code is valid for <strong>${Math.floor(config.OTP_TTL / 60)} minutes</strong>. For your security, please do not share this code with anyone.</p>
                
                <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #f0f0f0; text-align: center;">
                    <p style="color: #aaaaaa; font-size: 12px; margin: 0;">If you didn't request this code, you can safely ignore this email.</p>
                </div>
            </div>
        `
    };

    try {
        await sgMail.send(msg);
        logger.info(`OTP email sent to ${email}`);
    } catch (error) {
        logger.error('Failed to send OTP email', error);
        throw error;
    }
}

module.exports = { sendOtpEmail };
