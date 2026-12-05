const express = require("express");
const router = express.Router();
const { createCrudService } = require("../services/crud.service");
const { createCrudController } = require("../controllers/crud.controller");

const service = createCrudService({
  table: "users",
  fields: [
    "full_name",
    "username",
    "email",
    "password_hash",
    "phone_number",
    "gender",
    "avatar_url",
    "role",
    "is_active",
    "is_verified",
  ],
  hidden: ["password_hash", "verification_token"],
});
const c = createCrudController({
  service,
  resourceName: "user",
  requiredFields: ["full_name", "email", "password_hash"],
});

router.get("/", c.getAll);
router.get("/:id", c.getById);
router.post("/", c.create);
router.patch("/:id", c.update);
router.put("/:id", c.update);
router.delete("/:id", c.remove);

module.exports = router;
