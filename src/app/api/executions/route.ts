import { NextRequest, NextResponse } from 'next/server';
import { k6Runner } from '@/lib/k6-runner';

export async function GET() {
  const executions = k6Runner.getAllExecutions();
  return NextResponse.json(executions);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { testId, script, options = {} } = body;

    if (!testId || !script) {
      return NextResponse.json(
        { error: 'testId and script are required' },
        { status: 400 }
      );
    }

    console.log('Starting K6 test execution...', { testId, options });

    // Start execution asynchronously
    k6Runner.executeTest(testId, script, options)
      .then(executionId => {
        console.log('K6 test completed successfully:', executionId);
      })
      .catch(error => {
        console.error('K6 test failed:', error);
      });

    // Return immediately with execution ID
    const executions = k6Runner.getAllExecutions();
    const latestExecution = executions[executions.length - 1];
    
    return NextResponse.json({ 
      executionId: latestExecution?.id,
      message: 'Test execution started'
    }, { status: 202 });
  } catch (error) {
    console.error('Error starting execution:', error);
    return NextResponse.json(
      { error: 'Failed to start execution' },
      { status: 500 }
    );
  }
}