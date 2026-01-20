const { Router } = require("express");
const router = Router();
const { z } = require("zod");
const adminMiddleware = require("../middleware/admin");
const { Admin, Course, Purchase } = require("../db/index");
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const JWT_SECRET = process.env.JWT_SECRET

const signupSchema = z.object({
    username: z.string().min(1, "username is required"),
    password: z.string().min(6, "password must be at least 6 chars")
})
const signinSchema = z.object({
    username: z.string().min(1),
    password: z.string().min(1)
});
const createCourseSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().min(1, "Description is required"),
    price: z.number().positive("Price must be a positive number"),
});
const updateCourseSchema = z.object({
    courseId: z.string().min(1),
    title: z.string().min(1).optional(),
    description: z.string().min(1).optional(),
    price: z.number().positive().optional()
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


        const existingUser = await Admin.findOne({ username });
        if (existingUser) {
            return res.status(409).json({
                error: "User already exists"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 5);
        await Admin.create({
            username,
            password: hashedPassword
        })
        return res.status(201).json({
            message: "Admin created successfully",
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({
            error: "Internal server error"
        })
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

        const admin = await Admin.findOne({ username });
        if (!admin) {
            return res.status(401).json({
                error: "Invalid username or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(password, admin.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                error: "Invalid username or password"
            });
        }

        const token = jwt.sign(
            { userId: admin._id, role: "admin" },
            JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.json({
            message: "Admin logged in successfully",
            token
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: "Internal server error"
        });
    }
});


router.post("/course", adminMiddleware, async (req, res) => {
    try {
        const adminId = req.admin.userId;
        if (!adminId) return res.status(401).json({ error: "Unauthorized" })
        const result = createCourseSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                error: "Invalid input",
                details: result.error.issues
            })
        }
        const { title, description, price } = result.data;
        const course = await Course.create({
            title: title,
            description: description,
            price: price,
            creatorId: adminId
        })
        return res.status(201).json({ message: "Course added successfully", courseId: course._id })
    } catch (err) {
        return res.status(500).json({
            error: "Internal server error"
        })
    }
})
router.put("/course", adminMiddleware, async (req, res) => {
    try {
        const adminId = req.admin.userId;
        if (!adminId) return res.status(401).json({ error: "Unauthorized" });
        const result = updateCourseSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                error: "Invalid input",
                details: result.error.issues
            });
        }
        const { courseId, title, description, price } = result.data;
        const updateResult = await Course.updateOne({
            _id: courseId,
            creatorId: adminId
        }, {
            ...(title && { title }),
            ...(description && { description }),
            ...(price && { price })
        });

        if (updateResult.matchedCount === 0) {
            return res.status(404).json({
                error: "Course not found or not authorized"
            });
        }
        return res.status(200).json({
            message: "Course updated successfully",
            courseId
        });
    } catch (err) {
        return res.status(500).json({ error: "Server Internal Error" })
    }
})
router.get("/course/bulk", adminMiddleware, async (req, res) => {
    // Fetch courses from DB
    try {
        const adminId = req.admin.userId;
        if (!adminId) return res.status(401).json({ error: "Unauthorized" });
        const courses = await Course.find({ creatorId: adminId });
        return res.status(201).json({ courses })
    } catch (err) {
        return res.status(500).json({ error: "Internal server error" })
    }
})

module.exports = router;