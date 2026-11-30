import { Router } from 'express';
import * as controller from '../controllers/dashboardController';

export const dashboardRouter = Router();

dashboardRouter.get('/summary', controller.summary);
dashboardRouter.get('/income-expense', controller.incomeExpense);
dashboardRouter.get('/category-breakdown', controller.categoryBreakdown);
dashboardRouter.get('/spending-trend', controller.spendingTrend);
