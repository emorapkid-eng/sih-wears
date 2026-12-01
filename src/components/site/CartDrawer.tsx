import { Link } from "@tanstack/react-router";
import { Minus, Plus, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice, HOODIE_SIZE_DETAILS, sizeLabel } from "@/lib/shop";
import { Button } from "@/components/ui/button";

export function CartDrawer() {
  const { open, setOpen, items, subtotal, setQty, setSize, remove } = useCart();

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={() => setOpen(false)}
        className={`absolute inset-0 bg-contrast/70 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l-2 border-foreground bg-background transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="grid h-16 grid-cols-[minmax(0,1fr)_auto] items-center border-b-2 border-foreground px-5">
          <h2 className="text-sm font-extrabold uppercase">Your Cart ({items.length})</h2>
          <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close cart">
            <X size={18} />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-5">
          {items.length === 0 && (
            <div className="py-20 text-center">
              <ShoppingEmpty />
              <p className="mt-4 text-sm text-muted-foreground">Your cart is waiting for something good.</p>
              <Button asChild className="mt-6" onClick={() => setOpen(false)}>
                <Link to="/shop">Shop Collection</Link>
              </Button>
            </div>
          )}

          {items.map(({ product, qty, size, lineKey }) => (
            <div key={lineKey} className="flex gap-4 border-b py-5">
              <img
                src={product.image}
                alt={product.name}
                className="h-24 w-20 shrink-0 border border-foreground object-cover"
              />
              <div className="min-w-0 flex-1">
                <Link
                  to="/products/$productId"
                  params={{ productId: product.id }}
                  onClick={() => setOpen(false)}
                  className="block truncate text-sm font-bold uppercase"
                >
                  {product.name}
                </Link>
                <p className="mt-1 text-base font-extrabold">{formatPrice(product.price)}</p>

                {product.category === "hoodies" && (
                  <div className="mt-2.5">
                    <p className="text-[0.62rem] font-bold uppercase tracking-wider text-muted-foreground">
                      Size: <span className="text-foreground">{sizeLabel(size || "M")}</span>
                    </p>
                    <div className="mt-1 flex items-center gap-1">
                      {HOODIE_SIZE_DETAILS.map(({ key, short }) => {
                        const active = (size || "M") === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setSize(lineKey, key)}
                            className={`h-6 w-7 border text-[0.65rem] font-black uppercase transition-all ${
                              active
                                ? "border-foreground bg-foreground text-background"
                                : "border-foreground/30 bg-background text-foreground hover:border-foreground"
                            }`}
                          >
                            {short}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex items-center border border-foreground">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setQty(lineKey, qty - 1)}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={13} />
                    </Button>
                    <span className="w-7 text-center text-sm font-bold">{qty}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setQty(lineKey, qty + 1)}
                      aria-label="Increase quantity"
                    >
                      <Plus size={13} />
                    </Button>
                  </div>
                  <button
                    onClick={() => remove(lineKey)}
                    className="border-b border-foreground text-[0.62rem] font-bold uppercase text-muted-foreground hover:text-foreground"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t-2 border-foreground bg-background p-5">
          <div className="flex justify-between">
            <span className="text-sm font-bold uppercase text-muted-foreground">Subtotal</span>
            <strong className="text-lg">{formatPrice(subtotal)}</strong>
          </div>
          <Button asChild size="lg" className="mt-5 w-full" onClick={() => setOpen(false)}>
            <Link to="/checkout">Proceed to Checkout</Link>
          </Button>
          <Button asChild variant="outline" className="mt-2 w-full" onClick={() => setOpen(false)}>
            <Link to="/cart">View Cart</Link>
          </Button>
          <p className="mt-3 text-center text-xs text-muted-foreground">3-day return policy</p>
        </div>
      </aside>
    </div>
  );
}

function ShoppingEmpty() {
  return (
    <span className="mx-auto grid h-14 w-14 place-items-center border border-foreground text-foreground">
      <span className="text-xl">+</span>
    </span>
  );
}
