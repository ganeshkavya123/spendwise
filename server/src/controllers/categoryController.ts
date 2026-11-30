import { Request, Response } from 'express';
import { createCategory, deleteCategory, listCategories, updateCategory } from '../services/categoryService';
import { CategoryInput } from '../types';
import { asyncHandler } from '../middleware/asyncHandler';
import { parseBody, parseQuery } from '../middleware/validate';
import { parseId } from '../utils/ids';
import { sendData } from '../utils/respond';
import { categoryBodySchema, categoryQuerySchema } from '../validators/categories';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const query = parseQuery(categoryQuerySchema, req.query);
  sendData(res, await listCategories(query.type));
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const body = parseBody(categoryBodySchema, req.body) as CategoryInput;
  sendData(res, await createCategory(body), 201);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const body = parseBody(categoryBodySchema, req.body) as CategoryInput;
  sendData(res, await updateCategory(parseId(String(req.params.id)), body));
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const id = parseId(String(req.params.id));
  await deleteCategory(id);
  sendData(res, { id, deleted: true });
});
