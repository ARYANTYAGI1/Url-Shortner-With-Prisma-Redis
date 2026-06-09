const cron = require("node-cron");
const prisma = require("../config/db");
const redis = require("../config/redis");

cron.schedule("* * * * *", async () => {
    try {
        console.log("Starting Click Sync...");

        const clicks = await redis.hgetall("url_clicks");

        if (!clicks || Object.keys(clicks).length === 0) {
            console.log("No clicks to sync");
            return;
        }

        for (const [shortCode, count] of Object.entries(clicks)) {

            await prisma.url.update({
                where: {
                    shortCode
                },
                data: {
                    totalClicks: {
                        increment: Number(count)
                    }
                }
            });

            console.log(
                `Updated ${shortCode} with ${count} clicks`
            );
        }

        await redis.del("url_clicks");

        console.log("Click Sync Completed");

    } catch (error) {
        console.log("Click Sync Error:", error);
    }
});
