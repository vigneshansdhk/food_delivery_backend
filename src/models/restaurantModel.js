const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Restaurant = sequelize.define(
  "Restaurant",
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    owner_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },

    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
    },

    phone: {
      type: DataTypes.STRING(15),
      allowNull: false,
    },

    email: {
      type: DataTypes.STRING(150),
    },

    address: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    city: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    state: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    country: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    pincode: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },

    latitude: {
      type: DataTypes.DECIMAL(10, 7),
    },

    longitude: {
      type: DataTypes.DECIMAL(10, 7),
    },

    opening_time: {
      type: DataTypes.TIME,
      allowNull: false,
    },

    closing_time: {
      type: DataTypes.TIME,
      allowNull: false,
    },

    is_open: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },

    status: {
      type: DataTypes.ENUM(
        "pending",
        "approved",
        "rejected",
        "inactive"
      ),
      defaultValue: "pending",
    },
  },
  {
    tableName: "restaurants",
    timestamps: true,
    paranoid: true,
    underscored: true,
  }
);

module.exports = Restaurant;