import { z } from 'zod';
import { isAllowedIcon } from '../utils/icons';

export const categoryQuerySchema = z.object({
  type: z.enum(['income', 'expense']).optional(),
});

export const categoryBodySchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(40, 'Name must be 40 characters or fewer.'),
  type: z.enum(['income', 'expense'], { required_error: 'Choose income or expense.', invalid_type_error: 'Choose income or expense.' }),
  icon: z.string().refine(isAllowedIcon, 'Choose a supported icon.'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Choose a color in the form #RRGGBB.'),
});
