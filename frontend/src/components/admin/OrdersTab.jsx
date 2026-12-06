import { useState } from "react";
import { formatPKR } from "../../utils/format";
import { STATUSES } from "../../utils/status";
import EmptyState from "../EmptyState";

const OrdersTab = ({ orders, savingId, onStatus }) => {
  const [filter, setFilter] = useState("all");
  const list =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div>
      <div className="chips tab-chips">
        {["all", ...STATUSES].map((s) => {
          const n =
            s === "all"
              ? orders.length
              : orders.filter((o) => o.status === s).length;
          return (
            <button
              key={s}
              className={`filter-chip ${filter === s ? "active" : ""}`}
              onClick={() => setFilter(s)}
            >
              {s} <span className="mono">{n}</span>
            </button>
          );
        })}
      </div>

      {list.length === 0 ? (
        <EmptyState
          title="No orders here"
          text="Orders with this status will show up here."
        />
      ) : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {list.map((o, i) => (
                <tr key={o._id} style={{ "--i": i }}>
                  <td>
                    <strong className="mono">{o.orderNo}</strong>
                    <div className="tag">
                      {new Date(o.createdAt).toLocaleDateString("en-GB")}
                    </div>
                  </td>
                  <td>
                    <strong>{o.customer.name}</strong>
                    <div className="tag">
                      {o.customer.city} · {o.customer.phone}
                    </div>
                    <div className="tag">
                      {o.payment === "cod"
                        ? "COD"
                        : `${o.payment} · ${o.paymentRef}`}{" "}
                      · {o.paymentStatus}
                    </div>
                  </td>
                  <td className="small">
                    {o.items.map((it) => (
                      <div key={it.sku}>
                        {it.qty} × {it.name}
                      </div>
                    ))}
                  </td>
                  <td className="mono">{formatPKR(o.total)}</td>
                  <td>
                    <select
                      className={`status-select ${o.status}`}
                      value={o.status}
                      disabled={savingId === o._id || o.status === "cancelled"}
                      onChange={(e) => onStatus(o._id, e.target.value)}
                      aria-label={`Status of ${o.orderNo}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default OrdersTab;
