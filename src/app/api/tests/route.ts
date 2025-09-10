import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { K6Test } from '@/types';

// Global storage for tests
declare global {
  var testsStore: K6Test[];
}

if (!global.testsStore) {
  global.testsStore = [];
}

export async function GET() {
  return NextResponse.json(global.testsStore);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, script } = body;

    if (!name || !script) {
      return NextResponse.json(
        { error: 'Name and script are required' },
        { status: 400 }
      );
    }

    const newTest: K6Test = {
      id: uuidv4(),
      name,
      description,
      script,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    global.testsStore.push(newTest);

    return NextResponse.json(newTest, { status: 201 });
  } catch (error) {
    console.error('Error creating test:', error);
    return NextResponse.json(
      { error: 'Failed to create test' },
      { status: 500 }
    );
  }
}