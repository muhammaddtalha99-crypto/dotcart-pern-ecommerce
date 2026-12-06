import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { formatPKR } from "../utils/format";
import { toast } from "../utils/toast";
import Icon from "./Icon";
import { PAYMENT_LABELS } from "../utils/payments";

// decorative barcode built from the order number
const barBits = (text) =>
  [...text].flatMap((ch) =>
    ch.charCodeAt(0).toString(2).padStart(8, "0").split(""),
  );

const Barcode = ({ text }) => {
  const bits = ["1", "0", "1", ...barBits(text), "1", "0", "1"];
  const unit = 2.6;
  return (
    <svg
      className="inv-bars"
      viewBox={`0 0 ${bits.length * unit} 40`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {bits.map((bit, i) =>
        bit === "1" ? (
          <rect
            key={i}
            x={i * unit}
            y="0"
            width={unit * 0.62}
            height="40"
            fill="currentColor"
          />
        ) : null,
      )}
    </svg>
  );
};

const TRACK = [
  { key: "placed", label: "Order placed", icon: "check" },
  { key: "packed", label: "Packed", icon: "package" },
  { key: "shipped", label: "On the way", icon: "truck" },
  { key: "delivered", label: "Delivered", icon: "home" },
];

const Receipt = ({ order, tracking = false }) => {
  const token = useSelector((s) => s.auth.token);
  const stage = Math.max(
    TRACK.findIndex((t) => t.key === order.status),
    0,
  );

  const copyNo = async () => {
    try {
      await navigator.clipboard.writeText(order.orderNo);
      toast.success("Order number copied");
    } catch (e) {
      toast.error("Could not copy. Please select it manually.");
    }
  };

  const date = new Date(order.createdAt);
  // const firstName = order.customer.name.trim().split(" ")[0];
  const firstName = order.customer.name.trim();
  const units = order.items.reduce((s, i) => s + i.qty, 0);

  return (
    <section className="container receipt-page">
      <div className="receipt-head no-print">
        <span className="success-ring" aria-hidden="true">
          <svg viewBox="0 0 52 52">
            <circle cx="26" cy="26" r="24" />
            <path d="M14 27l8 8 16-17" />
          </svg>
        </span>
        <h1 className="display section-title">
          {tracking ? "Your order status" : `Thank you, ${firstName}!`}
        </h1>
        <p className="muted">
          Your order is confirmed and we will start packing it soon. Pay the
          rider in cash when it arrives.
        </p>
        <button
          type="button"
          className="order-chip"
          onClick={copyNo}
          aria-label="Copy order number"
        >
          <span className="tag">ORDER</span>
          <strong className="mono">{order.orderNo}</strong>
          <Icon name="copy" size={15} />
        </button>
      </div>

      <ol className="track no-print" aria-label="Order progress">
        {TRACK.map((t, i) => (
          <li
            key={t.key}
            className={i < stage ? "done" : i === stage ? "now" : ""}
          >
            <span className="track-dot">
              <Icon name={i < stage ? "check" : t.icon} size={16} />
            </span>
            <span className="track-label">{t.label}</span>
          </li>
        ))}
      </ol>

      {!token && !tracking && (
        <p className="receipt-nudge no-print">
          <Icon name="info" size={16} />
          <span>
            Keep order number <strong>{order.orderNo}</strong> and your phone
            number. You can track this order any time at{" "}
            <Link to="/track">Track order</Link>, or add it to your account
            after you register.
          </span>
        </p>
      )}

      <article className="invoice" id="invoice">
        <header className="inv-top">
          <div className="inv-brand">
            <span className="inv-logo" aria-hidden="true">
              {Array.from({ length: 9 }).map((_, i) => (
                <i key={i} className={i === 4 ? "hot" : ""} />
              ))}
            </span>
            <div>
              <strong>DotCart</strong>
              <small>Tiny tech for big ideas</small>
            </div>
          </div>
          <div className="inv-title">
            <h2>Receipt</h2>
            <span className="inv-status">{order.status}</span>
          </div>
        </header>

        <dl className="inv-meta">
          <div>
            <dt>Order number</dt>
            <dd className="mono">{order.orderNo}</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>
              {date.toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
              <span className="inv-time">
                {date.toLocaleTimeString("en-GB", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </dd>
          </div>
          <div>
            <dt>Payment</dt>
            <dd>
              {PAYMENT_LABELS[order.payment] || "Cash on delivery"}
              <span className="inv-time">
                {order.paymentStatus === "paid"
                  ? "Paid"
                  : order.payment === "cod"
                    ? "Pay on delivery"
                    : "Verifying payment"}
              </span>
            </dd>
          </div>
          <div>
            <dt>Delivery</dt>
            <dd>2 to 4 days</dd>
          </div>
        </dl>

        <div className="inv-ship">
          <p className="inv-label">Deliver to</p>
          <p className="inv-name">{order.customer.name}</p>
          <p>{order.customer.phone}</p>
          <p>
            {order.customer.address}, {order.customer.city}
          </p>
          {order.customer.note && (
            <p className="inv-note">Note: {order.customer.note}</p>
          )}
        </div>

        <div
          className="inv-table"
          role="table"
          aria-label="Items in this order"
        >
          <div className="inv-row inv-th" role="row">
            <span role="columnheader">Item</span>
            <span role="columnheader" className="c-qty">
              Qty
            </span>
            <span role="columnheader" className="c-price">
              Price
            </span>
            <span role="columnheader" className="c-amt">
              Amount
            </span>
          </div>
          {order.items.map((i) => (
            <div key={i.sku} className="inv-row" role="row">
              <span role="cell" className="c-name">
                {i.name}
                <small className="mono">{i.sku}</small>
              </span>
              <span role="cell" className="c-qty">
                {i.qty}
              </span>
              <span role="cell" className="c-price">
                {formatPKR(i.price)}
              </span>
              <span role="cell" className="c-amt">
                {formatPKR(i.price * i.qty)}
              </span>
            </div>
          ))}
        </div>

        <div className="inv-totals">
          <div>
            <span>
              Subtotal ({units} {units === 1 ? "item" : "items"})
            </span>
            <span>{formatPKR(order.subtotal)}</span>
          </div>
          <div>
            <span>Shipping</span>
            <span>
              {order.shipping === 0 ? "Free" : formatPKR(order.shipping)}
            </span>
          </div>
          <div className="inv-grand">
            <span>Total to pay</span>
            <span>{formatPKR(order.total)}</span>
          </div>
        </div>

        <footer className="inv-foot">
          <div className="inv-code">
            <Barcode text={order.orderNo} />
            <span className="mono">{order.orderNo}</span>
          </div>
          <p>
            Please keep this receipt. Pay the rider in cash when your parcel
            arrives. Questions? Quote your order number and reply to your
            confirmation message.
          </p>
        </footer>
      </article>

      <div className="receipt-actions no-print">
        <Link to="/shop" className="btn btn-primary btn-lg">
          Continue shopping
        </Link>
        <button className="btn btn-ghost btn-lg" onClick={() => window.print()}>
          Print or save as PDF
        </button>
        {token && (
          <Link to="/account" className="btn btn-ghost btn-lg">
            View my orders
          </Link>
        )}
      </div>
    </section>
  );
};

export default Receipt;
