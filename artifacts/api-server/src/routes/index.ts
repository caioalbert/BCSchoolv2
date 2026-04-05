import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import disciplinesRouter from "./disciplines";
import instructorsRouter from "./instructors";
import availabilityRouter from "./availability";
import bookingsRouter from "./bookings";
import messagesRouter from "./messages";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(disciplinesRouter);
router.use(instructorsRouter);
router.use(availabilityRouter);
router.use(bookingsRouter);
router.use(messagesRouter);
router.use(dashboardRouter);

export default router;
