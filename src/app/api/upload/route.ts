import { NextRequest, NextResponse } from 'next/server';
import { validateK6Script, ValidationError } from '@/utils/errorHandler';

// File size limit (1MB)
const MAX_FILE_SIZE = 1024 * 1024;

// Allowed file extensions
const ALLOWED_EXTENSIONS = ['.js', '.ts'];

// Security: Dangerous patterns to reject
const DANGEROUS_PATTERNS = [
  /require\s*\(\s*['"]fs['"]/,
  /require\s*\(\s*['"]child_process['"]/,
  /require\s*\(\s*['"]os['"]/,
  /process\s*\./,
  /global\s*\./,
  /eval\s*\(/,
  /Function\s*\(/,
];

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

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit` },
        { status: 413 }
      );
    }

    // Validate file extension
    const hasValidExtension = ALLOWED_EXTENSIONS.some(ext => 
      file.name.toLowerCase().endsWith(ext)
    );
    
    if (!hasValidExtension) {
      return NextResponse.json(
        { error: `Only ${ALLOWED_EXTENSIONS.join(', ')} files are allowed` },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const content = buffer.toString('utf-8');

    // Security checks
    for (const pattern of DANGEROUS_PATTERNS) {
      if (pattern.test(content)) {
        return NextResponse.json(
          { error: 'File contains potentially dangerous code patterns' },
          { status: 400 }
        );
      }
    }

    // Validate K6 script structure
    try {
      validateK6Script(content);
    } catch (validationError) {
      if (validationError instanceof ValidationError) {
        return NextResponse.json(
          { error: `Invalid K6 script: ${validationError.message}` },
          { status: 400 }
        );
      }
      throw validationError;
    }

    console.log(`Successfully uploaded file: ${file.name} (${file.size} bytes)`);
    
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