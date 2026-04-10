import { NextRequest, NextResponse } from "next/server";

// In-memory store for API (supplements Zustand client-side store)
let exams: Record<string, unknown>[] = [];

export async function GET() {
  return NextResponse.json({ success: true, data: exams });
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const exam = {
    id: Math.random().toString(36).substring(2, 11),
    ...body,
    questions: body.questions || [],
    createdAt: new Date().toISOString(),
  };

  exams.push(exam);

  return NextResponse.json({ success: true, data: exam }, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { id, ...updates } = body;

  const index = exams.findIndex((e) => e.id === id);
  if (index === -1) {
    return NextResponse.json(
      { success: false, message: "Exam not found" },
      { status: 404 },
    );
  }

  exams[index] = { ...exams[index], ...updates };

  return NextResponse.json({ success: true, data: exams[index] });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  exams = exams.filter((e) => e.id !== id);

  return NextResponse.json({ success: true });
}
