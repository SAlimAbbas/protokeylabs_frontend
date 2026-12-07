import React, { useState, useEffect } from "react";
import { AccountLayout } from "@/Layouts/AccountLayout";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { Skeleton } from "@/components/ui/skeleton";
import { useUIStore } from "@/stores/ui";
import { API_BASE_URL, customerApi } from "@/services/api";
import { Order, User } from "@/types";
import { FALLBACK_IMAGE } from "@/lib/images";
import {
  formatConvertedAmount,
  formatFxRate,
  formatUsd,
  formatUsdNumber,
} from "@/lib/money";

export interface OrderShowProps {
  order?: Order;
  user?: User | null;
}

export const OrderShow: React.FC<OrderShowProps> = ({
  order: initialOrder,
  user = null,
}) => {
  const safeUser: User = user || { id: 0, name: "Account", email: "" };
  const [orderState, setOrderState] = useState<Order | null>(
    initialOrder || null,
  );
  const [loading, setLoading] = useState<boolean>(!initialOrder);
  const [loadError, setLoadError] = useState<string>("");
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const { addToast } = useUIStore();

  useEffect(() => {
    if (initialOrder) {
      setOrderState(initialOrder);
      setLoading(false);
      return;
    }

    const segments = window.location.pathname.split("/account/orders/")[1];
    const orderNumber = segments
      ? decodeURIComponent(segments.split("/")[0])
      : "";
    if (!orderNumber) {
      setLoading(false);
      setLoadError("Invalid order number.");
      return;
    }

    setLoading(true);
    customerApi
      .getOrder(orderNumber)
      .then((res) => {
        if (res.success && res.order) {
          setOrderState(res.order);
        } else {
          setLoadError("Order not found.");
        }
      })
      .catch((err) => {
        setLoadError(
          err?.response?.data?.message || "Unable to load order details.",
        );
      })
      .finally(() => setLoading(false));
  }, [initialOrder]);

  const handleConfirmCancel = async () => {
    if (!orderState) return;
    setCancelling(true);
    try {
      const res = await customerApi.cancelOrder(
        orderState.order_number,
        "Cancelled by customer.",
      );
      if (res.success) {
        setOrderState((prev) =>
          prev ? { ...prev, status: "cancelled" } : prev,
        );
        setCancelModalOpen(false);
        addToast({
          type: "info",
          title: "Order cancelled",
          message: `Order ${orderState.order_number} has been cancelled.`,
        });
      }
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      addToast({
        type: "error",
        title: "Cancellation failed",
        message: apiMsg || "Could not cancel this order.",
      });
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <AccountLayout user={safeUser} currentTab="orders">
        <div className="space-y-4">
          <Skeleton className="h-28 w-full rounded-[10px]" />
          <Skeleton className="h-48 w-full rounded-[10px]" />
        </div>
      </AccountLayout>
    );
  }

  if (!orderState) {
    return (
      <AccountLayout user={safeUser} currentTab="orders">
        <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-8 text-center space-y-4">
          <p className="text-base text-[#E5605A]">
            {loadError || "Order not found."}
          </p>
          <a
            href="/account/orders"
            className="text-sm font-mono text-[#E8A03A] underline"
          >
            Back to order history
          </a>
        </div>
      </AccountLayout>
    );
  }

  const currentOrder = orderState;
  const isCancellable = ["pending", "confirmed"].includes(currentOrder.status);

  const formatStepDate = (iso?: string | null) => {
    if (!iso) return null;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const historyDate = (status: string) => {
    const match = currentOrder.status_histories?.find(
      (h) => h.to_status === status,
    );
    return formatStepDate(match?.created_at);
  };

  const placedDate =
    formatStepDate(currentOrder.created_at) || historyDate("pending") || "-";
  const confirmedDate =
    formatStepDate(currentOrder.confirmed_at) || historyDate("confirmed");
  const shippedDate =
    formatStepDate(currentOrder.shipped_at) || historyDate("shipped");
  const deliveredDate =
    formatStepDate(currentOrder.delivered_at) || historyDate("delivered");
  const cancelledDate =
    formatStepDate(currentOrder.cancelled_at) || historyDate("cancelled");

  const isConfirmedDone =
    ["confirmed", "processing", "shipped", "delivered"].includes(
      currentOrder.status,
    ) || Boolean(confirmedDate);
  const isShippedDone =
    ["shipped", "delivered"].includes(currentOrder.status) ||
    Boolean(shippedDate);
  const isDeliveredDone =
    currentOrder.status === "delivered" || Boolean(deliveredDate);
  const isCancelled = currentOrder.status === "cancelled";

  const timelineSteps = isCancelled
    ? [
        { step: "1", title: "Placed", date: placedDate, done: true },
        {
          step: "2",
          title: "Cancelled",
          date: cancelledDate || "Cancelled",
          done: true,
        },
      ]
    : [
        { step: "1", title: "Placed", date: placedDate, done: true },
        {
          step: "2",
          title: "Confirmed",
          date: confirmedDate || (isConfirmedDone ? placedDate : "Pending"),
          done: isConfirmedDone,
        },
        {
          step: "3",
          title: "Shipped",
          date: shippedDate || "Pending dispatch",
          done: isShippedDone,
        },
        {
          step: "4",
          title: "Delivered",
          date: deliveredDate || "In transit",
          done: isDeliveredDone,
        },
      ];

  return (
    <AccountLayout user={safeUser} currentTab="orders">
      <div className="space-y-6">
        <a
          href="/account/orders"
          className="inline-block text-sm text-[#A09FA8] hover:text-[#E8A03A]"
        >
          Back to order history
        </a>

        <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="font-mono text-2xl sm:text-3xl font-bold text-[#E8A03A]">
                {currentOrder.order_number}
              </h1>
              <Badge variant="status" status={currentOrder.status} />
            </div>
            <p className="text-sm text-[#A09FA8]">
              {currentOrder.payment_method.toUpperCase()} (
              {currentOrder.payment_status})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`${API_BASE_URL}/account/orders/${currentOrder.order_number}/invoice`}
              target="_blank"
              rel="noopener"
              referrerPolicy="origin"
              className="px-4 py-2 rounded-[6px] bg-[#181818] hover:border-[#E8A03A] text-sm font-medium text-[#F4F2EE] border border-[#262626]"
            >
              Download invoice
            </a>

            {isCancellable && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setCancelModalOpen(true)}
              >
                Cancel order
              </Button>
            )}
          </div>
        </div>

        <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-4">
          <h3 className="text-base font-semibold text-[#F4F2EE]">
            Order progress
          </h3>

          <div
            className={`grid grid-cols-1 ${timelineSteps.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-4"} gap-4`}
          >
            {timelineSteps.map((t) => (
              <div
                key={t.step}
                className={`p-4 rounded-[6px] border ${
                  t.done
                    ? "bg-[#181818] border-[#E8A03A] text-[#F4F2EE]"
                    : "bg-[#0A0A0A] border-[#262626] text-[#A09FA8]"
                }`}
              >
                <div className="text-sm font-semibold">{t.title}</div>
                <span className="text-xs font-mono text-[#A09FA8] block mt-1">
                  {t.date}
                </span>
              </div>
            ))}
          </div>

          {currentOrder.tracking_number && (
            <div className="mt-4 p-4 rounded-[6px] bg-[#181818] border border-[#262626] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-sm font-medium text-[#F4F2EE] block">
                  {currentOrder.shipping_carrier || "Carrier"}
                </span>
                <span className="font-mono text-xs text-[#A09FA8]">
                  Tracking: {currentOrder.tracking_number}
                </span>
              </div>

              <a
                href={currentOrder.tracking_url || "#"}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-[#E8A03A] text-[#0A0A0A] text-sm font-semibold rounded-[6px] hover:bg-[#C4821E]"
              >
                Track shipment
              </a>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-4">
            <h3 className="text-base font-semibold text-[#F4F2EE]">Items</h3>

            <div className="space-y-3">
              {currentOrder.items?.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-[6px] bg-[#181818] border border-[#262626]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-16 bg-[#121212] rounded-[6px] overflow-hidden shrink-0 border border-[#262626]  flex items-center justify-center">
                      <img
                        src={item.product_image || FALLBACK_IMAGE}
                        alt={item.product_name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="text-base font-medium text-[#F4F2EE]">
                        {item.product_name}
                      </h4>
                      <span className="text-sm text-[#A09FA8] font-mono">
                        Qty: {item.qty} x {formatUsd(item.price)}
                      </span>
                    </div>
                  </div>

                  <span className="font-mono text-base font-semibold text-[#E8A03A]">
                    {formatUsd(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#262626] pt-4 space-y-2 text-sm text-[#A09FA8]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono text-[#F4F2EE]">
                  {formatUsd(currentOrder.subtotal)}
                </span>
              </div>
              {currentOrder.discount_amount > 0 && (
                <div className="flex justify-between text-[#4CAF7D]">
                  <span>Discount</span>
                  <span className="font-mono">
                    -{formatUsd(currentOrder.discount_amount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-mono text-[#F4F2EE]">
                  {currentOrder.shipping_charge === 0
                    ? "Free"
                    : formatUsd(currentOrder.shipping_charge)}
                </span>
              </div>
              {currentOrder.payment_method === "razorpay" &&
              currentOrder.gateway_currency &&
              currentOrder.gateway_currency !== "USD" &&
              currentOrder.gateway_total != null ? (
                <>
                  <div className="flex justify-between text-base font-semibold text-[#F4F2EE] pt-3 border-t border-[#262626]">
                    <span>
                      Total Charged ({currentOrder.gateway_currency})
                    </span>
                    <span className="font-mono text-xl text-[#E8A03A]">
                      {formatConvertedAmount(
                        currentOrder.gateway_total,
                        currentOrder.gateway_currency,
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-[#F4F2EE]">
                    <span>
                      Order base total (FX{" "}
                      {formatFxRate(
                        currentOrder.gateway_fx_rate ??
                          currentOrder.fx_rate ??
                          1,
                      )}
                      )
                    </span>
                    <span className="font-mono">
                      {formatUsdNumber(currentOrder.total)} USD
                    </span>
                  </div>
                  {currentOrder.display_currency &&
                    currentOrder.display_currency !== "USD" &&
                    currentOrder.display_currency !==
                      currentOrder.gateway_currency &&
                    currentOrder.display_total != null && (
                      <div className="flex justify-between text-xs text-[#A09FA8]">
                        <span>
                          Display equivalent ({currentOrder.display_currency},
                          saved FX {formatFxRate(currentOrder.fx_rate ?? 1)})
                        </span>
                        <span className="font-mono">
                          {formatConvertedAmount(
                            currentOrder.display_total,
                            currentOrder.display_currency,
                          )}
                        </span>
                      </div>
                    )}
                </>
              ) : (
                <>
                  <div className="flex justify-between text-base font-semibold text-[#F4F2EE] pt-3 border-t border-[#262626]">
                    <span>Total Charged (USD)</span>
                    <span className="font-mono text-xl text-[#E8A03A]">
                      {formatUsd(currentOrder.total)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-[#F4F2EE]">
                    <span>Order total</span>
                    <span className="font-mono">
                      {formatUsdNumber(currentOrder.total)} USD
                    </span>
                  </div>
                  {currentOrder.payment_method === "cod" ? (
                    <div className="p-2.5 rounded-[6px] bg-[#181818] border border-[#262626] flex flex-wrap justify-between gap-2 text-xs text-[#E8A03A]">
                      <span className="font-semibold">
                        Cash to pay on delivery:
                      </span>
                      <span className="font-mono font-semibold">
                        {currentOrder.display_currency &&
                        currentOrder.display_currency !== "USD" &&
                        currentOrder.display_total != null
                          ? `${formatConvertedAmount(
                              currentOrder.display_total,
                              currentOrder.display_currency,
                            )} (rate ${formatFxRate(currentOrder.fx_rate ?? 1)}, fixed at order time)`
                          : `${formatUsdNumber(currentOrder.total)} USD`}
                      </span>
                    </div>
                  ) : (
                    currentOrder.display_currency &&
                    currentOrder.display_currency !== "USD" &&
                    currentOrder.display_total != null && (
                      <div className="flex justify-between text-xs text-[#A09FA8]">
                        <span>
                          Local equivalent ({currentOrder.display_currency},
                          saved FX {formatFxRate(currentOrder.fx_rate ?? 1)})
                        </span>
                        <span className="font-mono">
                          {formatConvertedAmount(
                            currentOrder.display_total,
                            currentOrder.display_currency,
                          )}
                        </span>
                      </div>
                    )
                  )}
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-3">
            <h3 className="text-base font-semibold text-[#F4F2EE]">
              Shipping address
            </h3>
            <div className="space-y-1.5 text-sm text-[#A09FA8]">
              <p className="font-medium text-[#F4F2EE]">
                {currentOrder.shipping_name}
              </p>
              <p>{currentOrder.shipping_address_line1}</p>
              {currentOrder.shipping_address_line2 && (
                <p>{currentOrder.shipping_address_line2}</p>
              )}
              <p>
                {currentOrder.shipping_city}, {currentOrder.shipping_state}{" "}
                {currentOrder.shipping_pincode}
              </p>
              <p>{currentOrder.shipping_country}</p>
              <p className="pt-2 font-mono text-xs">
                {currentOrder.shipping_phone}
              </p>
            </div>
          </div>
        </div>

        <Modal
          isOpen={cancelModalOpen}
          onClose={() => setCancelModalOpen(false)}
          title="Cancel order"
          description="Confirm cancellation for this order. Eligible refunds are processed automatically."
        >
          <div className="flex items-center justify-end gap-3 pt-4">
            <Button variant="ghost" onClick={() => setCancelModalOpen(false)}>
              Keep order
            </Button>
            <Button
              variant="destructive"
              isLoading={cancelling}
              onClick={handleConfirmCancel}
            >
              Cancel order
            </Button>
          </div>
        </Modal>
      </div>
    </AccountLayout>
  );
};
