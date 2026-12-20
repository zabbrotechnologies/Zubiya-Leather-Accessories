import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { uploadProductAsset } from "@/lib/storage";

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Image file is required." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `products/${Date.now()}-${safeName}`;
    const result = await uploadProductAsset(
      key,
      buffer,
      file.type || "image/jpeg"
    );

    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to upload asset." },
      { status: 500 }
    );
  }
}
