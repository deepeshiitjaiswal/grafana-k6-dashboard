import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { K6Test } from '@/types';
import { validateRequired, validateK6Script, ValidationError } from '@/utils/errorHandler';

// Global storage for tests (In production, use a proper database)
declare global {
  var testsStore: K6Test[];
}

if (!global.testsStore) {
  global.testsStore = [];
}

export async function GET() {
  try {
    // Sort tests by creation date (newest first)
    const sortedTests = global.testsStore.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return NextResponse.json(sortedTests);
  } catch (error) {
    console.error('Error fetching tests:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tests' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, script } = body;

    // Enhanced validation
    try {
      validateRequired(name, 'name');
      validateRequired(script, 'script');
      validateK6Script(script);
    } catch (validationError) {
      if (validationError instanceof ValidationError) {
        return NextResponse.json(
          { error: validationError.message },
          { status: 400 }
        );
      }
      throw validationError;
    }

    // Check for duplicate names
    const existingTest = global.testsStore.find(test => 
      test.name.toLowerCase() === name.toLowerCase()
    );
    
    if (existingTest) {
      return NextResponse.json(
        { error: 'A test with this name already exists' },
        { status: 409 }
      );
    }

    const newTest: K6Test = {
      id: uuidv4(),
      name: name.trim(),
      description: description?.trim() || '',
      script: script.trim(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    global.testsStore.push(newTest);

    console.log(`Created new test: ${newTest.name} (${newTest.id})`);
    return NextResponse.json(newTest, { status: 201 });
  } catch (error) {
    console.error('Error creating test:', error);
    return NextResponse.json(
      { error: 'Failed to create test' },
      { status: 500 }
    );
  }
}