import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { IssueStatus, PriorityLevel } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    const where: any = {};
    
    if (status && status !== 'all') {
      where.status = status as IssueStatus;
    }
    
    if (priority && priority !== 'all') {
      where.priority = priority as PriorityLevel;
    }
    
    if (category && category !== 'all') {
      where.categoryId = category;
    }
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } }
      ];
    }

    const issues = await db.civicIssue.findMany({
      where,
      include: {
        category: true,
        reporter: {
          select: {
            id: true,
            name: true,
            isAnonymous: true
          }
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                name: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(issues);
  } catch (error) {
    console.error('Error fetching issues:', error);
    return NextResponse.json(
      { error: 'Failed to fetch issues' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      description,
      categoryId,
      imageUrl,
      latitude,
      longitude,
      address,
      reporterId,
      isAnonymous,
      voiceNoteUrl,
      transcribedText,
      language
    } = body;

    // Validate required fields
    if (!title || !categoryId || !latitude || !longitude) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get category to determine default priority
    const category = await db.issueCategory.findUnique({
      where: { id: categoryId }
    });

    if (!category) {
      return NextResponse.json(
        { error: 'Invalid category' },
        { status: 400 }
      );
    }

    // Create the issue
    const issue = await db.civicIssue.create({
      data: {
        title,
        description,
        categoryId,
        imageUrl,
        latitude,
        longitude,
        address,
        reporterId,
        priority: category.priority,
        status: IssueStatus.PENDING,
        voiceNoteUrl,
        transcribedText,
        language: language || 'en'
      },
      include: {
        category: true,
        reporter: {
          select: {
            id: true,
            name: true,
            isAnonymous: true
          }
        }
      }
    });

    // TODO: Implement AI processing for severity calculation and deduplication
    // This would involve:
    // 1. Image verification using AI
    // 2. NLP analysis of description
    // 3. Geospatial deduplication check
    // 4. Severity score calculation

    return NextResponse.json(issue, { status: 201 });
  } catch (error) {
    console.error('Error creating issue:', error);
    return NextResponse.json(
      { error: 'Failed to create issue' },
      { status: 500 }
    );
  }
}