import { CatalogModel } from "../models/CatalogModel";
import { CartModel } from "../models/CartModel";
import { CatalogView } from "../views/CatalogView";

export class CatalogController {
  private model: CatalogModel;
  private cartModel: CartModel;
  private view: CatalogView;
  private onCartUpdate: (totalCount: number) => void;

  constructor(
    model: CatalogModel,
    cartModel: CartModel,
    onCartUpdate: (totalCount: number) => void
  ) {
    this.model = model;
    this.cartModel = cartModel;
    this.view = new CatalogView();
    this.onCartUpdate = onCartUpdate;
  }

  private refreshList(): void {
    this.view.updateGrid(this.model.getFilteredPaintings(), (painting) => {
      this.cartModel.addItem(painting);
      this.onCartUpdate(this.cartModel.getTotalCount());
    });
  }

  public render(container: HTMLElement): void {
    this.view.render(container, this.model.getFilteredPaintings(), this.model.getFilters(), {
      onCategoryChange: (category) => {
        this.model.setCategory(category);
        this.refreshList();
      },
      onSearchChange: (query) => {
        this.model.setSearch(query);
        this.refreshList();
      },
      onPriceChange: (min, max) => {
        this.model.setPriceRange(min, max);
        this.refreshList();
      },
      onSortChange: (sort) => {
        this.model.setSort(sort);
        this.refreshList();
      },
      onResetFilters: () => {
        this.model.resetFilters();
        this.refreshList();
      },
      onAddToCart: (painting) => {
        this.cartModel.addItem(painting);
        this.onCartUpdate(this.cartModel.getTotalCount());
      },
    });
  }
}
