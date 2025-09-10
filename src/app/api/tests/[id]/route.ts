import { NextRequest, NextResponse } from 'next/server';
import { K6Test } from '@/types';

// This would come from your database in production
declare global {
  var testsStore: K6Test[];
}

if (!global.testsStore) {
  global.testsStore = [];
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const test = global.testsStore.find(t => t.id === params.id);
  
  if (!test) {
    return NextResponse.json(
      { error: 'Test not found' },
      { status: 404 }
    );
  }

  return NextResponse.json(test);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { name, description, script } = body;

    const testIndex = global.testsStore.findIndex(t => t.id === params.id);
    
    if (testIndex === -1) {
      return NextResponse.json(
        { error: 'Test not found' },
        { status: 404 }
      );
    }

    global.testsStore[testIndex] = {
      ...global.testsStore[testIndex],
      name: name || global.testsStore[testIndex].name,
      description,
      script: script || global.testsStore[testIndex].script,
      updatedAt: new Date(),
    };

    return NextResponse.json(global.testsStore[testIndex]);
  } catch (error) {
    console.error('Error updating test:', error);
    return NextResponse.json(
      { error: 'Failed to update test' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const testIndex = global.testsStore.findIndex(t => t.id === params.id);
  
  if (testIndex === -1) {
    return NextResponse.json(
      { error: 'Test not found' },
      { status: 404 }
    );
  }

  global.testsStore.splice(testIndex, 1);
  
  return NextResponse.json({ success: true });
}