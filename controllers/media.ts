import { Request, Response } from "express";
import { uploadFileToCloudinary  } from "../utils/cloudinary";
import { UploadApiResponse,UploadApiErrorResponse } from "cloudinary";
import Media from "../models/Media"; // MongoDB model

export const uploadMedia = async (req: Request, res: Response): Promise<any> => {
  try {
    const filePath = req.file?.path;
    if (!filePath) {
      return res.status(400).json({ message: "No file provided" });
    }

    // Upload to Cloudinary
    const uploadResult: UploadApiResponse | UploadApiErrorResponse =
  await uploadFileToCloudinary(filePath, "media_uploads");

    if ("error" in uploadResult) {
      return res.status(500).json({
        message: "Cloudinary upload failed",
        error: uploadResult.error,
      });
    }

    // Save in DB
    const newMedia = await Media.create({
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      folder: uploadResult.folder,
    });

    return res.status(200).json({
      success: true,
      message: "File uploaded & saved successfully",
      media: newMedia,
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server error",
      error,
    });
  }
};

export const getAllMedia = async (req: Request, res: Response): Promise<any> =>{
    try {
        const media = await Media.find().sort({ createdBy: -1 });

        if(!media || media.length === 0){
            return res.status(404).json({
                message: "No media found"
            });
        }

        return res.status(200).json({
            success: true,
            messsge: "Media fetched successfully",
            data: media,
        });
    } catch (error) {
        console.error("Fetch media error:", error);
        res.status(500).json({
            success: false,
            message: "Internal Server error",
            error,
        });
    }
}

export const getMediaById = async (req: Request, res: Response): Promise<any> =>{
    try {
        const { mediaId } = req.params;
        if(!mediaId){
            return res.status(400).json({
                message: "Media ID is required"
            });
        }

        const media = await Media.findById(mediaId)
        .populate({
          path: "action.userId", 
          select: "username email" 
        });

        if(!media){
            return res.status(404).json({
                message: "Media not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Media fetched successfully",
            data: media,
        });
    } catch (error) {
        console.error("Fetch media by ID error:", error);
        res.status(500).json({
            success: false,
            message: "Internal Server error",
            error,
        });
    }
}

export const deleteMedia = async (req: Request, res: Response): Promise<any> =>{
    try {
        const { mediaId } = req.params;
        if(!mediaId){
            return res.status(400).json({
                message: "Media ID is required"
            });
        }
        const media = await Media.findByIdAndDelete(mediaId);
        if(!media){
            return res.status(404).json({
                message: "Media not found"
            });
        }
        return res.status(200).json({
            success: true,
            message: "Media deleted successfully",
        });
    }
    catch (error) {
        console.error("Delete media error:", error);
        res.status(500).json({
            success: false,
            message: "Internal Server error",
            error,
        });
    } 
}

export const userActionOnMedia = async (req: Request, res: Response): Promise<any> =>{
  try {
    const { mediaId, userAction } = req.body;
    const userId = (req as Request & { user?: { id: string } }).user?.id;

    if(!mediaId || !userId || !userAction){
        return res.status(400).json({
            message: "All field are required"
        });
    }

    const media = await Media.findById(mediaId);
    if(!media){
        return res.status(404).json({
            message: "Media not found"
        });
    }

    media.action.push({ userId, userAction } as any);
    await media.save();

    return res.status(200).json({
        success: true,
        message: "User action recorded successfully",
        data: media,
    });
  } catch (error) {
    console.error("User action error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server error",
      error,
    });
  }
}  
