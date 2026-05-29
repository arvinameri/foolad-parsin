// server/models/ScrapedTable.js
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const ScrapedTable = sequelize.define(
  "ScrapedTable",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    category_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    table_name: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    table_index: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    headers: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: "scraped_tables",
    timestamps: true,
  },
);

module.exports = ScrapedTable;
