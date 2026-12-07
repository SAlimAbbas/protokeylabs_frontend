import React, { useEffect, useState } from "react";
import { CheckoutLayout } from "@/Layouts/CheckoutLayout";
import { Badge } from "@/components/Badge";
import { Skeleton } from "@/components/ui/skeleton";
import { storefrontApi } from "@/services/api";
import { Order } from "@/types";
import { FALLBACK_IMAGE } from "@/lib/images";
import {
  formatConvertedAmount,
  formatFxRate,
  formatUsd,
  formatUsdNumber,
} from "@/lib/money";

export const GuestOrder: React.FC = () => {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const segments = window.location.pathname.split("/orders/guest/")[1];
    const orderNumber = segments
      ? decodeURIComponent(segments.split("/")[0])
      : "";
    const search = window.location.search;

    if (!orderNumber || !search) {
      setLoading(false);
      setErrorMsg("This guest order link is missing verification parameters.");
      return;
    }

    storefrontApi
      .getGuestOrder(orderNumber, search)
      .then((res) => {
        if (res.success && res.order) {
          setOrder(res.order);
        } else {
          setErrorMsg("Order not found.");
        }
      })
      .catch((err) => {
        setErrorMsg(
          err?.response?.status === 403
            ? "This signed order link has expired or is invalid."
            : err?.response?.data?.message || "Unable to load order details.",
        );
      })
      .finally(() => setLoading(false));
  }, []);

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

  return (
    <CheckoutLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <a
          href="/shop"
          className="inline-block text-sm text-[#A09FA8] hover:text-[#E8A03A]"
        >
          Back to shop
        </a>

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-28 w-full rounded-[10px]" />
            <Skeleton className="h-56 w-full rounded-[10px]" />
          </div>
        ) : !order ? (
          <div className="bg-[#121212] border border-[#E5605A] rounded-[10px] p-10 text-center space-y-4">
            <p className="text-base text-[#E5605A]">
              {errorMsg || "Order not found."}
            </p>
            <a
              href="/login"
              className="inline-block text-sm font-mono text-[#E8A03A] underline"
            >
              Sign in to view account orders
            </a>
          </div>
        ) : (
          <>
            <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="font-mono text-2xl sm:text-3xl font-bold text-[#E8A03A]">
                    {order.order_number}
                  </h1>
                  <Badge variant="status" status={order.status} />
                </div>
                <p className="text-sm text-[#A09FA8]">
                  Placed {formatStepDate(order.created_at) || order.created_at}{" "}
                  - {order.payment_method.toUpperCase()} ({order.payment_status}
                  )
                </p>
              </div>
            </div>

            {(() => {
              const historyDate = (status: string) => {
                const match = order.status_histories?.find(
                  (h) => h.to_status === status,
                );
                return formatStepDate(match?.created_at);
              };
              const placedDate =
                formatStepDate(order.created_at) ||
                historyDate("pending") ||
                "-";
              const confirmedDate =
                formatStepDate(order.confirmed_at) || historyDate("confirmed");
              const shippedDate =
                formatStepDate(order.shipped_at) || historyDate("shipped");
              const deliveredDate =
                formatStepDate(order.delivered_at) || historyDate("delivered");
              const cancelledDate =
                formatStepDate(order.cancelled_at) || historyDate("cancelled");

              const isConfirmedDone =
                ["confirmed", "processing", "shipped", "delivered"].includes(
                  order.status,
                ) || Boolean(confirmedDate);
              const isShippedDone =
                ["shipped", "delivered"].includes(order.status) ||
                Boolean(shippedDate);
              const isDeliveredDone =
                order.status === "delivered" || Boolean(deliveredDate);
              const isCancelled = order.status === "cancelled";

              const steps = isCancelled
                ? [
                    {
                      step: "1",
                      title: "Placed",
                      date: placedDate,
                      done: true,
                    },
                    {
                      step: "2",
                      title: "Cancelled",
                      date: cancelledDate || "Cancelled",
                      done: true,
                    },
                  ]
                : [
                    {
                      step: "1",
                      title: "Placed",
                      date: placedDate,
                      done: true,
                    },
                    {
                      step: "2",
                      title: "Confirmed",
                      date:
                        confirmedDate ||
                        (isConfirmedDone ? placedDate : "Pending"),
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
                <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-4">
                  <h3 className="text-base font-semibold text-[#F4F2EE]">
                    Order progress
                  </h3>
                  <div
                    className={`grid grid-cols-1 ${steps.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-4"} gap-4`}
                  >
                    {steps.map((t) => (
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

                  {order.tracking_number && (
                    <div className="mt-4 p-4 rounded-[6px] bg-[#181818] border border-[#262626] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span className="text-sm font-medium text-[#F4F2EE] block">
                          {order.shipping_carrier || "Carrier"}
                        </span>
                        <span className="font-mono text-xs text-[#A09FA8]">
                          Tracking: {order.tracking_number}
                        </span>
                      </div>
                      {order.tracking_url && (
                        <a
                          href={order.tracking_url}
                          target="_blank"
                          rel="noopener"
                          className="px-4 py-2 bg-[#E8A03A] text-[#0A0A0A] text-sm font-semibold rounded-[6px]"
                        >
                          Track shipment
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-4">
                <h3 className="text-base font-semibold text-[#F4F2EE]">
                  Items
                </h3>
                <div className="space-y-3">
                  {order.items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-[6px] bg-[#181818] border border-[#262626]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-16 bg-[#121212] rounded-[6px] overflow-hidden shrink-0 border border-[#262626] flex items-center justify-center">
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
                        {formatUsd(item.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#262626] pt-4 space-y-2 text-sm text-[#A09FA8]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-mono text-[#F4F2EE]">
                      {formatUsd(order.subtotal)}
                    </span>
                  </div>
                  {Number(order.discount_amount) > 0 && (
                    <div className="flex justify-between text-[#4CAF7D]">
                      <span>Discount</span>
                      <span className="font-mono">
                        -{formatUsd(order.discount_amount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="font-mono text-[#F4F2EE]">
                      {Number(order.shipping_charge) === 0
                        ? "Free"
                        : formatUsd(order.shipping_charge)}
                    </span>
                  </div>
                  {order.payment_method === "razorpay" &&
                  order.gateway_currency &&
                  order.gateway_currency !== "USD" &&
                  order.gateway_total != null ? (
                    <>
                      <div className="flex justify-between text-base font-semibold text-[#F4F2EE] pt-3 border-t border-[#262626]">
                        <span>Total Charged ({order.gateway_currency})</span>
                        <span className="font-mono text-xl text-[#E8A03A]">
                          {formatConvertedAmount(
                            order.gateway_total,
                            order.gateway_currency,
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-[#F4F2EE]">
                        <span>
                          Order base total (FX{" "}
                          {formatFxRate(
                            order.gateway_fx_rate ?? order.fx_rate ?? 1,
                          )}
                          )
                        </span>
                        <span className="font-mono">
                          {formatUsdNumber(order.total)} USD
                        </span>
                      </div>
                      {order.display_currency &&
                        order.display_currency !== "USD" &&
                        order.display_currency !== order.gateway_currency &&
                        order.display_total != null && (
                          <div className="flex justify-between text-xs text-[#A09FA8]">
                            <span>
                              Display equivalent ({order.display_currency},
                              saved FX {formatFxRate(order.fx_rate ?? 1)})
                            </span>
                            <span className="font-mono">
                              {formatConvertedAmount(
                                order.display_total,
                                order.display_currency,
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
                          {formatUsd(order.total)}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-[#F4F2EE]">
                        <span>Order total</span>
                        <span className="font-mono">
                          {formatUsdNumber(order.total)} USD
                        </span>
                      </div>
                      {order.payment_method === "cod" ? (
                        <div className="p-2.5 rounded-[6px] bg-[#181818] border border-[#262626] flex flex-wrap justify-between gap-2 text-xs text-[#E8A03A]">
                          <span className="font-semibold">
                            Cash to pay on delivery:
                          </span>
                          <span className="font-mono font-semibold">
                            {order.display_currency &&
                            order.display_currency !== "USD" &&
                            order.display_total != null
                              ? `${formatConvertedAmount(order.display_total, order.display_currency)} (rate ${formatFxRate(order.fx_rate ?? 1)}, fixed at order time)`
                              : `${formatUsdNumber(order.total)} USD`}
                          </span>
                        </div>
                      ) : (
                        order.display_currency &&
                        order.display_currency !== "USD" &&
                        order.display_total != null && (
                          <div className="flex justify-between text-xs text-[#A09FA8]">
                            <span>
                              Local equivalent ({order.display_currency}, saved
                              FX {formatFxRate(order.fx_rate ?? 1)})
                            </span>
                            <span className="font-mono">
                              {formatConvertedAmount(
                                order.display_total,
                                order.display_currency,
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
                    {order.shipping_name}
                  </p>
                  <p>{order.shipping_address_line1}</p>
                  {order.shipping_address_line2 && (
                    <p>{order.shipping_address_line2}</p>
                  )}
                  <p>
                    {order.shipping_city}, {order.shipping_state}{" "}
                    {order.shipping_pincode}
                  </p>
                  <p>{order.shipping_country}</p>
                  <p className="pt-2 text-xs font-mono">
                    {order.shipping_phone}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </CheckoutLayout>
  );
};
