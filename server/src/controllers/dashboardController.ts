import { Request, Response } from 'express';
import {
  getCategoryBreakdown,
  getIncomeExpense,
  getSpendingTrend,
  getSummary,
} from '../services/dashboardService';
import { asyncHandler } from '../middleware/asyncHandler';
import { parseQuery } from '../middleware/validate';
import { sendData } from '../utils/respond';
import { monthQuerySchema } from '../validators/common';

export const summary = asyncHandler(async (req: Request, res: Response) => {
  const query = parseQuery(monthQuerySchema, req.query);
  sendData(res, await getSummary(query.month, query.year));
});

export const incomeExpense = asyncHandler(async (req: Request, res: Response) => {
  const query = parseQuery(monthQuerySchema, req.query);
  sendData(res, await getIncomeExpense(query.month, query.year));
});

export const categoryBreakdown = asyncHandler(async (req: Request, res: Response) => {
  const query = parseQuery(monthQuerySchema, req.query);
  sendData(res, await getCategoryBreakdown(query.month, query.year));
});

export const spendingTrend = asyncHandler(async (req: Request, res: Response) => {
  const query = parseQuery(monthQuerySchema, req.query);
  sendData(res, await getSpendingTrend(query.month, query.year));
});
