import { Router } from "express";
import {
  userRegister,
  userLogin,
  userLogout,
  verifyEmail,
  resendVerificationEmail,
  refreshAccessToken,
  forgotPasswordRequest,
  resetForgottenPassword,
  changeCurrentPassword,
  assignRole,
  getCurrentUser,
  changeAvatar,
  deleteUserAccount,
  uploadUserDocument,
  updateUserProfile,
  getAllUsers,
} from "../controllers/users.controller";
import { validate } from "../middlewares/validator.middleware";
import {
  userRegisterSchema,
  userLoginSchema,
  userForgotPasswordRequestSchema,
  userResetForgottenPasswordSchema,
  userChangeCurrentPasswordSchema,
  mongoIdPathVariableSchema,
  userAssignRoleSchema,
  updateUserProfileSchema,
} from "../validators/users.validator";
import {
  authenticateUser,
  verifyPermission,
} from "../middlewares/auth.middleware";
import { UserRolesEnum } from "../constants/index";
import { upload } from "../middlewares/multer.middleware";

const router = Router();

router.route("/").get(authenticateUser, getCurrentUser);
router.route("/register").post(validate(userRegisterSchema), userRegister);

router.route("/login").post(validate(userLoginSchema), userLogin);

router.route("/logout").post(authenticateUser, userLogout);

router.route("/refresh-tokens").post(refreshAccessToken);

router.route("/verify").get(verifyEmail);

router
  .route("/forgot-password")
  .post(validate(userForgotPasswordRequestSchema), forgotPasswordRequest);

router
  .route("/reset-password")
  .post(validate(userResetForgottenPasswordSchema), resetForgottenPassword);

router
  .route("/profile/change-avatar")
  .post(authenticateUser, upload.single("avatar"), changeAvatar);

router
  .route("/profile/resend-verification-email")
  .post(authenticateUser, resendVerificationEmail);

router
  .route("/profile/change-current-password")
  .post(
    authenticateUser,
    validate(userChangeCurrentPasswordSchema),
    changeCurrentPassword,
  );
router
  .route("/profile/update-profile")
  .post(authenticateUser, updateUserProfile);
router
  .route("/profile/upload-documents")
  .post(authenticateUser, upload.single("document"), uploadUserDocument);

router
  .route("/:userId")
  .delete(
    authenticateUser,
    verifyPermission([UserRolesEnum.ADMIN]),
    validate(mongoIdPathVariableSchema("userId")),
    deleteUserAccount,
  );

router
  .route("/profile/assign-role/:userId")
  .post(
    authenticateUser,
    verifyPermission([UserRolesEnum.ADMIN]),
    validate(mongoIdPathVariableSchema("userId")),
    validate(userAssignRoleSchema),
    assignRole,
  );

router
  .route("/all-users")
  .get(authenticateUser, verifyPermission([UserRolesEnum.ADMIN]), getAllUsers);

export default router;
