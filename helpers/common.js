const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const hashPassword = async(password)=>{
    const hashedPassword = await bcrypt.hash(password, 20);
    return hashedPassword;
}

const comparePassword = async(password, hashPassword)=>{
    return await bcrypt.compare(password, hashPassword)
}
const generateToken = (user)=>{
    const payload = {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile
    }
    return jwt.sign(payload, 'ARYAN@121!', {expiresIn: '24h'})
}

module.exports = {
    hashPassword,
    comparePassword,
    generateToken
}
