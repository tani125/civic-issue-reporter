import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { multimediaHandler } from '@/lib/multimedia-handler';
import { withRateLimit, rateLimiters } from '@/lib/rate-limiter';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Apply rate limiting for media access
    const rateLimitCheck = await withRateLimit(rateLimiters.api)(request);
    if (rateLimitCheck) {
      return rateLimitCheck;
    }

    const { id } = params;
    const isThumbnail = request.nextUrl.searchParams.get('thumbnail') === 'true';

    // Get file record from database
    const fileRecord = await db.mediaFile.findUnique({
      where: { id }
    });

    if (!fileRecord) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    // Determine which file to serve
    const filePath = isThumbnail && fileRecord.thumbnailPath 
      ? fileRecord.thumbnailPath 
      : fileRecord.path;

    try {
      // Get file stream
      const fileStream = await multimediaHandler.getFileStream(filePath);
      
      // Set appropriate headers
      const headers = new Headers();
      headers.set('Content-Type', fileRecord.mimeType);
      headers.set('Content-Length', fileRecord.size.toString());
      headers.set('Cache-Control', 'public, max-age=31536000'); // Cache for 1 year
      headers.set('ETag', `"${fileRecord.id}"`);
      
      // Set filename for download
      headers.set('Content-Disposition', `inline; filename="${fileRecord.originalName}"`);

      return new NextResponse(fileStream as any, {
        status: 200,
        headers
      });
    } catch (error) {
      console.error('Error serving file:', error);
      return NextResponse.json(
        { error: 'File not found on disk' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Error in media API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Get file record from database
    const fileRecord = await db.mediaFile.findUnique({
      where: { id }
    });

    if (!fileRecord) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    // Delete file from disk
    await multimediaHandler.deleteFile({
      id: fileRecord.id,
      originalName: fileRecord.originalName,
      filename: fileRecord.filename,
      mimeType: fileRecord.mimeType,
      size: fileRecord.size,
      path: fileRecord.path,
      thumbnailPath: fileRecord.thumbnailPath || undefined,
      metadata: fileRecord.metadata as any,
      createdAt: fileRecord.createdAt
    });

    // Delete record from database
    await db.mediaFile.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting file:', error);
    return NextResponse.json(
      { error: 'Failed to delete file' },
      { status: 500 }
    );
  }
}


