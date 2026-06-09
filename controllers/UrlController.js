const prisma = require('../config/db');
const { nanoid } = require('nanoid');
const redis = require('../config/redis');

const generateShortUrl = async(req, res)=>{
    try {
        const { originalUrl } = req.body;
        if (!originalUrl) return res.status(400).json({ success: false, message: 'Missing Required Fields', data: null});
        const shortCode = nanoid(5);
        const newUrl = await prisma.url.create({
            data:{
                originalUrl: originalUrl,
                shortCode: shortCode,
                userId: req.user.id
            }
        })
        const shortUrl = `http://localhost:3001/api/url/${shortCode}`
        return res.status(200).json({ success: true, message: 'Success.', data: shortUrl });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal Server Error', data: error });
    }
}

const redirectUrl = async(req, res)=>{
    try {
        const shortCode = req.params.shortCode;
        if (!shortCode) return res.status(400).json({ success: false, message: 'Missing Required Fields', data: null});
        let originalUrl;
        originalUrl = await redis.get(`url:${shortCode}`)
        if(originalUrl){
            console.log('Cache HIT for Url', originalUrl);
            await redis.hincrby("url_clicks",shortCode,1);
            return res.redirect(originalUrl);
        }
        const url = await prisma.url.findUnique({
            where: {
                shortCode: shortCode
            }
        })
        if(!url) return res.status(400).json({ success: false, message: 'Url Not Found', data: null});
        await redis.set(`url:${shortCode}`, url.originalUrl, 'EX', 300);
        await redis.hincrby("url_clicks", shortCode,1);
        return res.redirect(originalUrl);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal Server Error', data: error });
    }
}

const getStats = async function(req, res){
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const [totalCount, urls] = await Promise.all([
            prisma.url.count({
                where: {
                    userId: req.user.id
                }
            }),
            prisma.url.findMany({
                where: {
                   userId: req.user.id
                },
                skip: (page-1)*limit,
                take: limit
            })
        ])
        return res.status(200).json({ success: true, message: 'Success.', data: urls, totalCount: totalCount })
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal Server Error', data: error });
    }
}

module.exports = {
    generateShortUrl,
    redirectUrl,
    getStats
}
