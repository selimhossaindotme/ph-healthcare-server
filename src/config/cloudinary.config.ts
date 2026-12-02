import { v2 as cloudinary, UploadApiResponse } from "cloudinary";
import { envVars } from "./env";
import AppError from "../app/errorHelpers/AppError";
import { StatusCodes } from "http-status-codes";

cloudinary.config({
  cloud_name: envVars.cloudinary.CLOUDINARY_CLOUD_NAME,
  api_key: envVars.cloudinary.CLOUDINARY_API_KEY,
  api_secret: envVars.cloudinary.CLOUDINARY_API_SECRET,
});

export const deleteImageFromCloudinary = async (url: string) => {
  try {
    const regex = /^[a-z0-9]{6}-\d{13}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
    const match = url.match(regex);
    if (match && match[1]) {
      const publicId = match[1];
      await cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
      });
      console.log(`Image with public ID ${publicId} deleted from Cloudinary.`);
    }
  } catch (error) {
    console.error("Error deleting image from Cloudinary:", error);
    throw new AppError(
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Failed to delete image from Cloudinary",
    );
  }
};

export const uploadImageToCloudinary = async (
  buffer: Buffer,
  filename: string,
): Promise<UploadApiResponse> => {
  if (!buffer || !filename) {
    throw new AppError(
      StatusCodes.BAD_REQUEST,
      "Buffer and filename are required for uploading to Cloudinary",
    );
  }

  try {
    const extension = filename.split(".").pop()?.toLowerCase();

    const fileNameWithoutExtension = filename
      .split(".")
      .slice(0, -1)
      .join(".")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");

    const uniqueName = `${Math.random().toString(36).substring(2, 8)}-${Date.now()}-${fileNameWithoutExtension}`;

    const folder = extension === "pdf" ? "pdfs" : "images";

    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            resource_type: "auto",
            folder: `ph-healthcare/${folder}`,
            public_id: uniqueName,
          },
          (error, result) => {
            if (error) {
              reject(error);
            } else {
              resolve(result as UploadApiResponse);
            }
          },
        )
        .end(buffer);
    });
  } catch (error) {
    console.error("Error uploading image to Cloudinary:", error);
    throw new AppError(
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Failed to upload image to Cloudinary",
    );
  }
};

export const cloudinaryUpload = cloudinary;
