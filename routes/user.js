const { Router } = require("express");
const router = Router();
const { z } = require("zod");
const userMiddleware = require("../middleware/user");
const { User, Course, Purchase } = require("../db/index");
const bcrypt = require("bcrypt");
const JWT_SECRET = process.env.JWT_SECRET;
const jwt = require("jsonwebtoken")

const signupSchema = z.object({
    username: z.string().min(1, "username is required"),
    password: z.string().min(6, "password must be at least 6 chars")
})
const signinSchema = z.object({
    username: z.string().min(1),
    password: z.string().min(1)
});


router.post("/signup", async (req, res) => {
    try {
        const result = signupSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                error: "Invalid input",
                details: result.error.issues
            });
        }
        const username = result.data.username.toLowerCase().trim();
        const password = result.data.password;


        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(409).json({
                error: "User already exists"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 5);
        await User.create({
            username: username,
            password: hashedPassword
        })
        return res.status(201).json({
            message: "User created successfully",
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: "Internal server error"
        });
    }
})

router.post("/signin", async (req, res) => {
    try {
        const result = signinSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                error: "Invalid input",
                details: result.error.issues
            });
        }

        const username = result.data.username.toLowerCase().trim();
        const password = result.data.password;

        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({
                error: "Invalid username or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                error: "Invalid username or password"
            });
        }

        const token = jwt.sign(
            {
                userId: user._id,
                role: "user"
            },
            JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.json({
            message: "User logged in successfully",
            token
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: "Internal server error"
        });
    }
});


module.exports = router;