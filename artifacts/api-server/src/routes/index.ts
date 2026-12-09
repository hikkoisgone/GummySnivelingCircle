import { Router, type IRouter } from "express";
import healthRouter from "./health";
import licenceSharingRouter from "./licence-sharing";

const router: IRouter = Router();

router.use(healthRouter);
router.use(licenceSharingRouter);

export default router;
