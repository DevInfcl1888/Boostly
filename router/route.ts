import express  from "express";
import auth from "../middleware/auth";

const router = express.Router();

import {
    createUser,
    login,
    forgotPassword,
    verifyOTP,
    resetPassword,
    getAllUsers
} from "../controllers/user";

import  { upload }  from "../utils/multer";

import { 
    uploadMedia,
    getAllMedia,
    getMediaById,
    deleteMedia,
    userActionOnMedia 
} from "../controllers/media";

router.post("/register", createUser);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOTP);
router.post("/reset-password", auth, resetPassword);
router.get("/all-users", getAllUsers);



router.post("/upload", upload.single('image'), uploadMedia);
router.get("/get-media", getAllMedia);
router.get("/get-media/:mediaId", getMediaById);
router.delete("/delete-media/:mediaId", deleteMedia);
router.post("/media-action", auth, userActionOnMedia);

export default router;
