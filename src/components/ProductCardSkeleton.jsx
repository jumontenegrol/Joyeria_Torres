export default function ProductCardSkeleton() {
  return (
    <div className="product-skeleton" aria-hidden="true">
      <div className="skeleton-image" />
      <div className="skeleton-line skeleton-title" />
      <div className="skeleton-line skeleton-detail" />
    </div>
  );
}
