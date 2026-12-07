import { useCms } from "../context/CmsContext";
import type { PageContentOverride } from "../types/cms";

/**
 * Returns live page-level header/banner overrides configured in the Full Site Control portal.
 */
export function usePageOverride(route: string): PageContentOverride | undefined {
  const { cmsState } = useCms();
  return cmsState.pageOverrides?.[route];
}
