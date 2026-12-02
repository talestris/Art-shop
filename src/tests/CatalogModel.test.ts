import { describe, it, expect, beforeEach } from "vitest";
import { CatalogModel } from "../models/CatalogModel";
import { Painting } from "../types";

const mockPaintings: Painting[] = [
  {
    id: "france-01",
    title: "Охота Амура",
    artist: "Марсель Руссо",
    country: "france",
    medium: "Холст, масло",
    size: "50x80",
    price: 14500,
    image: "france/amurs-hunt.jpg",
  },
  {
    id: "france-02",
    title: "Процедура",
    artist: "Франсуа Дюпон",
    country: "france",
    medium: "Цветная литография",
    size: "40x60",
    price: 20000,
    image: "france/procedure.jpg",
  },
  {
    id: "germany-01",
    title: "Над городом",
    artist: "Курт Вернер",
    country: "germany",
    medium: "Цветная литография",
    size: "40x60",
    price: 16000,
    image: "germany/over-the-city.jpg",
  },
  {
    id: "england-01",
    title: "Ночная рыба",
    artist: "Эрик Гиллман",
    country: "england",
    medium: "Бумага, акрил",
    size: "50x80",
    price: 12500,
    image: "england/night-fish.jpg",
  },
];

describe("CatalogModel", () => {
  let catalog: CatalogModel;

  beforeEach(() => {
    catalog = new CatalogModel(mockPaintings);
  });

  it("Возвращает все картины в исходном порядке без фильтров", () => {
    const result = catalog.getFilteredPaintings();
    expect(result).toHaveLength(4);
    expect(result.map((item) => item.id)).toEqual([
      "france-01",
      "france-02",
      "germany-01",
      "england-01",
    ]);
  });

  it("Фильтрует картины по выбранной стране", () => {
    catalog.setCategory("france");
    const result = catalog.getFilteredPaintings();

    expect(result).toHaveLength(2);
    expect(result.every((item) => item.country === "france")).toBe(true);
  });

  it("Находит картины по части названия без учёта регистра и лишних пробелов", () => {
    catalog.setSearch(" аМуРа ");
    const result = catalog.getFilteredPaintings();

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("france-01");
  });

  it("Фильтрует по диапазону цен включительно (От и До)", () => {
    catalog.setPriceRange(14500, 16000);
    const result = catalog.getFilteredPaintings();

    expect(result).toHaveLength(2);
    expect(result.map((item) => item.id)).toEqual(["france-01", "germany-01"]);
  });

  it("Применяет только одну границу цены, если вторая равна null", () => {
    catalog.setPriceRange(18000, null);
    expect(catalog.getFilteredPaintings().map((item) => item.id)).toEqual(["france-02"]);

    catalog.setPriceRange(null, 13000);
    expect(catalog.getFilteredPaintings().map((item) => item.id)).toEqual(["england-01"]);
  });

  it("Сортирует результат по возрастанию и убыванию цены", () => {
    catalog.setSort("price-asc");
    expect(catalog.getFilteredPaintings().map((item) => item.price)).toEqual([
      12500, 14500, 16000, 20000,
    ]);

    catalog.setSort("price-desc");
    expect(catalog.getFilteredPaintings().map((item) => item.price)).toEqual([
      20000, 16000, 14500, 12500,
    ]);
  });

  it("Комбинирует категорию, цену и сортировку одновременно", () => {
    catalog.setCategory("france");
    catalog.setPriceRange(10000, 25000);
    catalog.setSort("price-desc");

    const result = catalog.getFilteredPaintings();
    expect(result.map((item) => item.id)).toEqual(["france-02", "france-01"]);
  });

  it("Возвращает пустой массив, если совпадений нет, и восстанавливает список после сброса", () => {
    catalog.setSearch("Несуществующая картина");
    expect(catalog.getFilteredPaintings()).toEqual([]);

    catalog.resetFilters();
    expect(catalog.getFilteredPaintings()).toHaveLength(4);
  });
});
