import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      );
    }

    // Validate file type
    if (!file.name.endsWith('.js') && !file.name.endsWith('.ts')) {
      return NextResponse.json(
        { error: 'Only JavaScript and TypeScript files are allowed' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const content = buffer.toString('utf-8');

    // Basic validation for K6 script
    if (!content.includes('import') && !content.includes('export')) {
      return NextResponse.json(
        { error: 'File does not appear to be a valid K6 script' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      filename: file.name,
      content: content,
      size: file.size,
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}