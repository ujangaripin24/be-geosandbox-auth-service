const { body } = require('express-validator');
const db = require('../models/index');
const TblUsers = db.TblUsers;

const RegisterValidation = [
    body('username')
        .notEmpty().withMessage("Username tidak boleh kosong")
        .custom(async (value) => {
            try {
                const existingUsername = await TblUsers.findOne({ where: { username: value } });
                if (existingUsername) {
                    throw new Error("username sudah terdaftar");
                }
                return true;
            } catch (error) {
                if (error.message === "username sudah terdaftar") {
                    throw error;
                }
                console.error("Database error during username validation:", error.message);
                throw new Error("Gagal memverifikasi username pada database");
            }
        }),
    body('email')
        .notEmpty().withMessage("Email tidak boleh kosong")
        .isEmail().withMessage("Email tidak valid")
        .custom(async (a) => {
            try {
                const existingUser = await TblUsers.findOne({ where: { email: a } });
                if (existingUser) {
                    throw new Error("email sudah terdaftar");
                }
                return true;
            } catch (error) {
                if (error.message === "email sudah terdaftar") {
                    throw error;
                }
                console.error("Database error during email validation:", error.message);
                throw new Error("Gagal memverifikasi email pada database");
            }
        }),
    body('password').notEmpty().withMessage("Password tidak boleh kosong").isLength({ min: 8 }).withMessage("Password minimal 8 karakter"),
    body('confPassword').notEmpty().withMessage("Confirm password tidak boleh kosong").custom((value, { req }) => {
        if (value !== req.body.password) {
            throw new Error("Password dan confirm password tidak sama");
        }
        return true;
    }),
];

const ForgetPasswordValidation = [
    body('email')
        .notEmpty().withMessage("Email tidak boleh kosong")
        .isEmail().withMessage("Email tidak valid"),
];

const UpdatePasswordValidation = [
    body('password')
        .notEmpty().withMessage("Password tidak boleh kosong")
        .isLength({ min: 8 }).withMessage("Password minimal 8 karakter"),
    body('confPassword')
        .notEmpty().withMessage("Confirm password tidak boleh kosong")
        .custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error("Password dan confirm password tidak sama");
            }
            return true;
        }),
];


const ResendActivationValidation = [
    body("email")
        .notEmpty().withMessage("Email tidak boleh kosong")
        .isEmail().withMessage("Email tidak valid"),
];

module.exports = {
    RegisterValidation,
    ForgetPasswordValidation,
    UpdatePasswordValidation,
    ResendActivationValidation,
};
