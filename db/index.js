const mongoose = require("mongoose");
const MONGO_URI = process.env.MONGO_URI;
const { z } = require("zod");
const { required } = require("zod/mini");

mongoose.connect(MONGO_URI);

const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
})
const AdminSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
})
const CourseSchema = new mongoose.Schema({
    title: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    creatorId: mongoose.Schema.Types.ObjectId
})

const PurchaseSchema = new mongoose.Schema({
    courseId: mongoose.Schema.Types.ObjectId,
    userId: mongoose.Schema.Types.ObjectId
})

const User = mongoose.model("User", UserSchema);
const Admin = mongoose.model("Admin", AdminSchema);
const Course = mongoose.model("Course", CourseSchema);
const Purchase = mongoose.model("Purchase", PurchaseSchema);

module.exports = {
    User,
    Admin,
    Course,
    Purchase
}