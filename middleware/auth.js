const jwt = require('jsonwebtoken');

const verifyToken = async(req, res, next)=>{
    try {
        const authHeaders = req.headers.authorization;
        if(!authHeaders) return res.status(400).json({ success: false, message: 'Auth Headers Missing', data: error });
        const token = authHeaders.split(' ')[1];
        if(!token) if(!authHeaders) return res.status(400).json({ success: false, message: 'Bearer Token Missing', data: error });
        const decoded = jwt.verify(token, 'ARYAN@121!');
        req.user = decoded;
        next();
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal Server Error', data: error });
    }
}
module.exports = {
    verifyToken
}
