const { Router } = require("express");
const router = Router();
const { z } = require("zod");
const userMiddleware = require("../middleware/user");
const { User, Course, Purchase } = require("../db/index");
const mongoose = require("mongoose")

router.get("/", async (req, res) => {
    // Fetch courses from DB
    const courses = await Course.find({});
    return res.json({ courses });
})

router.post("/:courseId/purchase", userMiddleware, async (req, res) => {
    try {
        const { courseId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({
                error: "Invalid course id"
            });
        }

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({
                error: "Course not found"
            });
        }

        const userId = req.user.userId;

        const existingPurchase = await Purchase.findOne({
            courseId,
            userId
        });

        if (existingPurchase) {
            return res.status(409).json({
                error: "Course already purchased"
            });
        }
        await Purchase.create({
            courseId,
            userId
        })
        return res.json({ message: "Course purchased successfully" })
    } catch (err) {
        return res.status(500).json({ error: "Internal server error" })
    }
})

router.get("/purchases", userMiddleware, async (req, res) => {
    const userId = req.user.userId;
    const purchasedCourses = await Purchase.find({ userId });
    const courses = await Course.find({
        _id: { $in: purchasedCourses.map(x => x.courseId) }
    })
    return res.json({ courses })
})

module.exports = router;