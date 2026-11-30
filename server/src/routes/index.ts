import { Router } from 'express';
import { budgetRouter } from './budgets';
import { categoryRoutes } from './categories';
import { dashboardRouter } from './dashboard';
import { transactionRouter } from './transactions';

export const api = Router();

api.use('/categories', categoryRoutes);
api.use('/transactions', transactionRouter);
api.use('/budgets', budgetRouter);
api.use('/dashboard', dashboardRouter);
