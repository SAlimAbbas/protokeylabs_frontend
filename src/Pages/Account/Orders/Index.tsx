import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AccountLayout } from "@/Layouts/AccountLayout";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Skeleton } from "@/components/ui/skeleton";
import { Order, User } from "@/types";
import { customerApi } from "@/services/api";
import { FALLBACK_IMAGE } from "@/lib/images";
import { formatConvertedAmount, formatUsd } from "@/lib/money";

export interface OrdersIndexProps {
  orders?: Order[];
  user?: User | null;
}

export const OrdersIndex: React.FC<OrdersIndexProps> = ({
  orders: initialOrders = [],
  user = null,
}) => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<string>("all");
  const [ordersList, setOrdersList] = useState<Order[]>(initialOrders);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    customerApi
      .getOrders()
      .then((res) => {
        if (res.orders) {
          setOrdersList(res.orders.data || res.orders || []);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const safeUser: User = user || { id: 0, name: "Account", email: "" };

  const filteredOrders =
    filter === "all"
      ? ordersList
      : ordersList.filter(
          (o) => o.status?.toLowerCase() === filter.toLowerCase(),
        );

  return (
    <AccountLayout user={safeUser} currentTab="orders">
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase tracking-wide">
            Order history ({ordersList.length})
          </h1>
          <p className="text-base text-[#A09FA8]">
            Track shipment updates and inspect completed orders.
          </p>
        </div>

        <div className="flex items-center gap-2 border-b border-[#262626] pb-3 overflow-x-auto">
          {[
            { id: "all", label: "All" },
            { id: "pending", label: "Pending" },
            { id: "processing", label: "Processing" },
            { id: "shipped", label: "Shipped" },
            { id: "delivered", label: "Delivered" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-[6px] text-sm font-medium border cursor-pointer ${
                filter === tab.id
                  ? "bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A] font-semibold"
                  : "bg-[#121212] border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-28 w-full rounded-[10px]" />
            <Skeleton className="h-28 w-full rounded-[10px]" />
          </div>
        ) : filteredOrders.length > 0 ? (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const firstItem = order.items?.[0];
              const remainingCount = (order.items?.length || 1) - 1;

              return (
                <div
                  key={order.id}
                  className="bg-[#121212] border border-[#262626] rounded-[10px] p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
                >
                  <div className="flex items-center gap-4">
                    {firstItem && (
                      <div className="w-16 h-20 bg-[#181818] rounded-[6px] overflow-hidden shrink-0 border border-[#262626] flex items-center justify-center">
                        <img
                          src={firstItem.product_image || FALLBACK_IMAGE}
                          alt={firstItem.product_name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm font-semibold text-[#E8A03A]">
                          {order.order_number}
                        </span>
                        <Badge variant="status" status={order.status} />
                      </div>
                      <h4 className="font-medium text-base text-[#F4F2EE]">
                        {firstItem?.product_name || "Studio Order"}
                        {remainingCount > 0 && ` (+${remainingCount} more)`}
                      </h4>
                      <span className="text-sm text-[#A09FA8] block mt-0.5">
                        {new Date(order.created_at).toLocaleDateString()} -
                        Payment:{" "}
                        {(order.payment_status || "paid").toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-[#262626]">
                    <div className="text-right">
                      <span className="text-xs text-[#A09FA8] block">
                        Total (USD)
                      </span>
                      <span className="font-mono text-lg font-semibold text-[#E8A03A]">
                        {formatUsd(order.total)}
                      </span>
                      {order.display_currency &&
                        order.display_currency !== "USD" &&
                        order.display_total != null && (
                          <span className="font-mono text-xs text-[#A09FA8] block">
                            {formatConvertedAmount(
                              order.display_total,
                              order.display_currency,
                            )}
                          </span>
                        )}
                    </div>

                    <a
                      href={`/account/orders/${order.order_number}`}
                      className="px-4 py-2 rounded-[6px] bg-[#181818] hover:border-[#E8A03A] border border-[#262626] text-sm font-medium text-[#F4F2EE]"
                    >
                      View details
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-12 text-center space-y-4">
            <h3 className="font-display text-2xl text-[#F4F2EE]">
              No orders found
            </h3>
            <p className="text-base text-[#A09FA8]">
              You have no orders matching this filter.
            </p>
            <Button
              variant="primary"
              size="md"
              onClick={() => navigate("/shop")}
            >
              Browse catalog
            </Button>
          </div>
        )}
      </div>
    </AccountLayout>
  );
};
