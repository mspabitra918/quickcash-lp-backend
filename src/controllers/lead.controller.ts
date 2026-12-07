import { Request, Response, NextFunction } from "express";
import { resolveMx } from "node:dns/promises";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import zipcodes from "zipcodes";
import { Op } from "sequelize";
import { leadSchema } from "../validators/lead.schema";
import { Lead } from "../models/Lead";
import { encryptPII } from "../utils/encryption";
import { sha256 } from "../utils/hash";
import { verifyTurnstile } from "../services/turnstile";

function validAdultDob(value: string): boolean {
  const dob = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(dob.getTime()) || dob.toISOString().slice(0, 10) !== value)
    return false;
  const now = new Date();
  let age = now.getUTCFullYear() - dob.getUTCFullYear();
  const beforeBirthday =
    now.getUTCMonth() < dob.getUTCMonth() ||
    (now.getUTCMonth() === dob.getUTCMonth() &&
      now.getUTCDate() < dob.getUTCDate());
  if (beforeBirthday) age--;
  return age >= 18 && dob <= now;
}

export async function createLead(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const parsed = leadSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({
        success: false,
        message: "Please check the form fields.",
        // errors: parsed.error.flatten().fieldErrors,
        errors: parsed.error.flatten(),
        details: parsed.error.issues,
      });
    const data = parsed.data;
    // Honeypot: silently accept bots without saving a lead.
    if (data.website)
      return res.status(200).json({
        success: true,
        message: "Your application has been received.",
      });
    if (data.consent_version !== process.env.CONSENT_VERSION) {
      return res.status(400).json({
        success: false,
        message:
          "The consent form has been updated. Please refresh and try again.",
      });
    }
    if (!validAdultDob(data.dob))
      return res.status(400).json({
        success: false,
        message: "You must be at least 18 years old to apply.",
      });
    const phone = parsePhoneNumberFromString(data.phone, "US");
    if (
      !phone ||
      !phone.isValid() ||
      phone.country !== "US" ||
      !/^[2-9]\d{2}/.test(phone.nationalNumber)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit US mobile phone number.",
      });
    }
    const zip = zipcodes.lookup(data.zip);
    if (!zip || !zip.state)
      return res
        .status(400)
        .json({ success: false, message: "Enter a valid US ZIP code." });
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    // const captchaOkay = await verifyTurnstile(data.turnstile_token, ip);
    // if (!captchaOkay)
    //   return res.status(400).json({
    //     success: false,
    //     message: "Please complete the security check and try again.",
    //   });

    const email = data.email.toLowerCase();
    const emailDomain = email.split("@")[1];
    try {
      const mxRecords = await resolveMx(emailDomain);
      if (!mxRecords.length)
        return res.status(400).json({
          success: false,
          message: "Enter an email address with a valid mail domain.",
        });
    } catch {
      return res.status(400).json({
        success: false,
        message:
          "We could not verify this email domain. Check the address and try again.",
      });
    }
    if (data.tcpa_consent && !data.consent_text.tcpa.trim()) {
      return res.status(400).json({
        success: false,
        message: "The phone and text consent text is missing.",
      });
    }
    const phoneE164 = phone.number;
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const duplicate = await Lead.findOne({
      where: {
        createdAt: { [Op.gte]: since },
        [Op.or]: [
          { emailHash: sha256(email) },
          { phoneHash: sha256(phoneE164) },
        ],
      },
      attributes: ["id"],
    });
    const lead = await Lead.create({
      firstName: data.first_name,
      lastName: data.last_name,
      email,
      emailHash: sha256(email),
      phoneE164,
      phoneHash: sha256(phoneE164),
      zip: data.zip,
      state: zip.state,
      loanPurpose: data.loan_purpose,
      dobEncrypted: encryptPII(data.dob),
      monthlyIncomeEncrypted: encryptPII(String(data.monthly_income)),
      employmentType: data.employment_type,
      housingStatus: data.housing_status,
      termsPrivacyConsent: data.terms_privacy_consent,
      emailConsent: data.email_consent,
      tcpaConsent: data.tcpa_consent,
      consentText: {
        ...data.consent_text,
        terms_privacy_accepted: true,
        email_accepted: true,
        tcpa_accepted: data.tcpa_consent,
      },
      consentVersion: data.consent_version,
      consentTimestamp: new Date(),
      ipAddress: ip,
      userAgent: req.get("user-agent") || "",
      pageUrl: data.page_url || "",
      referrer: data.referrer,
      utmSource: data.utm_source,
      utmMedium: data.utm_medium,
      utmCampaign: data.utm_campaign,
      listId: data.list_id,
      sid: data.sid,
      cid: data.cid,
      formVersion: data.form_version,
      isDuplicate: Boolean(duplicate),
    });
    return res.status(200).json({
      success: true,
      message: "Your application has been received.",
      lead_id: lead.id,
      duplicate: Boolean(duplicate),
    });
  } catch (error) {
    next(error);
  }
}
