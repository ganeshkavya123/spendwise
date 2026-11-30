import { Router } from 'express';
import {
  createTransaction,
  deleteTransaction,
  getTransaction,
  listTransactions,
  updateTransaction,
} from '../controllers/transactionController';

export const transactionRouter = Router();

transactionRouter.get('/', listTransactions);
transactionRouter.get('/:id', getTransaction);
transactionRouter.post('/', createTransaction);
transactionRouter.put('/:id', updateTransaction);
transactionRouter.delete('/:id', deleteTransaction);
