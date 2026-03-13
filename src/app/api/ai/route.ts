import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    // In a real hackathon, this is where you'd connect to OpenAI SDK:
    // const response = await openai.chat.completions.create({...});
    // return new StreamingTextResponse(response.toReadableStream());

    // Mock streamed response for demonstration
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const text = "This is a simulated AI response from the InsightForge backend API. Integrating the real OpenAI SDK takes just a few lines here.";
        const chunks = text.split(" ");
        
        for (const chunk of chunks) {
          controller.enqueue(encoder.encode(chunk + " "));
          await new Promise(r => setTimeout(r, 50)); // Artificial delay
        }
        controller.close();
      },
    });

    return new Response(stream, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
    
  } catch (error) {
    return NextResponse.json({ error: 'Failed to process AI request' }, { status: 500 });
  }
}
