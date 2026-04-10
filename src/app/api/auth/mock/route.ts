import { NextRequest, NextResponse } from "next/server";

const MOCK_USERS = [
  {
    id: "emp-1",
    name: "Arif Hossain",
    email: "employer@test.com",
    role: "employer",
    refId: "16101121",
  },
  {
    id: "cand-1",
    name: "Jhon Smith Doe",
    email: "candidate@test.com",
    role: "candidate",
    refId: "12341341",
  },
];

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { email, password } = body;

  if (!email || !password) {
    return NextResponse.json(
      { success: false, message: "Email and password are required" },
      { status: 400 },
    );
  }

  const user = MOCK_USERS.find(
    (u) => u.email.toLowerCase() === email.toLowerCase(),
  );

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Invalid email or password" },
      { status: 401 },
    );
  }

  return NextResponse.json({
    success: true,
    data: {
      user,
      accessToken: `mock-token-${user.id}-${Date.now()}`,
    },
  });
}
