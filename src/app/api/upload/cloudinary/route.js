import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request) {
  const debugInfo = {
    timestamp: new Date().toISOString(),
    requestId: Math.random().toString(36).substr(2, 9),
    steps: []
  };

  function addDebugStep(step, status, data = {}) {
    debugInfo.steps.push({ step, status, timestamp: new Date().toISOString(), data });
    console.log(`[${debugInfo.requestId}] ${step}: ${status}`, data);
  }

  try {
    addDebugStep('INIT', 'Started Cloudinary upload');

    // Check Cloudinary configuration
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      addDebugStep('CONFIG_CHECK', 'FAILED - Missing Cloudinary credentials');
      return NextResponse.json({ 
        error: 'Cloudinary credentials not configured',
        debug: debugInfo
      }, { status: 500 });
    }

    addDebugStep('CONFIG_CHECK', 'Success', {
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      hasApiKey: !!process.env.CLOUDINARY_API_KEY,
      hasApiSecret: !!process.env.CLOUDINARY_API_SECRET
    });

    const formData = await request.formData();
    const file = formData.get('file');
    const fileName = formData.get('fileName') || file?.name;
    const folderType = formData.get('folderType') || 'notes';

    addDebugStep('FORM_DATA', 'Complete', {
      hasFile: !!file,
      fileName: fileName,
      fileSize: formatFileSize(file.size),
      fileType: file.type,
      folderType: folderType
    });

    if (!file) {
      addDebugStep('VALIDATION', 'FAILED - No file provided');
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // File size validation (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      addDebugStep('VALIDATION', 'FAILED - File too large');
      return NextResponse.json({ 
        error: `File too large: ${formatFileSize(file.size)} (max 10MB)` 
      }, { status: 400 });
    }

    // File type validation
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
      'image/jpeg',
      'image/png',
      'image/gif'
    ];

    if (!allowedTypes.includes(file.type)) {
      addDebugStep('VALIDATION', 'WARNING - File type not in allowed list', { fileType: file.type });
    }

    addDebugStep('VALIDATION', 'Success', { fileSize: formatFileSize(file.size) });

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    addDebugStep('FILE_PROCESSING', 'Complete', {
      bufferSize: buffer.length,
      base64Length: buffer.toString('base64').length
    });

    // Generate unique public_id
    const timestamp = Date.now();
    const uniqueId = Math.random().toString(36).substr(2, 9);
    const fileExtension = fileName.split('.').pop();
    const publicId = `studyhub/${folderType}/${timestamp}-${uniqueId}`;

    addDebugStep('PUBLIC_ID_GENERATION', 'Complete', { publicId });

    // Upload to Cloudinary
    addDebugStep('CLOUDINARY_UPLOAD', 'Starting upload');

    const uploadResult = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          resource_type: 'raw', // For non-image files like PDFs
          public_id: publicId,
          folder: `studyhub/${folderType}`,
          use_filename: true,
          unique_filename: false,
          overwrite: true,
          context: {
            original_name: fileName,
            upload_date: new Date().toISOString(),
            file_size: file.size.toString(),
            file_type: file.type
          },
          tags: ['studyhub', folderType, 'student-material']
        },
        (error, result) => {
          if (error) {
            addDebugStep('CLOUDINARY_UPLOAD', 'FAILED', { error: error.message });
            reject(error);
          } else {
            addDebugStep('CLOUDINARY_UPLOAD', 'Success', {
              publicId: result.public_id,
              secureUrl: result.secure_url,
              resourceType: result.resource_type,
              bytes: result.bytes
            });
            resolve(result);
          }
        }
      ).end(buffer);
    });

    // Generate different URL formats
    const baseUrl = uploadResult.secure_url;
    const downloadUrl = cloudinary.url(uploadResult.public_id, {
      resource_type: 'raw',
      flags: 'attachment'
    });

    addDebugStep('URL_GENERATION', 'Complete', {
      baseUrl: baseUrl,
      downloadUrl: downloadUrl
    });

    // Response
    const result = {
      success: true,
      fileId: uploadResult.public_id,
      fileName: fileName,
      originalName: fileName,
      size: file.size,
      mimeType: file.type,
      folderType: folderType,
      
      // Cloudinary specific
      cloudinaryId: uploadResult.public_id,
      resourceType: uploadResult.resource_type,
      
      // URLs for different purposes
      webViewLink: baseUrl,
      webContentLink: baseUrl,
      directLink: baseUrl,
      embedLink: baseUrl,
      downloadLink: downloadUrl,
      
      // Additional Cloudinary URLs
      secureUrl: uploadResult.secure_url,
      publicUrl: uploadResult.url,
      
      // Metadata
      uploadedAt: uploadResult.created_at || new Date().toISOString(),
      storage: 'Cloudinary (25 credits/month free)',
      version: uploadResult.version,
      etag: uploadResult.etag,
      
      debug: debugInfo
    };

    addDebugStep('COMPLETE', 'Upload successful', {
      fileId: uploadResult.public_id,
      secureUrl: uploadResult.secure_url,
      totalSteps: debugInfo.steps.length
    });

    return NextResponse.json(result);

  } catch (error) {
    addDebugStep('ERROR', 'Upload failed', { 
      error: error.message,
      stack: error.stack
    });
    
    console.error('Cloudinary upload error:', error);
    
    return NextResponse.json({
      error: 'Upload failed',
      details: error.message,
      debug: debugInfo
    }, { status: 500 });
  }
}

export async function GET() {
  try {
    // Test Cloudinary configuration
    const hasConfig = !!(process.env.CLOUDINARY_CLOUD_NAME && 
                        process.env.CLOUDINARY_API_KEY && 
                        process.env.CLOUDINARY_API_SECRET);

    return NextResponse.json({
      status: hasConfig ? 'ready' : 'error',
      message: hasConfig ? 'Cloudinary API working' : 'Cloudinary not configured',
      storage: 'Cloudinary',
      freeCredits: '25 per month',
      maxFileSize: '10MB',
      supportedTypes: ['PDF', 'DOC', 'DOCX', 'PPT', 'PPTX', 'TXT', 'Images'],
      config: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME || 'Not set',
        hasApiKey: !!process.env.CLOUDINARY_API_KEY,
        hasApiSecret: !!process.env.CLOUDINARY_API_SECRET
      },
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    return NextResponse.json({
      status: 'error',
      error: error.message
    });
  }
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
