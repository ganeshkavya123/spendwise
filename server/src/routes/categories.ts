import { Router } from 'express';
import * as controller from '../controllers/categoryController';

export const categoryRoutes = Router();

categoryRoutes.get('/', controller.list);
categoryRoutes.post('/', controller.create);
categoryRoutes.put('/:id', controller.update);
categoryRoutes.delete('/:id', controller.remove);
