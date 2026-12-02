import { CountryCategory, FilterState, Painting, SortOrder } from "../types";

export class CatalogModel {
  private items: Painting[];
  private filters: FilterState = {
    search: "",
    category: "all",
    minPrice: null,
    maxPrice: null,
    sortBy: "default",
  };

  constructor(initialItems: Painting[]) {
    this.items = [...initialItems];
  }

  public getFilters(): FilterState {
    return { ...this.filters };
  }

  public setCategory(category: CountryCategory | "all"): void {
    this.filters.category = category;
  }

  public setSearch(query: string): void {
    this.filters.search = query;
  }

  public setPriceRange(min: number | null, max: number | null): void {
    this.filters.minPrice = min;
    this.filters.maxPrice = max;
  }

  public setSort(sortBy: SortOrder): void {
    this.filters.sortBy = sortBy;
  }

  public resetFilters(): void {
    this.filters = {
      search: "",
      category: "all",
      minPrice: null,
      maxPrice: null,
      sortBy: "default",
    };
  }

  public getFilteredPaintings(): Painting[] {
    let result = this.items;

    if (this.filters.category !== "all") {
      result = result.filter((item) => item.country === this.filters.category);
    }

    const searchQuery = this.filters.search.trim().toLowerCase();

    if (searchQuery) {
      result = result.filter((item) => item.title.toLowerCase().includes(searchQuery));
    }

    if (this.filters.minPrice !== null) {
      result = result.filter((item) => item.price >= this.filters.minPrice!);
    }

    if (this.filters.maxPrice !== null) {
      result = result.filter((item) => item.price <= this.filters.maxPrice!);
    }

    if (this.filters.sortBy === "price-asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (this.filters.sortBy === "price-desc") {
      result.sort((a, b) => b.price - a.price);
    }
    return result;
  }
}
