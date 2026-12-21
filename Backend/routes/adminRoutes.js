const express = require("express");
const { protectAdmin } = require("../middleware/authMiddleware");
const {
  getDashboard,
  getUsers,
  getDoctors,
  createDoctor,
  deleteUser,
} = require("../controllers/adminController");

const router = express.Router();

router.use(protectAdmin);

router.get("/dashboard", getDashboard);
router.get("/users", getUsers);
router.route("/doctors").get(getDoctors).post(createDoctor);
router.delete("/users/:id", deleteUser);

module.exports = router;
