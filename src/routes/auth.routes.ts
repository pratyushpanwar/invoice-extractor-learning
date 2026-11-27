import { Router } from "express";
import { validateBody } from "../middlewares/validateRequest.js";
import { LoginSchema, RegistrationSchema } from "../schemas/auth.schema.js";
import { registerController } from "../controllers/registration.controller.js";
import { loginController } from "../controllers/login.controller.js";


const router = Router();

router.post('/register', validateBody(RegistrationSchema), registerController);
router.post('/login', validateBody(LoginSchema), loginController);
export default router;
