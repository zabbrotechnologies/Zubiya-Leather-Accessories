import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "@/lib/auth";
import { deleteProduct, listProducts, upsertProduct } from "@/lib/db";
import { Product } from "@/types/store";

function revalidateStorefront(productId?: string) {
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/collections/all");
  revalidatePath("/collections/wallets");
  revalidatePath("/collections/bags");
  revalidatePath("/collections/belts");
  revalidatePath("/collections/accessories");
  if (productId) {
    revalidatePath(`/products/${productId}`);
  }
}

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const products = await listProducts();
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<Product>;
    if (!body.name || !body.category || !body.price) {
      return NextResponse.json(
        { error: "Name, category, and price are required." },
        { status: 400 }
      );
    }

    const id =
      body.id?.trim() ||
      `zub-${Date.now().toString(36).toLowerCase()}`;

    const sku =
      body.sku?.trim().toUpperCase() ||
      `ZB-${body.category.slice(0, 2).toUpperCase()}-${Date.now().toString().slice(-3)}`;

    const product: Product = {
      id,
      name: body.name.trim(),
      category: body.category.trim().toUpperCase(),
      price: Number(body.price),
      originalPrice: body.originalPrice ? Number(body.originalPrice) : null,
      sku,
      description:
        body.description?.trim() ||
        "Handcrafted full-grain vegetable-tanned leather essential.",
      dimensions: body.dimensions?.trim() || "Standard Atelier Spec",
      material:
        body.material?.trim() || "Full-Grain Vegetable-Tanned Hide",
      badge: body.badge?.trim() || null,
      featured: Boolean(body.featured),
      sizes: Array.isArray(body.sizes) ? body.sizes : [],
      images: Array.isArray(body.images) ? body.images : [],
      swatches:
        Array.isArray(body.swatches) && body.swatches.length > 0
          ? body.swatches
          : [
              {
                name: "Obsidian",
                hex: "#0A0A0A",
                img: `https://placehold.co/600x700/121212/FFFFFF?text=${encodeURIComponent(
                  body.name.trim().toUpperCase()
                )}`,
              },
            ],
    };

    const saved = await upsertProduct(product);
    revalidateStorefront(saved.id);
    return NextResponse.json({ product: saved }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to save product." },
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
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing product id." }, { status: 400 });
  }

  const deleted = await deleteProduct(id);
  if (!deleted) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  revalidateStorefront(id);
  return NextResponse.json({ deleted: true, id });
}
