const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middlewares/auth.middleware");

router.use("/", require("./auth.routes"));              

router.use("/upload", require("./upload.routes"));     

const courseRoutes = require("./course.routes");
router.use("/course", courseRoutes);                    
router.use("/courses", verifyToken, courseRoutes);      

router.use("/categories", require("./category.routes"));
router.use("/tutors", require("./tutor.routes"));
router.use("/users", require("./user.routes"));

router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Edu Course REST API",
    endpoints: {
      auth: ["POST /register", "POST /login", "GET /verify-email?token="],
      upload: ["POST /upload (form-data: file)"],
      course_public: ["GET /course?topic=&search=&sortBy=&order=", "GET /course/:id", "POST /course", "PATCH /course/:id", "DELETE /course/:id"],
      course_protected: ["GET /courses (butuh header Authorization: Bearer <token>)"],
      categories: ["GET /categories", "GET /categories/:id", "POST /categories", "PATCH /categories/:id", "DELETE /categories/:id"],
      tutors: ["GET /tutors", "GET /tutors/:id", "POST /tutors", "PATCH /tutors/:id", "DELETE /tutors/:id"],
      users: ["GET /users", "GET /users/:id", "POST /users", "PATCH /users/:id", "DELETE /users/:id"],
    },
  });
});

module.exports = router;
