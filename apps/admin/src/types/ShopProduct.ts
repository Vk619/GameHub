export type ShopProductCategory =
  | "Snack"
  | "Accessory";

export interface ShopProduct {
  id: number;

  name: string;

  category: ShopProductCategory;

  price: number;

  /*
    Later this can contain an uploaded
    product image URL.
  */
  imageUrl: string;

  /*
    Whether the product can currently
    be ordered.
  */
  available: boolean;

  /*
    Allows us to keep old products
    without permanently deleting them.
  */
  active: boolean;
}