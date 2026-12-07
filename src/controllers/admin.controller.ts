import { Request, Response, NextFunction } from "express";
import { Op } from "sequelize";
import { Lead } from "../models/Lead";
import { decryptPII } from "../utils/encryption";

export async function listLeads(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const search = String(req.query.search || "").trim();
    const where: any = {};
    if (search)
      where[Op.or] = [
        { email: { [Op.iLike]: `%${search}%` } },
        { phoneE164: { [Op.iLike]: `%${search}%` } },
        { firstName: { [Op.iLike]: `%${search}%` } },
        { lastName: { [Op.iLike]: `%${search}%` } },
      ];
    const result = await Lead.findAndCountAll({
      where,
      limit,
      offset: (page - 1) * limit,
      order: [["createdAt", "DESC"]],
      attributes: { exclude: ["dobEncrypted", "monthlyIncomeEncrypted"] },
    });
    res.json({
      success: true,
      page,
      limit,
      total: result.count,
      leads: result.rows,
    });
  } catch (error) {
    next(error);
  }
}

export async function getLead(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id;
    if (typeof id !== "string")
      return res.status(400).json({ success: false, message: "Invalid lead ID." });
    const lead = await Lead.findByPk(id);
    if (!lead)
      return res
        .status(404)
        .json({ success: false, message: "Lead not found." });
    const data = lead.toJSON() as any;
    data.dob = decryptPII(data.dobEncrypted);
    data.monthly_income = Number(decryptPII(data.monthlyIncomeEncrypted));
    delete data.dobEncrypted;
    delete data.monthlyIncomeEncrypted;
    res.json({ success: true, lead: data });
  } catch (error) {
    next(error);
  }
}

export async function dashboard(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const total = await Lead.count();
    const recent = await Lead.count({
      where: { createdAt: { [Op.gte]: new Date(Date.now() - 7 * 86400000) } },
    });
    const duplicates = await Lead.count({ where: { isDuplicate: true } });
    res.json({
      success: true,
      stats: { total_leads: total, last_7_days: recent, duplicates },
    });
  } catch (error) {
    next(error);
  }
}
