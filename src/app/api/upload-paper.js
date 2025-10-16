import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '50mb',
    },
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { file, folder = 'papers', type = 'paper' } = req.body;

    const uploadResponse = await cloudinary.uploader.upload(file, {
      resource_type: 'auto',
      folder: `question-papers/${folder}`,
      format: 'pdf',
      allowed_formats: ['pdf', 'doc', 'docx'],
    });

    res.status(200).json({
      success: true,
      url: uploadResponse.secure_url,
      publicId: uploadResponse.public_id,
      fileSize: uploadResponse.bytes,
      pages: uploadResponse.pages || 1,
      format: uploadResponse.format,
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      error: 'Upload failed', 
      details: error.message 
    });
  }
}
