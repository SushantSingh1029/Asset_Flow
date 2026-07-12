const categoryRepository = require('../repositories/category.repository');
const ApiError = require('../utils/ApiError');

class CategoryService {
  async createCategory(data, adminId) {
    return categoryRepository.create(data, adminId);
  }

  async getAllCategories(query, options) {
    const dbQuery = {};
    if (query.search) {
      dbQuery.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { assetPrefix: { $regex: query.search, $options: 'i' } }
      ];
    }
    if (query.isActive !== undefined) dbQuery.isActive = query.isActive === 'true';
    if (query.parentCategory) dbQuery.parentCategory = query.parentCategory;

    return categoryRepository.findAll(dbQuery, options);
  }

  async getCategoryById(id) {
    const category = await categoryRepository.findById(id);
    if (!category) throw new ApiError(404, 'Category not found');
    return category;
  }

  async updateCategory(id, data, adminId) {
    const category = await categoryRepository.findById(id);
    if (!category) throw new ApiError(404, 'Category not found');
    return categoryRepository.update(id, data, adminId);
  }

  async deleteCategory(id, adminId) {
    const category = await categoryRepository.findById(id);
    if (!category) throw new ApiError(404, 'Category not found');
    return categoryRepository.softDelete(id, adminId);
  }
}

module.exports = new CategoryService();
