import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/database";

interface AdminAttributes {
  id: string;
  email: string;
  passwordHash: string;
  createdAt?: Date;
  updatedAt?: Date;
}

type AdminCreation = Optional<
  AdminAttributes,
  "id" | "createdAt" | "updatedAt"
>;

export class Admin
  extends Model<AdminAttributes, AdminCreation>
  implements AdminAttributes
{
  declare id: string;
  declare email: string;
  declare passwordHash: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Admin.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: { type: DataTypes.STRING(254), allowNull: false, unique: true },
    passwordHash: {
      type: DataTypes.STRING(60),
      allowNull: false,
      field: "password_hash",
    },
  },
  { sequelize, tableName: "admins", underscored: true },
);
