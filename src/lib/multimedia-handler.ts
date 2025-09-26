import { createWriteStream, createReadStream, unlink } from 'fs';
import { pipeline } from 'stream/promises';
import { extname, basename } from 'path';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';

export interface MediaFile {
  id: string;
  originalName: string;
  filename: string;
  mimeType: string;
  size: number;
  path: string;
  thumbnailPath?: string;
  metadata: {
    width?: number;
    height?: number;
    duration?: number;
    format?: string;
  };
  createdAt: Date;
}

export interface ProcessingOptions {
  maxSize: number; // in bytes
  allowedTypes: string[];
  generateThumbnail: boolean;
  compressImage: boolean;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

export class MultimediaHandler {
  private uploadDir: string;
  private thumbnailDir: string;
  private defaultOptions: ProcessingOptions;

  constructor() {
    this.uploadDir = process.env.UPLOAD_DIR || './uploads';
    this.thumbnailDir = process.env.THUMBNAIL_DIR || './uploads/thumbnails';
    this.defaultOptions = {
      maxSize: 50 * 1024 * 1024, // 50MB
      allowedTypes: [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/gif',
        'video/mp4',
        'video/webm',
        'audio/mpeg',
        'audio/wav',
        'audio/ogg'
      ],
      generateThumbnail: true,
      compressImage: true,
      maxWidth: 1920,
      maxHeight: 1080,
      quality: 85
    };
  }

  /**
   * Process and store multimedia file
   */
  async processFile(
    file: File,
    options: Partial<ProcessingOptions> = {}
  ): Promise<MediaFile> {
    const config = { ...this.defaultOptions, ...options };
    
    // Validate file
    this.validateFile(file, config);
    
    const fileId = uuidv4();
    const extension = extname(file.name);
    const filename = `${fileId}${extension}`;
    const filePath = `${this.uploadDir}/${filename}`;
    
    // Convert File to Buffer
    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Process based on file type
    let processedBuffer = buffer;
    let metadata: any = {};
    
    if (file.type.startsWith('image/')) {
      const result = await this.processImage(buffer, config);
      processedBuffer = result.buffer;
      metadata = result.metadata;
    } else if (file.type.startsWith('video/')) {
      const result = await this.processVideo(buffer, config);
      processedBuffer = result.buffer;
      metadata = result.metadata;
    } else if (file.type.startsWith('audio/')) {
      const result = await this.processAudio(buffer, config);
      processedBuffer = result.buffer;
      metadata = result.metadata;
    }
    
    // Save processed file
    await this.saveFile(processedBuffer, filePath);
    
    // Generate thumbnail if needed
    let thumbnailPath: string | undefined;
    if (config.generateThumbnail && file.type.startsWith('image/')) {
      thumbnailPath = await this.generateThumbnail(processedBuffer, fileId);
    }
    
    return {
      id: fileId,
      originalName: file.name,
      filename,
      mimeType: file.type,
      size: processedBuffer.length,
      path: filePath,
      thumbnailPath,
      metadata,
      createdAt: new Date()
    };
  }

  /**
   * Process image file with compression and resizing
   */
  private async processImage(
    buffer: Buffer,
    config: ProcessingOptions
  ): Promise<{ buffer: Buffer; metadata: any }> {
    let sharpInstance = sharp(buffer);
    
    // Get metadata
    const metadata = await sharpInstance.metadata();
    
    // Resize if needed
    if (config.maxWidth || config.maxHeight) {
      sharpInstance = sharpInstance.resize(
        config.maxWidth,
        config.maxHeight,
        {
          fit: 'inside',
          withoutEnlargement: true
        }
      );
    }
    
    // Compress if needed
    if (config.compressImage) {
      sharpInstance = sharpInstance.jpeg({
        quality: config.quality,
        progressive: true
      });
    }
    
    const processedBuffer = await sharpInstance.toBuffer();
    
    return {
      buffer: processedBuffer,
      metadata: {
        width: metadata.width,
        height: metadata.height,
        format: metadata.format
      }
    };
  }

  /**
   * Process video file (placeholder - would need ffmpeg in production)
   */
  private async processVideo(
    buffer: Buffer,
    config: ProcessingOptions
  ): Promise<{ buffer: Buffer; metadata: any }> {
    // In production, this would use ffmpeg to:
    // - Compress video
    // - Extract metadata
    // - Generate thumbnails
    
    return {
      buffer, // For now, return original buffer
      metadata: {
        duration: 0, // Would be extracted from video
        format: 'mp4'
      }
    };
  }

  /**
   * Process audio file (placeholder - would need audio processing library)
   */
  private async processAudio(
    buffer: Buffer,
    config: ProcessingOptions
  ): Promise<{ buffer: Buffer; metadata: any }> {
    // In production, this would:
    // - Compress audio
    // - Extract metadata
    // - Convert format if needed
    
    return {
      buffer, // For now, return original buffer
      metadata: {
        duration: 0, // Would be extracted from audio
        format: 'mp3'
      }
    };
  }

  /**
   * Generate thumbnail for image
   */
  private async generateThumbnail(
    buffer: Buffer,
    fileId: string
  ): Promise<string> {
    const thumbnailPath = `${this.thumbnailDir}/${fileId}_thumb.jpg`;
    
    await sharp(buffer)
      .resize(300, 300, {
        fit: 'cover',
        position: 'center'
      })
      .jpeg({ quality: 80 })
      .toFile(thumbnailPath);
    
    return thumbnailPath;
  }

  /**
   * Save file to disk
   */
  private async saveFile(buffer: Buffer, filePath: string): Promise<void> {
    const writeStream = createWriteStream(filePath);
    await pipeline(
      createReadStream(buffer as any),
      writeStream
    );
  }

  /**
   * Validate file before processing
   */
  private validateFile(file: File, config: ProcessingOptions): void {
    // Check file size
    if (file.size > config.maxSize) {
      throw new Error(`File size exceeds maximum allowed size of ${config.maxSize / (1024 * 1024)}MB`);
    }
    
    // Check file type
    if (!config.allowedTypes.includes(file.type)) {
      throw new Error(`File type ${file.type} is not allowed`);
    }
  }

  /**
   * Get file stream for serving
   */
  async getFileStream(filePath: string): Promise<NodeJS.ReadableStream> {
    return createReadStream(filePath);
  }

  /**
   * Delete file and its thumbnail
   */
  async deleteFile(mediaFile: MediaFile): Promise<void> {
    try {
      await unlink(mediaFile.path);
      if (mediaFile.thumbnailPath) {
        await unlink(mediaFile.thumbnailPath);
      }
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  }

  /**
   * Get file info without loading into memory
   */
  async getFileInfo(filePath: string): Promise<{
    size: number;
    mimeType: string;
    lastModified: Date;
  }> {
    const fs = await import('fs/promises');
    const stats = await fs.stat(filePath);
    
    // Try to determine MIME type from file extension
    const ext = extname(filePath).toLowerCase();
    const mimeTypes: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.mp4': 'video/mp4',
      '.webm': 'video/webm',
      '.mp3': 'audio/mpeg',
      '.wav': 'audio/wav',
      '.ogg': 'audio/ogg'
    };
    
    return {
      size: stats.size,
      mimeType: mimeTypes[ext] || 'application/octet-stream',
      lastModified: stats.mtime
    };
  }

  /**
   * Batch process multiple files
   */
  async processBatch(
    files: File[],
    options: Partial<ProcessingOptions> = {}
  ): Promise<MediaFile[]> {
    const results: MediaFile[] = [];
    
    for (const file of files) {
      try {
        const processedFile = await this.processFile(file, options);
        results.push(processedFile);
      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error);
        // Continue with other files
      }
    }
    
    return results;
  }

  /**
   * Clean up old files (for maintenance)
   */
  async cleanupOldFiles(olderThanDays: number = 30): Promise<number> {
    const fs = await import('fs/promises');
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);
    
    let deletedCount = 0;
    
    try {
      const files = await fs.readdir(this.uploadDir);
      
      for (const file of files) {
        const filePath = `${this.uploadDir}/${file}`;
        const stats = await fs.stat(filePath);
        
        if (stats.mtime < cutoffDate) {
          await fs.unlink(filePath);
          deletedCount++;
        }
      }
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
    
    return deletedCount;
  }
}

// Export singleton instance
export const multimediaHandler = new MultimediaHandler();


