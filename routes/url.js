const express = require("express");
const router = express.Router();
const UrlController = require("../controllers/UrlController");
const { verifyToken } = require("../middleware/auth");

router.post("/", verifyToken, UrlController.generateShortUrl);
router.get("/:shortCode", UrlController.redirectUrl);
router.get("/my/stats", verifyToken, UrlController.getStats);

module.exports = router;
