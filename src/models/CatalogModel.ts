import { CountryCategory, FilterState, Painting, SortOrder } from "../types";

export class CatalogModel {
  constructor(initialItems: Painting[]) {
    void initialItems;
  }

  public getFilters(): FilterState {
    return {
      search: "",
      category: "all",
      minPrice: null,
      maxPrice: null,
      sortBy: "default",
    };
  }
  public setCategory(category: CountryCategory | "all"): void {
    void category;
  }
  public setSearch(query: string): void {
    void query;
  }
  public setPriceRange(min: number | null, max: number | null): void {
    void min;
    void max;
  }
  public setSort(sortBy: SortOrder): void {
    void sortBy;
  }
  public resetFilters(): void {}
  public getFilteredPaintings(): Painting[] {
    return [];
  }
}
