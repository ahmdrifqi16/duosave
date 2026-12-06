import { Router } from 'express';
import validateObjectId from '../middleware/validateObjectId.js';
import { list, getOne, create, update, remove } from '../controllers/transactionController.js';

const router = Router();

router.get('/', list);
router.get('/:id', validateObjectId, getOne);
router.post('/', create);
router.put('/:id', validateObjectId, update);
router.delete('/:id', validateObjectId, remove);

export default router;
