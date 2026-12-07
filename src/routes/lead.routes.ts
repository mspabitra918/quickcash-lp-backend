import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { createLead } from '../controllers/lead.controller';
const router = Router();
const submitLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false, message: { success: false, message: 'Too many attempts. Please try again later.' } });
/**
 * @openapi
 * /api/v1/lead:
 *   post:
 *     tags:
 *       - Leads
 *     summary: Submit a lead application
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - first_name
 *               - last_name
 *               - email
 *               - phone
 *               - zip
 *               - loan_purpose
 *               - dob
 *               - monthly_income
 *               - employment_type
 *               - housing_status
 *               - terms_privacy_consent
 *               - email_consent
 *               - tcpa_consent
 *               - consent_text
 *               - consent_version
 *             properties:
 *               first_name:
 *                 type: string
 *               last_name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               phone:
 *                 type: string
 *               zip:
 *                 type: string
 *                 pattern: '^\d{5}$'
 *               loan_purpose:
 *                 type: string
 *                 enum: [rent_utilities, vehicle_repair, medical_bills, debt_consolidation, moving, other]
 *               dob:
 *                 type: string
 *                 format: date
 *               monthly_income:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 1000000
 *               employment_type:
 *                 type: string
 *                 enum: [full_time, part_time, self_employed, retired, benefits_disability, not_employed]
 *               housing_status:
 *                 type: string
 *                 enum: [rent, own]
 *               terms_privacy_consent:
 *                 type: boolean
 *                 enum: [true]
 *               email_consent:
 *                 type: boolean
 *                 enum: [true]
 *               tcpa_consent:
 *                 type: boolean
 *               consent_text:
 *                 type: object
 *                 required: [terms_privacy, email]
 *                 properties:
 *                   terms_privacy:
 *                     type: string
 *                   email:
 *                     type: string
 *                   tcpa:
 *                     type: string
 *               consent_version:
 *                 type: string
 *               page_url:
 *                 type: string
 *                 format: uri
 *               referrer:
 *                 type: string
 *               utm_source:
 *                 type: string
 *               utm_medium:
 *                 type: string
 *               utm_campaign:
 *                 type: string
 *               list_id:
 *                 type: string
 *               sid:
 *                 type: string
 *               cid:
 *                 type: string
 *               form_version:
 *                 type: string
 *               turnstile_token:
 *                 type: string
 *               website:
 *                 type: string
 *     responses:
 *       200:
 *         description: Application received
 *       400:
 *         description: Invalid input, consent, or verification
 *       429:
 *         description: Too many submission attempts
 */
router.post('/', submitLimiter, createLead);
export default router;
