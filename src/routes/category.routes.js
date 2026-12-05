const express = require("express");
const router = express.Router();
const { createCrudService } = require("../services/crud.service");
const { createCrudController } = require("../controllers/crud.controller");

const service = createCrudService({
  table: "categories",
  fields: ["name", "slug", "description"],
});
const c = createCrudController({
  service,
  resourceName: "category",
  requiredFields: ["name", "slug"],
});

router.get("/", c.getAll);
router.get("/:id", c.getById);
router.post("/", c.create);
router.patch("/:id", c.update);
router.put("/:id", c.update);
router.delete("/:id", c.remove);

module.exports = router;
