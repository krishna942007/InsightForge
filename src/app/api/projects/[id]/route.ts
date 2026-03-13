import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/mongoose";
import Project from "@/lib/models/Project";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { action, payload } = body;

    const { id } = await params;
    await dbConnect();
    const project = await Project.findOne({ _id: id, userId: (session.user as any).id });

    if (!project) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    if (action === "ADD_FILE") {
        project.files.push({
            filename: payload.filename,
            url: payload.url || "#",
            status: "indexed"
        });
        project.events.push({
            title: `Uploaded: ${payload.filename}`,
            date: new Date().toISOString(),
            type: "upload"
        });
    } else if (action === "ADD_INSIGHT") {
        project.events.push({
            title: payload.title,
            date: new Date().toISOString(),
            type: "insight"
        });
        project.stats.insights += 1;
    } else if (action === "UPDATE_STATS") {
        project.stats = { ...project.stats, ...payload };
    }

    await project.save();
    return NextResponse.json(project);
    
  } catch (error) {
    console.error("PUT /api/projects error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    try {
      const session = await getServerSession(authOptions);
      if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
  
      const { id } = await params;
      await dbConnect();
      const project = await Project.findOne({ _id: id, userId: (session.user as any).id });
  
      if (!project) {
          return NextResponse.json({ error: "Project not found" }, { status: 404 });
      }
  
      return NextResponse.json(project);
      
    } catch (error) {
      console.error("GET /api/projects error:", error);
      return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
  }
