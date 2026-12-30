import { useTemplate } from "../lib/templateCatalog";

export const rupees = (paise: number) =>
  `₹${(paise / 100).toLocaleString("en-IN", { minimumFractionDigits: paise % 100 ? 2 : 0 })}`;

export default function TemplatePrice({ templateId }: { templateId: string }) {
  const price = useTemplate(templateId)?.price;
  // Keep the space, so the page does not jump when the price arrives.
  if (!price) return <span className="template-price" aria-hidden="true">&nbsp;</span>;

  const { regularPaise, salePaise } = price;
  const isDiscounted = salePaise < regularPaise;

  return (
    <span className="template-price">
      {isDiscounted && (
        <s>
          <span className="sr-only">Original price </span>
          {rupees(regularPaise)}
        </s>
      )}
      <strong>
        <span className="sr-only">Price now </span>
        {rupees(salePaise)}
      </strong>
      {isDiscounted && <em>{Math.floor((1 - salePaise / regularPaise) * 100)}% off</em>}
    </span>
  );
}
