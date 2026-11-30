import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/asyncHandler';
import { parseBody, parseQuery } from '../middleware/validate';
import { create, getById, list, remove, update } from '../services/transactionService';
import { TransactionInput } from '../types';
import { parseId } from '../utils/ids';
import { sendData } from '../utils/respond';
import { transactionBodySchema, transactionQuerySchema } from '../validators/transactions';

export const listTransactions = asyncHandler(async (req: Request, res: Response) => {
  const query = parseQuery(transactionQuerySchema, req.query);
  sendData(res, await list(query));
});

export const getTransaction = asyncHandler(async (req: Request, res: Response) => {
  sendData(res, await getById(parseId(String(req.params.id))));
});

export const createTransaction = asyncHandler(async (req: Request, res: Response) => {
  const body = parseBody(transactionBodySchema, req.body) as TransactionInput;
  sendData(res, await create(body), 201);
});

export const updateTransaction = asyncHandler(async (req: Request, res: Response) => {
  const body = parseBody(transactionBodySchema, req.body) as TransactionInput;
  sendData(res, await update(parseId(String(req.params.id)), body));
});

export const deleteTransaction = asyncHandler(async (req: Request, res: Response) => {
  const id = parseId(String(req.params.id));
  await remove(id);
  sendData(res, { id, deleted: true });
});
