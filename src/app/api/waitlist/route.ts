import { type NextRequest, NextResponse } from "next/server";
import { joinWaitlist } from "~/lib/waitlist";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await joinWaitlist(body);
    if (!result.ok) {
      return NextResponse.json(
        { success: false, message: result.message },
        { status: result.status },
      );
    }
    return NextResponse.json(
      {
        success: true,
        message:
          "You're on the waitlist. We'll email you when this course opens.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error saving waitlist signup", error);
    return NextResponse.json(
      { success: false, message: "Something went wrong. Try again." },
      { status: 500 },
    );
  }
}
