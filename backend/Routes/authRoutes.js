const express=require('express')

const AuthController=require('../controllers/authController')

const router=express.Router();

router.post('/signup',AuthController.signup)
router.post('/login',AuthController.login)
router.post('/forgot-password', AuthController.forgotPassword);
router.post('/reset-password', AuthController.resetPassword);
router.post('/google-login', AuthController.googleLogin);


module.exports=router;

// POST http://localhost:3000/api/auth/signup
// POST http://localhost:3000/api/auth/login