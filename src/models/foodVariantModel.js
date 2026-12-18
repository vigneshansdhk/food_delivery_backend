
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const FoodVariant = sequelize.define(
  "FoodVariant",
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    food_item_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },

    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },

    is_available: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    tableName: "food_variants",
    timestamps: true,
    underscored: true,
  }
);

module.exports = FoodVariant;
