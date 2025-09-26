import { NextRequest, NextResponse } from 'next/server';
import { multimediaHandler } from '@/lib/multimedia-handler';
import { withRateLimit, rateLimiters, getRateLimitHeaders } from '@/lib/rate-limiter';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    // Apply rate limiting
    const rateLimitCheck = await withRateLimit(rateLimiters.upload)(request);
    if (rateLimitCheck) {
      return rateLimitCheck;
    }

    const data = await request.formData();
    const file: File | null = data.get('file') as unknown as File;
    const issueId = data.get('issueId') as string;
    const userId = data.get('userId') as string;
    const fileType = data.get('fileType') as string || 'image'; // image, video, audio, document

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Configure processing options based on file type
    const processingOptions = {
      maxSize: fileType === 'video' ? 100 * 1024 * 1024 : 50 * 1024 * 1024, // 100MB for video, 50MB for others
      allowedTypes: fileType === 'video' 
        ? ['video/mp4', 'video/webm', 'video/quicktime']
        : fileType === 'audio'
        ? ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp3']
        : ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
      generateThumbnail: fileType === 'image' || fileType === 'video',
      compressImage: fileType === 'image',
      maxWidth: fileType === 'image' ? 1920 : undefined,
      maxHeight: fileType === 'image' ? 1080 : undefined,
      quality: fileType === 'image' ? 85 : undefined
    };

    // Process the file
    const processedFile = await multimediaHandler.processFile(file, processingOptions);

    // Store file metadata in database
    const fileRecord = await db.mediaFile.create({
      data: {
        id: processedFile.id,
        originalName: processedFile.originalName,
        filename: processedFile.filename,
        mimeType: processedFile.mimeType,
        size: processedFile.size,
        path: processedFile.path,
        thumbnailPath: processedFile.thumbnailPath,
        metadata: processedFile.metadata,
        issueId: issueId || null,
        userId: userId || null,
        fileType: fileType
      }
    });

    // If this is associated with an issue, update the issue
    if (issueId) {
      const issue = await db.civicIssue.findUnique({
        where: { id: issueId }
      });

      if (issue) {
        // Update issue with file reference
        await db.civicIssue.update({
          where: { id: issueId },
          data: {
            imageUrl: fileType === 'image' ? processedFile.path : issue.imageUrl,
            voiceNoteUrl: fileType === 'audio' ? processedFile.path : issue.voiceNoteUrl
          }
        });
      }
    }

    const response = NextResponse.json({
      success: true,
      file: {
        id: processedFile.id,
        filename: processedFile.filename,
        mimeType: processedFile.mimeType,
        size: processedFile.size,
        thumbnailPath: processedFile.thumbnailPath,
        metadata: processedFile.metadata,
        url: `/api/media/${processedFile.id}`,
        thumbnailUrl: processedFile.thumbnailPath ? `/api/media/${processedFile.id}/thumbnail` : null
      }
    });

    // Add rate limit headers
    const rateLimitHeaders = getRateLimitHeaders(rateLimiters.upload, request);
    Object.entries(rateLimitHeaders).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    return response;
  } catch (error) {
    console.error('Upload error:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('File size exceeds')) {
        return NextResponse.json({ 
          error: 'File too large',
          message: error.message 
        }, { status: 413 });
      }
      
      if (error.message.includes('File type')) {
        return NextResponse.json({ 
          error: 'Invalid file type',
          message: error.message 
        }, { status: 415 });
      }
    }
    
    return NextResponse.json({ 
      error: 'Upload failed',
      message: 'An error occurred while processing the file'
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const issueId = searchParams.get('issueId');
    const userId = searchParams.get('userId');
    const fileType = searchParams.get('fileType');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: any = {};
    
    if (issueId) {
      where.issueId = issueId;
    }
    
    if (userId) {
      where.userId = userId;
    }
    
    if (fileType) {
      where.fileType = fileType;
    }

    const skip = (page - 1) * limit;

    const [files, totalCount] = await Promise.all([
      db.mediaFile.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      db.mediaFile.count({ where })
    ]);

    return NextResponse.json({
      files,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
        hasNext: page * limit < totalCount,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching files:', error);
    return NextResponse.json(
      { error: 'Failed to fetch files' },
      { status: 500 }
    );
  }
}