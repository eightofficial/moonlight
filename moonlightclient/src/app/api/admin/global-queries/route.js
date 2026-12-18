import { NextResponse } from "next/server";

import connectDB from "@/db/mongodb/db";
import GlobalQuery from "@/db/mongodb/globalQuery";
import { verifyAdminSession, unauthorizedJson } from "@/lib/adminAuth";

export async function GET() {
  if (!(await verifyAdminSession())) {
    return unauthorizedJson();
  }

  try {
    await connectDB();
    const queries = await GlobalQuery.find({})
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, data: queries });
  } catch (error) {
    console.error("Global queries fetch error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to load queries.",
      },
      { status: 500 },
    );
  }
}
