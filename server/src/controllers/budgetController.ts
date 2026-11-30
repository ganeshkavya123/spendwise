import { Request, Response } from 'express';
import { createBudget, deleteBudget, listBudgets, updateBudget } from '../services/budgetService';
import { BudgetInput } from '../types';
import { asyncHandler } from '../middleware/asyncHandler';
import { parseBody, parseQuery } from '../middleware/validate';
import { parseId } from '../utils/ids';
import { sendData } from '../utils/respond';
import { budgetBodySchema, budgetQuerySchema } from '../validators/budgets';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const query = parseQuery(budgetQuerySchema, req.query);
  sendData(res, await listBudgets(query.month, query.year));
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const body = parseBody(budgetBodySchema, req.body) as BudgetInput;
  sendData(res, await createBudget(body), 201);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const body = parseBody(budgetBodySchema, req.body) as BudgetInput;
  sendData(res, await updateBudget(parseId(String(req.params.id)), body));
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const id = parseId(String(req.params.id));
  await deleteBudget(id);
  sendData(res, { id, deleted: true });
});
