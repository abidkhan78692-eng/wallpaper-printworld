// types/product.ts

// ---------- Product Images ----------
export interface ProductImage {
  url: string;
  preference: number;
}

// ---------- Single Choice ----------
export interface SingleChoiceOption {
  label: string;
  price: number;
}

// ---------- Nested Choice Types ----------
export interface NestedSubOption {
  label: string;
  price: number;
}

export interface NestedChoiceOption {
  label: string;
  subOptions: NestedSubOption[];
}

// ---------- Additional Input (inside input_details) ----------
export interface AdditionalInput {
  image: boolean;
  desc: boolean;
  text: boolean;
}

// ---------- Input Details (Unified) ----------
export type InputDetailsValue =
  | string[]                 // choice, dropdown, etc.
  | SingleChoiceOption[]     // single_choice
  | NestedChoiceOption[]     // nested_choice
  | ["width", "height"]      // width_height
  | ["image", "description"] // image_description
  | "text";                  // normal input

export interface InputDetails {
  input_type:
    | "choice"
    | "dropdown"
    | "width_height"
    | "single_choice"
    | "nested_choice"
    | "normal"
    | "image_description"
    | "simple";

  input_details: InputDetailsValue;

  // ⭐ ADDITIONAL INPUT NOW INSIDE input_details OBJECT
  additional_input?: AdditionalInput | null;
}

// ---------- Product ----------
export interface Product {
  product_id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  gst: string;
  moq?: number | null;
  discount?: number; // Discount rate as decimal (e.g., 0.20 for 20%)
  images: ProductImage[];

  // ⭐ input_details now includes additional_input inside it
  input_details?: InputDetails | null;
}

// ---------- Category ----------
export interface Category {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  image_url: string;
  display_order: number;
  is_active: boolean;
}
