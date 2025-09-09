import { v2 as cloudinary, UploadApiResponse, UploadApiErrorResponse } from "cloudinary";
import path from "path";

// Cloudinary Config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

/**
 * Detects resource type (image, video, raw) based on file extension
 */
const detectResourceType = (filePath: string): "image" | "video" | "raw" => {
  const ext = path.extname(filePath).toLowerCase();

  if ([".jpg", ".jpeg", ".png", ".gif", ".webp"].includes(ext)) {
    return "image";
  } else if ([".mp4", ".mov", ".avi", ".mkv", ".mpeg"].includes(ext)) {
    return "video";
  }
  return "raw"; // pdf, zip, docs, etc.
};

/**
 * Upload file to Cloudinary with auto resource type detection
 */
export const uploadFileToCloudinary = (
  filePath: string,
  folder: string
): Promise<UploadApiResponse | UploadApiErrorResponse> => {
  const resourceType = detectResourceType(filePath);

  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload(
      filePath,
      { folder, resource_type: resourceType },
      (error, result) => {
        if (error) reject(error);
        else resolve(result as UploadApiResponse);
      }
    );
  });
};

export default cloudinary;
