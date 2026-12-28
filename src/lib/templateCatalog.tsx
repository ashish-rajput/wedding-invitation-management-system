import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { templateRegistry, websiteRegistry } from "../templates/registry";
import type { TemplateCategory } from "../templates/types";
import { supabase } from "./supabase";

export type CatalogEntry = {
  id: string;
  name: string;
  category: TemplateCategory;
  /** Null while prices load, or when the template is not on sale. */
  price: { regularPaise: number; salePaise: number } | null;
  isAvailable: boolean;
};

type TemplateRow = { id: string; name: string; price_paise: number; sale_price_paise: number };

const designs = [
  ...Object.values(templateRegistry).map((design) => ({ ...design, category: "pdf" as const })),
  ...Object.values(websiteRegistry).map((design) => ({ ...design, category: "website" as const })),
];

const loadingCatalog: CatalogEntry[] = designs.map(({ id, name, category }) => ({
  id,
  name,
  category,
  price: null,
  isAvailable: true,
}));

/** Used when Supabase is not configured or cannot be reached. */
const builtInCatalog: CatalogEntry[] = designs.map(({ id, name, category, price, salePrice }) => ({
  id,
  name,
  category,
  price: { regularPaise: price * 100, salePaise: salePrice * 100 },
  isAvailable: true,
}));

/** The database decides name, price and availability; the code supplies the design. */
function fromRows(rows: TemplateRow[]): CatalogEntry[] {
  return designs.map(({ id, name, category }) => {
    const row = rows.find((item) => item.id === id);
    return {
      id,
      name: row?.name ?? name,
      category,
      price: row ? { regularPaise: row.price_paise, salePaise: row.sale_price_paise } : null,
      isAvailable: row !== undefined,
    };
  });
}

const CatalogContext = createContext<CatalogEntry[]>(builtInCatalog);

export default function TemplateCatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState(supabase ? loadingCatalog : builtInCatalog);

  useEffect(() => {
    if (!supabase) return;
    let isCurrent = true;
    supabase
      .from("templates")
      .select("id, name, price_paise, sale_price_paise")
      .eq("is_active", true)
      .then(({ data, error }) => {
        if (!isCurrent) return;
        if (error) console.error("Could not load templates from Supabase", error);
        setCatalog(error ? builtInCatalog : fromRows(data));
      });
    return () => {
      isCurrent = false;
    };
  }, []);

  return <CatalogContext value={catalog}>{children}</CatalogContext>;
}

export const useTemplateCatalog = () => useContext(CatalogContext);

export function useTemplate(id: string) {
  return useTemplateCatalog().find((entry) => entry.id === id);
}
