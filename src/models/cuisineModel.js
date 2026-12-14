const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Cuisine = sequelize.define(
  "Cuisine",
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: "cuisines",
    timestamps: true,
    updatedAt: false,
    underscored: true,
  }
);

module.exports = Cuisine;