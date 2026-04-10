const Category = require("../models/Category");

// GET /api/categories — system presets + user নিজের categories
const getCategories = async (req, res) => {
  try {
    const { type } = req.query;
    const filter = {
      $or: [{ isSystem: true }, { userId: req.user._id }],
    };
    if (type) filter.type = type;

    const categories = await Category.find(filter).sort({ isSystem: -1, groupName: 1, nameEn: 1 });

    // Group করে পাঠানো
    const grouped = categories.reduce((acc, cat) => {
      const key = cat.groupName || "অন্যান্য";
      if (!acc[key]) acc[key] = [];
      acc[key].push(cat);
      return acc;
    }, {});

    res.json({ categories, grouped });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// POST /api/categories — custom category বানানো
const createCategory = async (req, res) => {
  try {
    const { nameEn, nameBn, type, groupName, icon } = req.body;
    if (!nameEn || !type) return res.status(400).json({ message: "nameEn and type are required" });

    const category = await Category.create({
      userId: req.user._id,
      nameEn,
      nameBn,
      type,
      groupName,
      icon: icon || "tag",
      isSystem: false,
    });
    res.status(201).json({ category });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "এই নামে category আগেই আছে।" });
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE /api/categories/:id — শুধু নিজের category delete করা যাবে
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findOne({ _id: req.params.id, userId: req.user._id, isSystem: false });
    if (!category) return res.status(404).json({ message: "Category not found or cannot delete system category" });

    await category.deleteOne();
    res.json({ message: "Category deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getCategories, createCategory, deleteCategory };
