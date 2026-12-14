const express = require("express");

const router = express.Router();

const foodCategoryController = require("../controllers/foodCategoryController");

const { authenticate } = require("../middleware/authMiddleware");

router.post('/create/:restaurantId',authenticate,foodCategoryController.createCategory);
router.get("/get/:restaurantId/categories",authenticate,foodCategoryController.getRestaurantCategories);
router.get("/get-categoryId/:id",authenticate,foodCategoryController.getCategoryById);
router.put("/update/:id",authenticate,foodCategoryController.updateCategory);
router.patch("/update-status/:id",authenticate,foodCategoryController.updateCategoryStatus);
router.delete("/delete/:id",authenticate,foodCategoryController.deleteCategory);



module.exports = router;