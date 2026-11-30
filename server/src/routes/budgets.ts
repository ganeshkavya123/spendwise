import { Router } from 'express';
import * as controller from '../controllers/budgetController';

export const budgetRouter = Router();

budgetRouter.get('/', controller.list);
budgetRouter.post('/', controller.create);
budgetRouter.put('/:id', controller.update);
budgetRouter.delete('/:id', controller.remove);
