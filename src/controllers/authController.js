const bcrypt = require('bcrypt');
const User = require('../models/userModel');
const { generateToken } = require('../utils/jwt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

// Register Method
exports.register = async (req, res, next) => {
    try {

        const { name, email, password, role, phone } = req.body;

        // Check Email
        const exists = await User.findOne({
            where: { email }
        });

        if (exists) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        // Encrypt Password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create User
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role,
            phone
        });

        // Generate JWT
        const token = generateToken(user);

        //remove password from user data before sending response
        const userData = user.toJSON();
        delete userData.password;

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            access_token: token,
            data: userData
        });

    } catch (error) {
        next(error);
    }
};

// Login Method
exports.login = async (req, res, next) => {
    try {

        const { email, password } = req.body;

        // Check email
        const user = await User.scope('withPassword').findOne({
            where: { email }
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Generate JWT Token

        const accessToken = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_ACCESS_SECRET,
            {
                expiresIn: process.env.JWT_ACCESS_EXPIRES_IN
            }
        );

        const refreshToken = jwt.sign(
            {
                id: user.id
            },
            process.env.JWT_REFRESH_SECRET,
            {
                expiresIn: process.env.JWT_REFRESH_EXPIRES_IN
            }
        );


        // Remove password
        const userData = user.toJSON();
        delete userData.password;

        return res.status(200).json({
            success: true,
            message: "Login successful",
            accessToken,
            refreshToken,
            data: userData
        });

    } catch (error) {
        next(error);
    }
};

// Refresh Token Method

exports.refreshToken = async (req, res) => {

    try {

        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(401).json({
                success: false,
                message: "Refresh token is required"
            });
        }

        const decoded = jwt.verify(
            refreshToken,
            process.env.JWT_REFRESH_SECRET
        );

        const user = await User.findByPk(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        const accessToken = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_ACCESS_SECRET,
            {
                expiresIn: process.env.JWT_ACCESS_EXPIRES_IN
            }
        );

        return res.status(200).json({
            success: true,
            accessToken
        });

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: "Invalid Refresh Token"
        });

    }

};

//Logout Method

exports.logout = async (req, res) => {

    return res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });

};


// change Password Method

exports.changePassword = async (req, res, next) => {
    try {

        const { currentPassword, newPassword, confirmPassword } = req.body;

        const user = await User.scope('withPassword').findByPk(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Check current password
        const isMatch = await bcrypt.compare(currentPassword, user.password);

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        // Check new password
        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New password and confirm password do not match"
            });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password
        await user.update({
            password: hashedPassword
        });

        return res.status(200).json({
            success: true,
            message: "Password Changed successfully"
        });

    } catch (error) {
        next(error);
    }
};


// forgot password

exports.forgotPassword = async (req, res) => {

    try {

        const { email } = req.body;

        const user = await User.findOne({
            where: {
                email
            }
        });

        if (!user) {

            return res.status(404).json({
                success: false,
                message: "Email not found"
            });

        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            process.env.JWT_ACCESS_SECRET,
            {
                expiresIn: process.env.JWT_ACCESS_EXPIRES_IN
            }
        );

        const transporter = nodemailer.createTransport({

            service: "gmail",

            auth: {

                user: process.env.EMAIL,

                pass: process.env.EMAIL_PASSWORD

            }

        });

        const resetLink =
            `http://localhost:3000/api/auth/reset-password/${token}`;

        await transporter.sendMail({

            from: process.env.EMAIL,

            to: email,

            subject: "Reset Password",

            html: `
                <h3>Password Reset</h3>

                <p>Click below link.</p>

                <a href="${resetLink}">
                    Reset Password
                </a>

                <p>Link expires in 15 minutes.</p>
            `

        });

        return res.status(200).json({

            success: true,

            message: "Reset password link sent"

        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({

            message: "Internal server error"

        });

    }

};


// reset password

exports.resetPassword = async (req, res) => {

    try {

        const { password, confirmPassword,token } = req.body;

        if (password !== confirmPassword) { // Check password and confirm password  

            return res.status(400).json({
                success: false,
                message: "Password and confirm password do not match"
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

        const user = await User.findByPk(decoded.id);

        if (!user) {

            return res.status(404).json({
                success: false,
                message: "User not found"
            });

        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await user.update({
            password: hashedPassword
        });

        return res.status(200).json({
            success: true,
            message: "Password reset successfully"
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal server error"
        });

    }

};
