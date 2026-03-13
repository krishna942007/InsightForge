import { NextResponse } from "next/server";

export async function POST(req: Request) {
  // Stub for a GraphQL endpoint.
  // In a real app, you would mount Apollo Server or envelop/yoga here.
  const body = await req.json();
  const query = body.query;

  return NextResponse.json({
    data: {
      message: "GraphQL Gateway is active.",
      receivedQuery: query,
      mockData: {
        projects: [
            { id: "1", name: "Quantum Tunneling Models" },
            { id: "2", name: "CRISPR Toxicity Study" }
        ]
      }
    }
  });
}

export async function GET() {
    return NextResponse.json({ status: "GraphQL IDE would be served here in development mode." });
}
