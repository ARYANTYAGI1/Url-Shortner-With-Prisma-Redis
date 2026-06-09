const prisma = require('../config/db');
const redis = require('../config/redis');
const CommonHelper = require('../helpers/common');

const registerUser = async function(req, res) {
    try {
        const { fullName, email, password, mobile } = req.body;
        if(!fullName || !email || !password || !mobile){
            return res.status(400).json({ success: false, message: 'Missing Required Fields', data: null});
        }
        const checkEmail = await prisma.user.findUnique({
            where: {
                email: email
            }
        });
        if(checkEmail) return res.status(400).json({ success: false, message: 'Email Already In Use.', data: null});
        const checkMobile = await prisma.user.findUnique({
            where: {
                mobile: mobile
            }
        });
        if(checkMobile) return res.status(400).json({ success: false, message: 'Mobile Already In Use', data: null});
        const hashedPassword = await CommonHelper.hashPassword(password);
        const newUser = await prisma.user.create({
            data: {
                fullName: fullName,
                email: email,
                mobile: mobile,
                password: hashedPassword
            }
        })
        return res.status(201).json({ success: true, message: 'User Register Successfully', data: newUser.id });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal Server Error', data: error });
    }
}

const loginWithEmail = async function(req, res) {
 try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Missing Required Fields', data: null});
    const user = await prisma.user.findUnique({
        where: {
            email: email
        }
    })
    if (!user) return res.status(400).json({ success: false, message: 'Email Not Registerd with Us.', data: null});
    const matchPassword = await CommonHelper.comparePassword(password, user.password);
    if(user && !matchPassword) return res.status(400).json({ success: false, message: 'Invalid Password', data: null});
    const updatedUser = await prisma.user.update({
        where: {
            id: user.id
        },
        data: {
            isLoggedIn: true
        }
    });
    const token = CommonHelper.generateToken(updatedUser);
    return res.status(200).json({ success: true, message: 'User Login Successfully', data: { ...updatedUser, token }});
 } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: 'Internal Server Error', data: error });
 }
}

const loginWithMobile = async function(req, res) {
    try {
        const { mobile } = req.body;
        if (!req.body.mobile) return res.status(400).json({ success: false, message: 'Missing Required Fields', data: null});
        const user = await prisma.user.findUnique({
            where: {
                mobile: mobile
            }
        })
        if (!user) {
            return res.status(400).json({ success: false, message: 'Mobile Not Registerd with Us.', data: null});
        }
        const otp = Math.floor(10000 + Math.random() * 90000);
        await redis.set(`otp:${req.body.mobile}`, otp, "EX", 30);
        return res.status(200).json({ success: true, message: 'OTP Sent to Mobile', data: otp });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal Server Error', data: error });
    }
}

const verifyMobileOTP = async function(req,res) {
    try {
        const { otp, mobile } = req.body;
        if (!otp || !mobile) return res.status(400).json({ success: false, message: 'Missing Required Fields', data: null});
        const user = await prisma.user.findUnique({
            where: {
                mobile: mobile
            }
        })
        if (!user) return res.status(400).json({ success: false, message: 'Mobile Not Registerd with Us.', data: null});
        const value = await redis.get(`otp:${mobile}`);
        if(!value) {
            return res.status(400).json({ success: false, message: 'Invalid or Expired OTP.', data: null});
        }
        if(value!=otp) {
            return res.status(400).json({ success: false, message: 'Invalid OTP.', data: null});
        }
        const updatedUser = await prisma.user.update({
            where: {
                id: user.id
            },
            data: {
               isLoggedIn: true,
            }
        })
        const token = CommonHelper.generateToken(updatedUser);
        await redis.del(`otp:${mobile}`);
        return res.status(200).json({ success: true, message: 'User Login Successfully', data: { ...updatedUser, token }});
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal Server Error', data: error });
    }
}

const getProfile = async function (req, res) {
    try {
        const id = req.user.id;
        let user = await redis.hgetall(`user:${id}`);
        if (user && user.id) {
            console.log('Cache Hit for Profile');
            return res.status(200).json({ success: true, message: 'Success', data: user });
        }
        user = await prisma.user.findUnique({
            where: {
                id: id
            },
            select: {
                fullName: true,
                email: true,
                mobile: true,
                isActive: true,
                isLoggedIn: true
            }
        })
        await redis.hset(`user:${id}`, user);
        if (!user) return res.status(400).json({ success: false, message: 'User Not Found', data: null });
        return res.status(200).json({ success: true, message: 'User Login Successfully', data: user });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal Server Error', data: error });
    }
}
module.exports = {
    registerUser,
    loginWithEmail,
    loginWithMobile,
    verifyMobileOTP,
    getProfile
}
