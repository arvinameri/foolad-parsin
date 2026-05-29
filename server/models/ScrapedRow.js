// server/models/ScrapedRow.js
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const ScrapedRow = sequelize.define(
  "ScrapedRow",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    table_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    category_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    row_index: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    data: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    product_name: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    price: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    price_numeric: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },
    is_contact_price: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    fluctuation: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    updated_label: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    is_manual_override: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    manual_price: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },
    manual_note: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
  },
  {
    tableName: "scraped_rows",
    timestamps: true,
  },
);

module.exports = ScrapedRow;
