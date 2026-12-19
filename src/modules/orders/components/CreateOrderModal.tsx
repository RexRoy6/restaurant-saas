"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Coffee,
  LoaderCircle,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";

import { useCategories } from "@/modules/products/hooks/useCategories";
import { useProducts } from "@/modules/products/hooks/useProducts";

import type { Product } from "@/modules/products/types/product";
import type { CreateOrderInput } from "../types/order";

import OrderProductModifiersModal, {
  type ConfiguredOrderItem,
} from "./OrderProductModifiersModal";

type CreateOrderModalProps = {
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onCreate: (
    input: CreateOrderInput,
  ) => Promise<boolean>;
};

type CartItem = ConfiguredOrderItem & {
  cartId: string;
};

function formatCurrency(amountInCents: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(amountInCents / 100);
}

/**
 * Identifica una configuración concreta.
 *
 * Dos productos iguales con diferentes
 * modificadores deben ser renglones distintos.
 */
function createCartId(
  productId: number,
  modifierOptionIds: number[],
) {
  const sortedIds = [...modifierOptionIds].sort(
    (a, b) => a - b,
  );

  return `${productId}:${sortedIds.join(",")}`;
}

export default function CreateOrderModal({
  saving,
  error,
  onClose,
  onCreate,
}: CreateOrderModalProps) {
  const {
    products,
    loading: productsLoading,
    error: productsError,
  } = useProducts();

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useCategories();

  const [
    selectedCategoryId,
    setSelectedCategoryId,
  ] = useState<number | null>(null);

  const [cart, setCart] = useState<CartItem[]>([]);

  const [
    selectedProduct,
    setSelectedProduct,
  ] = useState<Product | null>(null);

  const [formError, setFormError] = useState("");

  // Estado exclusivamente visual para pantallas pequeñas.
  const [showMobileCart, setShowMobileCart] = useState(false);

  const availableProducts = products.filter(
    (product) => product.isAvailable,
  );

  const visibleProducts =
    selectedCategoryId === null
      ? availableProducts
      : availableProducts.filter(
          (product) =>
            product.categoryId === selectedCategoryId,
        );

  const totalQuantity = cart.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const totalInCents = cart.reduce(
    (total, item) =>
      total +
      item.estimatedUnitPriceInCents *
        item.quantity,
    0,
  );

  const loading =
    productsLoading || categoriesLoading;

  const loadError =
    productsError || categoriesError;

  const handleAddConfiguredItem = (
    item: ConfiguredOrderItem,
  ) => {
    const cartId = createCartId(
      item.productId,
      item.modifierOptionIds,
    );

    setCart((current) => {
      const existing = current.find(
        (entry) => entry.cartId === cartId,
      );

      if (existing) {
        return current.map((entry) =>
          entry.cartId === cartId
            ? {
                ...entry,
                quantity:
                  entry.quantity + item.quantity,
              }
            : entry,
        );
      }

      return [
        ...current,
        {
          ...item,
          cartId,
        },
      ];
    });

    setFormError("");
    setSelectedProduct(null);
  };

  const changeCartQuantity = (
    cartId: string,
    delta: number,
  ) => {
    setCart((current) =>
      current
        .map((item) =>
          item.cartId === cartId
            ? {
                ...item,
                quantity: Math.max(
                  0,
                  item.quantity + delta,
                ),
              }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeCartItem = (cartId: string) => {
    setCart((current) =>
      current.filter(
        (item) => item.cartId !== cartId,
      ),
    );
  };

  const handleClose = () => {
    if (saving) return;

    onClose();
  };

  const handleSubmit = async () => {
    setFormError("");

    if (cart.length === 0) {
      setFormError(
        "Agrega al menos un producto a la orden.",
      );
      return;
    }

    const input: CreateOrderInput = {
      items: cart.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        modifierOptionIds:
          item.modifierOptionIds,
      })),
    };

    const success = await onCreate(input);

    if (success) {
      onClose();
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 md:p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-order-title"
          className="flex h-dvh w-full flex-col overflow-hidden bg-pos-background text-pos-foreground md:h-[92dvh] md:max-w-6xl md:rounded-3xl md:shadow-2xl"
        >
          {/* Encabezado */}
          <header className="flex shrink-0 items-center gap-3 border-b border-pos-border bg-pos-surface px-4 py-4 md:px-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pos-selected text-pos-accent">
              <Coffee size={24} aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1">
              <h3 id="create-order-title" className="text-xl font-bold">
                Nueva orden
              </h3>
              <p className="text-sm text-gray-600">
                Agrega y personaliza los productos.
              </p>
            </div>

            <button
              type="button"
              onClick={handleClose}
              disabled={saving}
              aria-label="Cerrar"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200 focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </header>

          <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_360px]">
            {/* Catálogo */}
            <section
              aria-label="Catálogo de productos"
              className={`${showMobileCart ? "hidden" : "flex"} min-h-0 min-w-0 flex-col md:flex`}
            >
              {!loading && !loadError && (
                <div className="shrink-0 border-b border-pos-border bg-pos-background pt-4">
                  {categories.length > 0 && (
                    <nav aria-label="Categorías de productos" className="overflow-x-auto px-4 pb-3 md:px-6">
                      <div className="flex w-max items-center gap-2">
                        <button
                          type="button"
                          aria-pressed={selectedCategoryId === null}
                          onClick={() => setSelectedCategoryId(null)}
                          className={`min-h-11 shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-pos-active-border ${selectedCategoryId === null ? "border-pos-active-border bg-pos-primary text-pos-primary-foreground" : "border-pos-border bg-pos-surface text-pos-accent hover:border-pos-primary"}`}
                        >
                          Todos
                        </button>

                        {categories.map((category) => (
                          <button
                            key={category.id}
                            type="button"
                            aria-pressed={selectedCategoryId === category.id}
                            onClick={() => setSelectedCategoryId(category.id)}
                            className={`min-h-11 shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-pos-active-border ${selectedCategoryId === category.id ? "border-pos-active-border bg-pos-primary text-pos-primary-foreground" : "border-pos-border bg-pos-surface text-pos-accent hover:border-pos-primary"}`}
                          >
                            {category.name}
                          </button>
                        ))}
                      </div>
                    </nav>
                  )}

                  <div className="flex items-center justify-between gap-3 px-4 pb-3 md:px-6">
                    <h4 className="text-lg font-bold">
                      {selectedCategoryId === null
                        ? "Menú"
                        : categories.find((category) => category.id === selectedCategoryId)?.name ?? "Menú"}
                    </h4>
                    <span className="shrink-0 text-xs font-medium text-gray-600">
                      {visibleProducts.length} {visibleProducts.length === 1 ? "disponible" : "disponibles"}
                    </span>
                  </div>
                </div>
              )}

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 md:p-6">
                {loading ? (
                  <div role="status" className="flex flex-col items-center gap-3 py-12 text-sm text-gray-600">
                    <LoaderCircle size={28} className="animate-spin text-pos-accent" />
                    Cargando productos...
                  </div>
                ) : loadError ? (
                  <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {loadError}
                  </div>
                ) : availableProducts.length === 0 ? (
                  <div className="flex flex-col items-center gap-3 rounded-2xl border border-pos-border bg-pos-surface p-8 text-center">
                    <ShoppingCart size={28} className="text-pos-accent" aria-hidden="true" />
                    <p className="font-medium">No hay productos disponibles</p>
                  </div>
                ) : visibleProducts.length === 0 ? (
                  <div className="rounded-2xl border border-pos-border bg-pos-surface p-8 text-center text-sm text-gray-600">
                    No hay productos en esta categoría.
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                    {visibleProducts.map((product) => {
                      const category = categories.find(
                        (item) => item.id === product.categoryId,
                      );

                      return (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          disabled={saving}
                          aria-label={`Agregar ${product.name}, ${formatCurrency(product.priceInCents)}`}
                          className="flex min-h-[96px] min-w-0 items-center gap-3 rounded-2xl border border-pos-border bg-pos-surface p-3 text-left transition-colors hover:border-pos-primary hover:bg-pos-surface-muted focus-visible:ring-2 focus-visible:ring-pos-active-border active:border-pos-active-border active:bg-pos-selected disabled:opacity-50"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="break-words text-base font-semibold leading-snug">
                              {product.name}
                            </p>
                            <p className="mt-1 break-words text-xs text-gray-600">
                              {category?.name ?? "Categoría"}
                            </p>
                            <p className="mt-1 text-base font-bold tabular-nums text-pos-accent">
                              {formatCurrency(product.priceInCents)}
                            </p>
                          </div>

                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pos-primary text-pos-primary-foreground" aria-hidden="true">
                            <Plus size={22} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Barra del pedido: únicamente en móviles */}
              <footer className="shrink-0 border-t border-pos-border bg-pos-surface px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden">
                <button
                  type="button"
                  onClick={() => setShowMobileCart(true)}
                  className="flex min-h-[60px] w-full items-center gap-3 rounded-xl bg-pos-primary px-4 py-3 text-left text-pos-primary-foreground transition-colors hover:bg-pos-primary-hover focus-visible:ring-2 focus-visible:ring-pos-active-border focus-visible:ring-offset-2"
                >
                  <ShoppingCart size={23} className="shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">Ver pedido</span>
                    <span className="block text-xs text-pos-primary-foreground">
                      {totalQuantity} {totalQuantity === 1 ? "producto" : "productos"}
                    </span>
                  </span>
                  <span className="shrink-0 text-lg font-bold tabular-nums">
                    {formatCurrency(totalInCents)}
                  </span>
                  <ChevronRight size={18} className="shrink-0" aria-hidden="true" />
                </button>
              </footer>
            </section>

            {/* Carrito: pantalla en móvil, panel lateral en escritorio */}
            <section
              aria-label="Pedido actual"
              className={`${showMobileCart ? "flex" : "hidden"} min-h-0 min-w-0 flex-col bg-pos-surface-muted md:flex md:border-l md:border-pos-border`}
            >
              <header className="flex shrink-0 items-center gap-3 border-b border-pos-border bg-pos-surface px-4 py-4 md:px-5">
                <button
                  type="button"
                  onClick={() => setShowMobileCart(false)}
                  disabled={saving}
                  aria-label="Volver al menú"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pos-selected text-pos-accent focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:opacity-50 md:hidden"
                >
                  <ArrowLeft size={20} />
                </button>

                <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pos-selected text-pos-accent md:flex">
                  <ShoppingCart size={20} aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="text-lg font-bold">Pedido actual</h4>
                  <p className="text-sm text-gray-600">
                    {totalQuantity} {totalQuantity === 1 ? "producto" : "productos"}
                  </p>
                </div>
              </header>

              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
                {cart.length === 0 ? (
                  <div className="flex flex-col items-center gap-3 py-10 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-pos-selected text-pos-accent">
                      <ShoppingCart size={30} aria-hidden="true" />
                    </div>
                    <p className="font-semibold">Tu pedido está vacío</p>
                    <p className="max-w-xs text-sm text-gray-600">
                      Selecciona productos del menú para comenzar.
                    </p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <article key={item.cartId} className="rounded-2xl border border-pos-border bg-pos-surface p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="break-words text-base font-bold leading-snug">
                            {item.productName}
                          </p>

                          {item.modifierSummary.length > 0 && (
                            <ul className="mt-2 space-y-1">
                              {item.modifierSummary.map((summary, index) => (
                                <li key={`${summary}-${index}`} className="flex items-start gap-2 text-xs text-gray-600">
                                  <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-pos-primary" />
                                  <span className="min-w-0 break-words">{summary}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => removeCartItem(item.cartId)}
                          disabled={saving}
                          aria-label={`Eliminar ${item.productName}`}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-gray-500 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:opacity-50"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">
                        <div className="flex items-center gap-2 rounded-xl bg-pos-background p-1">
                          <button
                            type="button"
                            onClick={() => changeCartQuantity(item.cartId, -1)}
                            disabled={saving}
                            aria-label={`Disminuir cantidad de ${item.productName}`}
                            className="flex h-11 w-11 items-center justify-center rounded-lg border border-gray-200 bg-pos-surface text-pos-accent focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:opacity-50"
                          >
                            <Minus size={18} />
                          </button>

                          <span className="min-w-6 text-center font-bold tabular-nums">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() => changeCartQuantity(item.cartId, 1)}
                            disabled={saving}
                            aria-label={`Aumentar cantidad de ${item.productName}`}
                            className="flex h-11 w-11 items-center justify-center rounded-lg bg-pos-primary text-pos-primary-foreground focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:opacity-50"
                          >
                            <Plus size={18} />
                          </button>
                        </div>

                        <p className="text-base font-bold tabular-nums text-pos-accent">
                          {formatCurrency(item.estimatedUnitPriceInCents * item.quantity)}
                        </p>
                      </div>
                    </article>
                  ))
                )}

                <button
                  type="button"
                  onClick={() => setShowMobileCart(false)}
                  disabled={saving}
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-pos-primary bg-pos-surface px-4 py-3 text-sm font-semibold text-pos-accent focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:opacity-50 md:hidden"
                >
                  <Plus size={18} aria-hidden="true" />
                  Agregar más productos
                </button>
              </div>

              <footer className="shrink-0 space-y-3 border-t border-pos-border bg-pos-surface px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-5">
                {formError && (
                  <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{formError}</p>
                )}

                {!formError && error && (
                  <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm text-gray-600">Total estimado</span>
                  <span aria-live="polite" className="text-2xl font-bold tabular-nums text-pos-accent">
                    {formatCurrency(totalInCents)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => void handleSubmit()}
                  disabled={saving || loading || cart.length === 0}
                  className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-pos-primary px-4 py-3 font-semibold text-pos-primary-foreground transition-colors hover:bg-pos-primary-hover focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-600"
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
                      Creando orden...
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={20} aria-hidden="true" />
                      Crear orden
                    </>
                  )}
                </button>
              </footer>
            </section>
          </div>
        </div>
      </div>

      {selectedProduct && (
        <OrderProductModifiersModal
          key={selectedProduct.id}
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAdd={handleAddConfiguredItem}
        />
      )}
    </>
  );
}