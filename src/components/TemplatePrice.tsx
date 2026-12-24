import { templateRegistry } from "../templates/registry";

export default function TemplatePrice({ templateId }: { templateId: string }) {
  const { price, salePrice } = templateRegistry[templateId] ?? templateRegistry.palace;
  const discount = Math.round(((price - salePrice) / price) * 100);

  return (
    <span className="template-price">
      {discount > 0 && (
        <s>
          <span className="sr-only">Original price </span>₹{price}
        </s>
      )}
      <strong>
        <span className="sr-only">Price now </span>₹{salePrice}
      </strong>
      {discount > 0 && <em>{discount}% off</em>}
    </span>
  );
}
