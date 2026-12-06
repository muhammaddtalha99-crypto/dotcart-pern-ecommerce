import { useActionState, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { api } from "../api/client";
import { clearCart } from "../features/cart/cartSlice";
import { refreshCartStock } from "../features/cart/cartActions";
import { setCartOpen } from "../features/ui/uiSlice";
import { calcTotals, formatPKR } from "../utils/format";
import { toast } from "../utils/toast";
import EmptyState from "../components/EmptyState";
import Field from "../components/Field";
import ProductImage from "../components/ProductImage";
import Receipt from "../components/Receipt";
import StepBar from "../components/StepBar";
import { PAYMENT_METHODS } from "../utils/payments";

const formKey = (user) => `dc-checkout-${user ? user.id : 'guest'}`;
const STEPS = ["Details", "Review", "Receipt"];
const CITIES = [
  "Islamabad",
  "Rawalpindi",
  "Lahore",
  "Karachi",
  "Peshawar",
  "Quetta",
  "Multan",
  "Faisalabad",
];
const EMPTY_FORM = { name: "", phone: "", address: "", city: "", note: "" };

const loadForm = (key) => {
  try {
    return { ...EMPTY_FORM, ...JSON.parse(localStorage.getItem(key)) };
  } catch (e) {
    return EMPTY_FORM;
  }
};

// same phone rule as the backend
const validate = (f) => {
  const e = {};
  if (f.name.trim().length < 2) e.name = "Enter your full name";
  if (!/^[0-9+\-\s]{10,15}$/.test(f.phone.trim()))
    e.phone = "Enter a valid phone number, e.g. 0300 1234567";
  if (f.address.trim().length < 8) e.address = "Enter your full street address";
  if (!f.city.trim()) e.city = "Select or type your city";
  return e;
};

const OrderSummary = ({ items, totals }) => (
  <aside className="card summary">
    <h3>Order summary</h3>
    <div className="sum-items">
      {items.map((i) => (
        <div key={i.id} className="sum-item">
          <span className="sum-thumb">
            <ProductImage
              src={i.image}
              category={i.category}
              accent={i.accent}
              alt={i.name}
            />
            <span className="sum-qty">{i.qty}</span>
          </span>
          <div className="sum-name">
            <strong>{i.name}</strong>
            <span className="tag">{i.sku}</span>
          </div>
          <span className="mono">{formatPKR(i.price * i.qty)}</span>
        </div>
      ))}
    </div>
    <div className="sum-row">
      <span className="muted">Subtotal</span>
      <span className="mono">{formatPKR(totals.subtotal)}</span>
    </div>
    <div className="sum-row">
      <span className="muted">Shipping</span>
      <span className="mono">
        {totals.shipping === 0 ? "Free" : formatPKR(totals.shipping)}
      </span>
    </div>
    <div className="sum-row total">
      <span>Total</span>
      <span className="mono">{formatPKR(totals.total)}</span>
    </div>
  </aside>
);

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector((s) => s.cart.items);
  const user = useSelector((s) => (s.auth ? s.auth.user : null));
  const token = useSelector((s) => (s.auth ? s.auth.token : null)); // null for guests, which is fine
  const key = formKey(user);

  const [step, setStep] = useState(0);
  const [form, setForm] = useState(() => {
    const saved = loadForm(key);
    return { ...saved, name: saved.name || (user ? user.name : '') };
  });
  const [touched, setTouched] = useState({});
  const [order, setOrder] = useState(null);
  const [payment, setPayment] = useState("cod");
  const [payRef, setPayRef] = useState("");

  useEffect(() => {
    dispatch(refreshCartStock());
  }, [dispatch]);

  const errors = validate(form);
  const totals = calcTotals(items);

  // React 19: the form action gives us the result + pending state

  const [result, placeOrder, placing] = useActionState(
    async () => {
      const method = PAYMENT_METHODS.find((m) => m.id === payment);

      if (method.manual && payRef.trim().length < 6)
        return {
          error: `Enter the ${method.label} transaction ID (at least 6 characters)`,
        };

      try {
        const created = await api.post(
          "/orders",
          {
            items: items.map((i) => ({ product: i.id, qty: i.qty })),
            customer: form,
            payment,
            paymentRef: payRef.trim(),
          },
          token,
        );

        setOrder(created);
        try { localStorage.removeItem(key); } catch (err) { /* ignore */ }
        dispatch(clearCart());
        toast.success("Order placed successfully");
        return { error: "" };
      } catch (err) {
        return { error: err.message };
      }
    },
    { error: "" },
  );

  const setField = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));
  const blur = (key) => () => setTouched((t) => ({ ...t, [key]: true }));
  const showError = (key) => (touched[key] ? errors[key] : "");

  const goStep = (n) => {
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = (e) => {
    e.preventDefault();
    setTouched({ name: true, phone: true, address: true, city: true });
    if (Object.keys(errors).length > 0) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(form));
    } catch (err) {
      /* storage blocked, ignore */
    }
    goStep(1);
  };

  if (order) return <Receipt order={order} />;

  if (items.length === 0) {
    return (
      <section className="container section">
        <EmptyState
          icon="cart"
          title="Your cart is empty"
          text="Add a few products before checking out."
          actionLabel="Browse products"
          onAction={() => navigate("/shop")}
        />
      </section>
    );
  }

  return (
    <section className="container co">
      <header className="co-head">
        <span className="tag">CHECKOUT</span>
        <h1 className="display section-title">Almost yours</h1>
      </header>

      <StepBar steps={STEPS} current={step} />

      <div className="co-grid">
        <div className="co-main" key={step}>
          {step === 0 && (
            <form className="card co-card" onSubmit={next} noValidate>
              {!token && (
                <div className="guest-choice">
                  <div>
                    <strong>Have an account?</strong>
                    <p className="muted small">
                      Log in or register to save this order in your history.
                    </p>
                  </div>

                  <div className="guest-actions">
                    <Link
                      className="btn btn-primary btn-sm"
                      to="/login"
                      state={{ from: "/checkout" }}
                    >
                      Log in
                    </Link>

                    <Link
                      className="btn btn-ghost btn-sm"
                      to="/register"
                      state={{ from: "/checkout" }}
                    >
                      Register
                    </Link>
                  </div>

                  <p className="muted small guest-note">
                    Or just continue below as a guest. You can track the order
                    later with its order number and phone.
                  </p>
                </div>
              )}
              <div className="co-card-head">
                <h3>Delivery details</h3>
              </div>
              <div className="form-grid">
                <Field label="Full name" error={showError("name")}>
                  <input
                    className="input"
                    value={form.name}
                    onChange={setField("name")}
                    onBlur={blur("name")}
                    placeholder="Muhammad Talha"
                    autoComplete="name"
                  />
                </Field>
                <Field label="Phone" error={showError("phone")}>
                  <input
                    className="input"
                    type="tel"
                    inputMode="tel"
                    value={form.phone}
                    onChange={setField("phone")}
                    onBlur={blur("phone")}
                    placeholder="0300 1234567"
                    autoComplete="tel"
                  />
                </Field>
                <Field label="Street address" error={showError("address")} wide>
                  <input
                    className="input"
                    value={form.address}
                    onChange={setField("address")}
                    onBlur={blur("address")}
                    placeholder="House 12, Street 4, Sector H-8"
                    autoComplete="street-address"
                  />
                </Field>
                <Field label="City" error={showError("city")}>
                  <input
                    className="input"
                    list="pk-cities"
                    value={form.city}
                    onChange={setField("city")}
                    onBlur={blur("city")}
                    placeholder="Islamabad"
                    autoComplete="address-level2"
                  />
                  <datalist id="pk-cities">
                    {CITIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </Field>
                <Field label="Note (optional)">
                  <input
                    className="input"
                    value={form.note}
                    onChange={setField("note")}
                    placeholder="Call before delivery"
                  />
                </Field>
              </div>
              <div className="co-actions" style={{ marginTop: 22 }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => dispatch(setCartOpen(true))}
                >
                  Edit cart
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  style={{ flex: 1 }}
                >
                  Continue to review
                </button>
              </div>
            </form>
          )}

          {step === 1 && (
            <>
              <div className="card co-card">
                <div className="co-card-head">
                  <h3>Deliver to</h3>
                  <button className="link-btn" onClick={() => goStep(0)}>
                    Edit
                  </button>
                </div>
                <p>
                  <strong>{form.name}</strong>
                </p>
                <p className="muted">
                  {form.address}, {form.city}
                </p>
                <p className="mono muted">{form.phone}</p>
                {form.note && <p className="muted small">Note: {form.note}</p>}
              </div>

              <div className="card co-card">
                <div className="co-card-head">
                  <h3>Payment method</h3>
                </div>
                <div className="pay-list">
                  {PAYMENT_METHODS.map((m) => (
                    <label
                      key={m.id}
                      className={`pay-opt ${payment === m.id ? "active" : ""}`}
                    >
                      <input
                        type="radio"
                        name="pay"
                        checked={payment === m.id}
                        onChange={() => setPayment(m.id)}
                      />
                      <div>
                        <strong>{m.label}</strong>
                        <p className="muted small">{m.hint}</p>

                        {payment === m.id && m.manual && (
                          <div className="pay-detail">
                            <div>
                              <span className="tag">SEND TO</span>
                              <strong className="mono">{m.account}</strong>
                              <small className="muted">{m.holder}</small>
                            </div>

                            <div>
                              <span className="tag">AMOUNT</span>
                              <strong className="mono">
                                {formatPKR(totals.total)}
                              </strong>
                            </div>

                            <input
                              className="input"
                              value={payRef}
                              onChange={(e) => setPayRef(e.target.value)}
                              placeholder="Transaction ID / reference"
                            />
                          </div>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {result.error && (
                <div className="alert" role="alert">
                  <span>{result.error}</span>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => dispatch(setCartOpen(true))}
                  >
                    Edit cart
                  </button>
                </div>
              )}

              <div className="co-actions">
                <button
                  className="btn btn-ghost"
                  onClick={() => goStep(0)}
                  disabled={placing}
                >
                  Back
                </button>
                <form action={placeOrder}>
                  <button className="btn btn-primary btn-lg" disabled={placing}>
                    {placing ? (
                      <>
                        <span className="loader btn-loader">
                          <i />
                          <i />
                          <i />
                        </span>
                        Placing order…
                      </>
                    ) : (
                      `Place order · ${formatPKR(totals.total)}`
                    )}
                  </button>
                </form>
              </div>
            </>
          )}
        </div>

        <OrderSummary items={items} totals={totals} />
      </div>
    </section>
  );
};

export default Checkout;
