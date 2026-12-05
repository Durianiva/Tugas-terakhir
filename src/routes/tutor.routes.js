const express = require("express");
const router = express.Router();
const { createCrudService } = require("../services/crud.service");
const { createCrudController } = require("../controllers/crud.controller");

const service = createCrudService({
  table: "tutors",
  fields: ["name", "job_title", "company", "avatar_url", "bio"],
});
const c = createCrudController({
  service,
  resourceName: "tutor",
  requiredFields: ["name"],
});

router.get("/", c.getAll);
router.get("/:id", c.getById);
router.post("/", c.create);
router.patch("/:id", c.update);
router.put("/:id", c.update);
router.delete("/:id", c.remove);

module.exports = router;
