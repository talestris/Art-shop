import { COUNTRY_LABELS, CountryCategory, FilterState, Painting, SortOrder } from "../types";
import { createElement } from "../utils/dom";

export interface CatalogViewHandlers {
  onCategoryChange: (category: CountryCategory | "all") => void;
  onSearchChange: (query: string) => void;
  onPriceChange: (min: number | null, max: number | null) => void;
  onSortChange: (sort: SortOrder) => void;
  onResetFilters: () => void;
  onAddToCart: (painting: Painting) => void;
}

export class CatalogView {
  private gridContainer!: HTMLElement;
  private tabButtons: HTMLButtonElement[] = [];

  private formatPrice(price: number): string {
    return `${price.toLocaleString("ru-RU")} руб`;
  }

  private createHeader(
    activeCategory: CountryCategory | "all",
    handlers: CatalogViewHandlers
  ): HTMLElement {
    const header = createElement("div", { className: "catalog__header" });
    const title = createElement("h1", { className: "catalog__title", text: "Репродукции" });

    const tabs = createElement("div", { className: "catalog__tabs" });
    this.tabButtons = [];

    const categories: Array<{ id: CountryCategory | "all"; label: string }> = [
      { id: "all", label: "Все" },
      { id: "france", label: COUNTRY_LABELS.france },
      { id: "germany", label: COUNTRY_LABELS.germany },
      { id: "england", label: COUNTRY_LABELS.england },
    ];

    categories.forEach(({ id, label }) => {
      const btn = createElement("button", {
        className: `catalog-tab ${activeCategory === id ? "catalog-tab--active" : ""}`,
        text: label,
        attrs: { type: "button", "data-category": id },
      });

      btn.addEventListener("click", () => {
        this.tabButtons.forEach((b) => b.classList.remove("catalog-tab--active"));
        btn.classList.add("catalog-tab--active");
        handlers.onCategoryChange(id);
      });

      this.tabButtons.push(btn);
      tabs.append(btn);
    });

    header.append(title, tabs);
    return header;
  }

  private createFilterBar(filters: FilterState, handlers: CatalogViewHandlers): HTMLElement {
    const bar = createElement("div", { className: "catalog__filters" });

    const searchInput = createElement("input", {
      className: "catalog-input catalog-input--search",
      attrs: {
        type: "search",
        placeholder: "Поиск по названию...",
        value: filters.search,
      },
    });

    const minInput = createElement("input", {
      className: "catalog-input catalog-input--price",
      attrs: {
        type: "number",
        placeholder: "Цена от",
        min: "0",
        value: filters.minPrice !== null ? String(filters.minPrice) : "",
      },
    });

    const maxInput = createElement("input", {
      className: "catalog-input catalog-input--price",
      attrs: {
        type: "number",
        placeholder: "Цена до",
        min: "0",
        value: filters.maxPrice !== null ? String(filters.maxPrice) : "",
      },
    });

    const sortSelect = createElement("select", { className: "catalog-select" });
    const sortOptions: Array<{ value: SortOrder; label: string }> = [
      { value: "default", label: "По умолчанию" },
      { value: "price-asc", label: "Сначала дешевле" },
      { value: "price-desc", label: "Сначала дороже" },
    ];

    sortOptions.forEach(({ value, label }) => {
      const option = createElement("option", { text: label, attrs: { value } });
      if (filters.sortBy === value) option.selected = true;
      sortSelect.append(option);
    });

    const resetBtn = createElement("button", {
      className: "catalog-reset-btn",
      text: "Сбросить",
      attrs: { type: "button" },
    });

    searchInput.addEventListener("input", () => handlers.onSearchChange(searchInput.value));

    const handlePriceInput = () => {
      const min = minInput.value.trim() === "" ? null : Number(minInput.value);
      const max = maxInput.value.trim() === "" ? null : Number(maxInput.value);
      handlers.onPriceChange(min, max);
    };

    minInput.addEventListener("input", handlePriceInput);
    maxInput.addEventListener("input", handlePriceInput);
    sortSelect.addEventListener("change", () =>
      handlers.onSortChange(sortSelect.value as SortOrder)
    );

    resetBtn.addEventListener("click", () => {
      searchInput.value = "";
      minInput.value = "";
      maxInput.value = "";
      sortSelect.value = "default";

      this.tabButtons.forEach((b) =>
        b.classList.toggle("catalog-tab--active", b.dataset.category === "all")
      );
      handlers.onResetFilters();
    });

    bar.append(searchInput, minInput, maxInput, sortSelect, resetBtn);

    return bar;
  }

  private createCard(painting: Painting, onAddToCart: (p: Painting) => void): HTMLElement {
    const card = createElement("article", { className: "product-card" });

    const img = createElement("img", {
      className: "product-card__img",
      attrs: {
        src: `./images/${painting.image}`,
        alt: painting.title,
        loading: "lazy",
      },
    });

    const artist = createElement("p", { className: "product-card__artist", text: painting.artist });
    const title = createElement("h3", { className: "product-card__title", text: painting.title });

    const meta = createElement("p", {
      className: "product-card__meta",
      text: `${painting.medium} (${painting.size})`,
    });

    const price = createElement("p", {
      className: "product-card__price",
      text: this.formatPrice(painting.price),
    });

    const addBtn = createElement("button", {
      className: "btn-outline product-card__btn",
      text: "В корзину",
      attrs: { type: "button" },
    });

    addBtn.addEventListener("click", () => {
      onAddToCart(painting);
      addBtn.textContent = "Добавлено ✓";
      setTimeout(() => {
        addBtn.textContent = "В корзину";
      }, 700);
    });

    card.append(img, artist, title, meta, price, addBtn);

    return card;
  }

  public updateGrid(paintings: Painting[], onAddToCart: (p: Painting) => void): void {
    this.gridContainer.replaceChildren();

    if (paintings.length === 0) {
      const emptyMsg = createElement("p", {
        className: "catalog__empty",
        text: "По вашему запросу ничего не найдено. Попробуйте изменить параметры фильтра.",
      });
      this.gridContainer.append(emptyMsg);

      return;
    }

    paintings.forEach((painting) => {
      this.gridContainer.append(this.createCard(painting, onAddToCart));
    });
  }

  public render(
    container: HTMLElement,
    paintings: Painting[],
    filters: FilterState,
    handlers: CatalogViewHandlers
  ): void {
    container.replaceChildren();

    const wrapper = createElement("section", { className: "container catalog" });
    const header = this.createHeader(filters.category, handlers);
    const filterBar = this.createFilterBar(filters, handlers);

    this.gridContainer = createElement("div", { className: "catalog__grid" });
    this.updateGrid(paintings, handlers.onAddToCart);

    wrapper.append(header, filterBar, this.gridContainer);
    container.append(wrapper);
  }
}
