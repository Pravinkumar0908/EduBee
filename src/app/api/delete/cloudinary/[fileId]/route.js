import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function DELETE(request, { params }) {
  try {
    const { fileId } = params;

    if (!fileId) {
      return NextResponse.json({ error: 'File ID required' }, { status: 400 });
    }

    console.log('🗑️ Deleting from Cloudinary:', fileId);

    // Delete from Cloudinary
    const result = await cloudinary.uploader.destroy(fileId, {
      resource_type: 'raw'
    });

    if (result.result === 'ok') {
      console.log('✅ File deleted from Cloudinary:', fileId);
      return NextResponse.json({ 
        success: true,
        message: 'File deleted successfully',
        fileId: fileId
      });
    } else {
      console.log('⚠️ File deletion result:', result);
      return NextResponse.json({ 
        success: false,
        message: 'File may not exist or already deleted',
        result: result
      });
    }

  } catch (error) {
    console.error('❌ Cloudinary delete error:', error);
    return NextResponse.json({
      error: 'Delete failed',
      details: error.message
    }, { status: 500 });
  }
}
