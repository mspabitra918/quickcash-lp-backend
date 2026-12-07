import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/database";

interface AdminSessionAttributes {
  id: string;
  adminId: string;
  refreshTokenHash: string;
  expiresAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

type AdminSessionCreation = Optional<
  AdminSessionAttributes,
  "createdAt" | "updatedAt"
>;

export class AdminSession
  extends Model<AdminSessionAttributes, AdminSessionCreation>
  implements AdminSessionAttributes
{
  declare id: string;
  declare adminId: string;
  declare refreshTokenHash: string;
  declare expiresAt: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

AdminSession.init(
  {
    id: { type: DataTypes.UUID, primaryKey: true },
    adminId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "admin_id",
      references: { model: "admins", key: "id" },
      onDelete: "CASCADE",
    },
    refreshTokenHash: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: "refresh_token_hash",
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: "expires_at",
    },
  },
  { sequelize, tableName: "admin_sessions", underscored: true },
);
