import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getServerSession } from "@/lib/auth";
import { addCategory, deleteCategory, listCategories } from "@/lib/db";

function revalidateCategoryViews() {
  revalidateTag("categories");
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/collections/all");
}

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const categories = await listCategories();
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { name?: string };
    const name = body.name?.trim();
    if (!name) {
      return NextResponse.json(
        { error: "Category name is required." },
        { status: 400 }
      );
    }

    const added = await addCategory(name);
    revalidateCategoryViews();
    const categories = await listCategories();
    return NextResponse.json({ category: added, categories }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to add category." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const name = searchParams.get("name");
  if (!name) {
    return NextResponse.json(
      { error: "Category name is required." },
      { status: 400 }
    );
  }

  const deleted = await deleteCategory(name);
  if (!deleted) {
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }

  revalidateCategoryViews();
  const categories = await listCategories();
  return NextResponse.json({ deleted: true, categories });
}
