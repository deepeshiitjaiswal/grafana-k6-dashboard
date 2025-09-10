import { NextRequest, NextResponse } from 'next/server';
import { k6Runner } from '@/lib/k6-runner';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const execution = k6Runner.getExecution(params.id);
  
  if (!execution) {
    return NextResponse.json(
      { error: 'Execution not found' },
      { status: 404 }
    );
  }

  return NextResponse.json(execution);
}