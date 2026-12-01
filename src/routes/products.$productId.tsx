import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Minus, Plus, RotateCcw, Truck } from "lucide-react";
import { useState } from "react";
import { ProductGrid, Shell, meta } from "@/components/site/Shell";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { cardImage, categoryName, formatPrice, isComingSoon, productSizes, HOODIE_SIZE_DETAILS, sizeLabel } from "@/lib/shop";
import { useProducts } from "@/lib/products-context";
import { listProducts } from "@/lib/products.functions";

export const Route = createFileRoute("/products/$productId")({
  loader: async ({ params }) => {
    const product = (await listProducts()).find((p) => p.id === params.productId);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) =>
    loaderData
      ? meta(`${loaderData.product.name} — SIH WEARS`, `${loaderData.product.name} by SIH WEARS. ${formatPrice(loaderData.product.price)}, cash on delivery and 3-day returns.`)
      : { meta: [{ title: "Product not found — SIH WEARS" }, { name: "robots", content: "noindex" }] },
  notFoundComponent: ProductNotFound,
  component: ProductPage,
});

const catPath = { hoodies: "/hoodies", shirts: "/shirts", pants: "/pants", caps: "/caps" } as const;

function ProductNotFound() {
  return (
    <Shell>
      <div className="page-shell py-24 text-center">
        <h1 className="text-3xl font-semibold uppercase">Product not found</h1>
        <Button asChild className="mt-6"><Link to="/shop">Back to Shop</Link></Button>
      </div>
    </Shell>
  );
}

function ProductPage() {
  const { product } = Route.useLoaderData();
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const sizes = productSizes(product);
  const [selectedSize, setSelectedSize] = useState<string>(sizes[1] || sizes[0] || "M");
  const all = useProducts();
  const related = all.filter((p) => p.id !== product.id && p.category === product.category).concat(all.filter((p) => p.category !== product.category)).slice(0, 4);

  const handleAddToCart = () => {
    add(product.id, qty, sizes.length > 0 ? selectedSize : undefined);
  };

  return (
    <Shell>
      <div className="page-shell pt-6 text-[0.65rem] uppercase tracking-[0.12em] text-muted-foreground">
        <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / <Link to={catPath[product.category]}>{categoryName(product.category)}</Link>
      </div>
      <section className="page-shell grid gap-8 py-8 md:grid-cols-2 lg:gap-16 lg:py-12">
        <div className="overflow-hidden rounded-sm bg-soft">
          <img src={cardImage(product.image)} alt={product.name} className="aspect-[4/5] w-full object-cover" />
        </div>
        <div className="md:py-6">
          {product.tag && <span className="bg-primary px-2.5 py-1 text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-primary-foreground">{product.tag}</span>}
          <p className="eyebrow mt-5">{categoryName(product.category)}</p>
          <h1 className="mt-2 text-3xl font-semibold uppercase leading-tight sm:text-4xl">{product.name}</h1>
          <p className="mt-4 text-xl font-medium">{isComingSoon(product)?"Coming soon — Drop 02":formatPrice(product.price)}</p>

          {sizes.length > 0 && (
            <div className="mt-6 border-t border-border pt-6">
              <div className="flex items-center justify-between">
                <label className="eyebrow text-foreground">Select Size</label>
                <span className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  {sizeLabel(selectedSize)}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2 sm:max-w-md">
                {HOODIE_SIZE_DETAILS.map(({ key, label, short }) => {
                  const active = selectedSize === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedSize(key)}
                      className={`flex flex-col items-center justify-center border py-2.5 px-2 transition-all ${
                        active
                          ? "border-foreground bg-foreground text-background shadow-sm"
                          : "border-foreground/30 bg-background text-foreground hover:border-foreground"
                      }`}
                      aria-pressed={active}
                    >
                      <span className="text-sm font-black uppercase tracking-wider">{short}</span>
                      <span className={`text-[0.62rem] font-medium tracking-tight ${active ? "text-background/80" : "text-muted-foreground"}`}>
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <div className="flex h-12 items-center justify-between border sm:w-36">
              <Button variant="ghost" size="icon" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity"><Minus size={14} /></Button>
              <span className="text-sm">{qty}</span>
              <Button variant="ghost" size="icon" onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity"><Plus size={14} /></Button>
            </div>
            <Button size="lg" className="h-12 flex-1" disabled={isComingSoon(product)} onClick={handleAddToCart}>{isComingSoon(product) ? "Coming Soon" : "Add to Cart"}</Button>
          </div>
          <ul className="mt-8 space-y-3 border-t pt-6 text-sm text-muted-foreground">
            <li className="flex items-center gap-3"><Truck size={18} strokeWidth={1.4} /> Cash on Delivery or NayaPay</li>
            <li className="flex items-center gap-3"><RotateCcw size={18} strokeWidth={1.4} /> 3-day return policy on unworn items</li>
          </ul>
        </div>
      </section>
      <section className="page-shell section-space border-t">
        <h2 className="mb-8 text-2xl font-semibold uppercase">You may also like</h2>
        <ProductGrid products={related} />
      </section>
    </Shell>
  );
}
