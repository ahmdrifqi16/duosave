import { Router } from 'express';
import validateObjectId from '../middleware/validateObjectId.js';
import { list, create, update, remove } from '../controllers/goalController.js';

const router = Router();

router.get('/', list);
router.post('/', create);
router.put('/:id', validateObjectId, update);
router.delete('/:id', validateObjectId, remove);

export default router;
