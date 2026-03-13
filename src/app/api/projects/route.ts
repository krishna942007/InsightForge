import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/mongoose";
import Project from "@/lib/models/Project";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    
    // Fetch projects for the logged-in user
    const projects = await Project.find({ userId: (session.user as any).id }).sort({ updatedAt: -1 });
    
    return NextResponse.json(projects);
  } catch (error) {
    console.error("GET /api/projects error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title, description } = body;

    if (!title) {
        return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    await dbConnect();
    
    const newProject = await Project.create({
      userId: (session.user as any).id,
      title,
      description: description || "New research workspace",
      files: [],
      events: [{ title: "Project Initialized", date: new Date().toISOString(), type: "alert" }],
      stats: { hypotheses: 0, insights: 0, nodes: 0 },
      experiments: [],
      workflow: {
        tasks: {},
        columns: {
          "col-1": { id: "col-1", title: "Idea", taskIds: [] },
          "col-2": { id: "col-2", title: "Research", taskIds: [] },
          "col-3": { id: "col-3", title: "Analysis", taskIds: [] }
        },
        columnOrder: ["col-1", "col-2", "col-3"]
      }
    });
    
    return NextResponse.json(newProject, { status: 201 });
  } catch (error) {
    console.error("POST /api/projects error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
