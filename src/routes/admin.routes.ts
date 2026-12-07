import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  authenticateAdminIfPresent,
  requireAdmin,
} from "../middleware/adminAuth";
import {
  getAdminProfile,
  loginAdmin,
  logoutAdmin,
  refreshAdminSession,
  registerAdmin,
} from "../controllers/adminAuth.controller";
import { dashboard, getLead, listLeads } from "../controllers/admin.controller";
const router = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many login attempts. Try again later." },
});
const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many token refresh attempts. Try again later.",
  },
});

/**
 * @openapi
 * /api/v1/admin/register:
 *   post:
 *     tags:
 *       - Admin
 *     summary: Bootstrap the first admin or register another admin
 *     description: The first admin can register without authentication. Later registrations require an existing admin session.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminCredentials'
 *     responses:
 *       201:
 *         description: Admin account created
 *       400:
 *         description: Invalid email or password
 *       401:
 *         description: An authenticated admin is required after bootstrap
 *       409:
 *         description: Email is already registered
 */
router.post("/register", authenticateAdminIfPresent, registerAdmin);

/**
 * @openapi
 * /api/v1/admin/login:
 *   post:
 *     tags:
 *       - Admin
 *     summary: Authenticate an admin
 *     description: Returns 15-minute access and 7-day refresh JWTs, and sets Secure, HttpOnly cookies.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminCredentials'
 *     responses:
 *       200:
 *         description: Admin authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AdminTokenPair'
 *       401:
 *         description: Invalid email or password
 *       429:
 *         description: Too many login attempts
 */
router.post("/login", loginLimiter, loginAdmin);

/**
 * @openapi
 * /api/v1/admin/refresh:
 *   post:
 *     tags:
 *       - Admin
 *     summary: Rotate the refresh token and issue a new access token
 *     description: Accepts the refresh token from the HttpOnly cookie or the request body. Each successful request invalidates the previous refresh token.
 *     security:
 *       - AdminRefreshCookie: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshTokenRequest'
 *     responses:
 *       200:
 *         description: New access and refresh tokens issued
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AdminTokenPair'
 *       401:
 *         description: Missing, expired, or previously used refresh token
 *       429:
 *         description: Too many refresh attempts
 */
router.post("/refresh", refreshLimiter, refreshAdminSession);

/**
 * @openapi
 * /api/v1/admin/logout:
 *   post:
 *     tags:
 *       - Admin
 *     summary: End the current admin session
 *     security:
 *       - AdminBearer: []
 *       - AdminSessionCookie: []
 *     responses:
 *       200:
 *         description: Session revoked and cookie cleared
 *       401:
 *         description: Missing or invalid authentication
 */
router.post("/logout", requireAdmin, logoutAdmin);

/**
 * @openapi
 * /api/v1/admin/me:
 *   get:
 *     tags:
 *       - Admin
 *     summary: Get the authenticated admin profile
 *     security:
 *       - AdminBearer: []
 *       - AdminSessionCookie: []
 *     responses:
 *       200:
 *         description: Authenticated admin profile
 *       401:
 *         description: Missing or invalid authentication
 */
router.get("/me", requireAdmin, getAdminProfile);

router.use(requireAdmin);
/**
 * @openapi
 * /api/v1/admin/dashboard:
 *   get:
 *     tags:
 *       - Admin
 *     summary: Get lead dashboard statistics
 *     security:
 *       - AdminBearer: []
 *       - AdminSessionCookie: []
 *     responses:
 *       200:
 *         description: Lead statistics
 *       401:
 *         description: Missing or invalid authentication
 */
router.get("/dashboard", dashboard);
/**
 * @openapi
 * /api/v1/admin/leads:
 *   get:
 *     tags:
 *       - Admin
 *     summary: List leads
 *     security:
 *       - AdminBearer: []
 *       - AdminSessionCookie: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 25
 *       - in: query
 *         name: search
 *         description: Search by email, phone, first name, or last name
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Paginated lead list
 *       401:
 *         description: Missing or invalid authentication
 */
router.get("/leads", listLeads);
/**
 * @openapi
 * /api/v1/admin/leads/{id}:
 *   get:
 *     tags:
 *       - Admin
 *     summary: Get a lead by ID
 *     description: Returns decrypted date of birth and monthly income. Restrict access.
 *     security:
 *       - AdminBearer: []
 *       - AdminSessionCookie: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lead details
 *       401:
 *         description: Missing or invalid authentication
 *       404:
 *         description: Lead not found
 */
router.get("/leads/:id", getLead);

export default router;
