const categoryService = require('../services/category.service');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

class CategoryController {
  createCategory = asyncHandler(async (req, res) => {
    const category = await categoryService.createCategory(req.body, req.user.id);
    res.status(201).json(new ApiResponse(201, category, 'Category created successfully'));
  });

  getCategories = asyncHandler(async (req, res) => {
    const { search, isActive, parentCategory, page, limit, sortBy, sortOrder } = req.query;
    const sort = {};
    if (sortBy) sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    else sort.createdAt = -1;

    const result = await categoryService.getAllCategories(
      { search, isActive, parentCategory },
      { page, limit, sort }
    );
    res.status(200).json(new ApiResponse(200, result, 'Categories retrieved successfully'));
  });

  getCategory = asyncHandler(async (req, res) => {
    const category = await categoryService.getCategoryById(req.params.id);
    res.status(200).json(new ApiResponse(200, category, 'Category retrieved successfully'));
  });

  updateCategory = asyncHandler(async (req, res) => {
    const category = await categoryService.updateCategory(req.params.id, req.body, req.user.id);
    res.status(200).json(new ApiResponse(200, category, 'Category updated successfully'));
  });

  deleteCategory = asyncHandler(async (req, res) => {
    await categoryService.deleteCategory(req.params.id, req.user.id);
    res.status(200).json(new ApiResponse(200, null, 'Category deleted successfully'));
  });
}

module.exports = new CategoryController();
