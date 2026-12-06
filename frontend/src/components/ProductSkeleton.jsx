const ProductSkeleton = ({ index = 0 }) => (
  <li className="pcard-wrap" style={{ '--i': index }}>
    <div className="card pcard">
      <div className="skeleton" style={{ aspectRatio: '1 / 0.85', borderRadius: 14 }} />
      <div style={{ padding: '14px 4px 0' }}>
        <div className="skeleton" style={{ height: 10, width: '35%', marginBottom: 12 }} />
        <div className="skeleton" style={{ height: 18, width: '75%', marginBottom: 10 }} />
        <div className="skeleton" style={{ height: 12, width: '95%', marginBottom: 6 }} />
        <div className="skeleton" style={{ height: 12, width: '60%' }} />
      </div>
      <div className="pcard-foot">
        <div className="skeleton" style={{ height: 22, width: 80 }} />
        <div className="skeleton" style={{ height: 36, width: 70, borderRadius: 99 }} />
      </div>
    </div>
  </li>
);

export default ProductSkeleton;