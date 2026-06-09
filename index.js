const express = require("express");
const prisma = require("./config/db");
const app = express();

app.use(express.json());
require("./helpers/cron");
const routes = require("./routes/index");
app.use(routes);

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Server Stared on PORT: ${PORT}`);
});
