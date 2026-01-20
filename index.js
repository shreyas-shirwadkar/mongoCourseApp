require("dotenv").config();
const express = require("express");
const PORT = process.env.PORT;
const adminRouter = require("./routes/admin")
const userRouter = require("./routes/user")
const courseRouter = require("./routes/course")

const app = express();
app.use(express.json());

app.use("/admin", adminRouter);
app.use("/user", userRouter);
app.use("/course", courseRouter);

app.listen(PORT, () => {
    console.log(`Server listening on PORT: ${PORT}`);
})