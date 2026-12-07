import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/database";

interface LeadAttributes {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  emailHash: string;
  phoneE164: string;
  phoneHash: string;
  zip: string;
  state: string;
  loanPurpose: string;
  dobEncrypted: string;
  monthlyIncomeEncrypted: string;
  employmentType: string;
  housingStatus: string;
  termsPrivacyConsent: boolean;
  emailConsent: boolean;
  tcpaConsent: boolean;
  consentText: object;
  consentVersion: string;
  consentTimestamp: Date;
  ipAddress: string;
  userAgent: string;
  pageUrl: string;
  referrer: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  listId: string;
  sid: string;
  cid: string;
  formVersion: string;
  isDuplicate: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
type LeadCreation = Optional<
  LeadAttributes,
  "id" | "state" | "isDuplicate" | "createdAt" | "updatedAt"
>;

export class Lead
  extends Model<LeadAttributes, LeadCreation>
  implements LeadAttributes
{
  declare id: string;
  declare firstName: string;
  declare lastName: string;
  declare email: string;
  declare emailHash: string;
  declare phoneE164: string;
  declare phoneHash: string;
  declare zip: string;
  declare state: string;
  declare loanPurpose: string;
  declare dobEncrypted: string;
  declare monthlyIncomeEncrypted: string;
  declare employmentType: string;
  declare housingStatus: string;
  declare termsPrivacyConsent: boolean;
  declare emailConsent: boolean;
  declare tcpaConsent: boolean;
  declare consentText: object;
  declare consentVersion: string;
  declare consentTimestamp: Date;
  declare ipAddress: string;
  declare userAgent: string;
  declare pageUrl: string;
  declare referrer: string;
  declare utmSource: string;
  declare utmMedium: string;
  declare utmCampaign: string;
  declare listId: string;
  declare sid: string;
  declare cid: string;
  declare formVersion: string;
  declare isDuplicate: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Lead.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    firstName: {
      type: DataTypes.STRING(80),
      allowNull: false,
      field: "first_name",
    },
    lastName: {
      type: DataTypes.STRING(80),
      allowNull: false,
      field: "last_name",
    },
    email: { type: DataTypes.STRING(254), allowNull: false },
    emailHash: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: "email_hash",
    },
    phoneE164: {
      type: DataTypes.STRING(16),
      allowNull: false,
      field: "phone_e164",
    },
    phoneHash: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: "phone_hash",
    },
    zip: { type: DataTypes.STRING(5), allowNull: false },
    state: { type: DataTypes.STRING(2), allowNull: false },
    loanPurpose: {
      type: DataTypes.STRING(40),
      allowNull: false,
      field: "loan_purpose",
    },
    dobEncrypted: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: "dob_encrypted",
    },
    monthlyIncomeEncrypted: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: "monthly_income_encrypted",
    },
    employmentType: {
      type: DataTypes.STRING(40),
      allowNull: false,
      field: "employment_type",
    },
    housingStatus: {
      type: DataTypes.STRING(10),
      allowNull: false,
      field: "housing_status",
    },
    termsPrivacyConsent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      field: "terms_privacy_consent",
    },
    emailConsent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      field: "email_consent",
    },
    tcpaConsent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      field: "tcpa_consent",
    },
    consentText: {
      type: DataTypes.JSONB,
      allowNull: false,
      field: "consent_text",
    },
    consentVersion: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: "consent_version",
    },
    consentTimestamp: {
      type: DataTypes.DATE,
      allowNull: false,
      field: "consent_timestamp",
    },
    ipAddress: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: "ip_address",
    },
    userAgent: { type: DataTypes.TEXT, allowNull: false, field: "user_agent" },
    pageUrl: { type: DataTypes.TEXT, allowNull: false, field: "page_url" },
    referrer: { type: DataTypes.TEXT, allowNull: false },
    utmSource: {
      type: DataTypes.STRING(250),
      allowNull: false,
      field: "utm_source",
    },
    utmMedium: {
      type: DataTypes.STRING(250),
      allowNull: false,
      field: "utm_medium",
    },
    utmCampaign: {
      type: DataTypes.STRING(250),
      allowNull: false,
      field: "utm_campaign",
    },
    listId: { type: DataTypes.STRING(250), allowNull: false, field: "list_id" },
    sid: { type: DataTypes.STRING(250), allowNull: false },
    cid: { type: DataTypes.STRING(250), allowNull: false },
    formVersion: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: "form_version",
    },
    isDuplicate: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: "is_duplicate",
    },
  },
  { sequelize, tableName: "leads", underscored: true },
);
