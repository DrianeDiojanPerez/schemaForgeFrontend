import type { ErdDiagram, ErdEdge, ErdTableNode } from "@/features/erd/types/erd";

import { key, link, table } from "../lib/draw";

/**
 * The e-commerce diagram as drawn on the canvas from the same requirements
 * as `reference.sql`, without looking at the script: the catalogue across
 * the top, the customer down the left, the order in the middle with what
 * hangs off it to the right and below.
 */

const nodes: ErdTableNode[] = [
	table(
		1,
		"categories",
		{ x: 80, y: 80 },
		[
			key,
			{ name: "parent_id", format: "integer", isNullable: true },
			{ name: "name", format: "varchar", length: 80 },
			{ name: "slug", format: "varchar", length: 80, isUnique: true },
		],
		"A tree: a category without a parent is a top-level department",
	),
	table(2, "products", { x: 520, y: 80 }, [
		key,
		{ name: "category_id", format: "integer" },
		{ name: "sku", format: "varchar", length: 32, isUnique: true },
		{ name: "name", format: "varchar", length: 200 },
		{ name: "description", format: "text", isNullable: true },
		{ name: "price", format: "numeric", precision: 10, scale: 2 },
		{ name: "active", format: "boolean", defaultValue: "true" },
	]),
	table(3, "reviews", { x: 960, y: 80 }, [
		key,
		{ name: "product_id", format: "integer" },
		{ name: "customer_id", format: "integer" },
		{ name: "rating", format: "smallint" },
		{ name: "body", format: "text", isNullable: true },
		{ name: "written_at", format: "timestamptz", defaultValue: "now()" },
	]),
	table(4, "customers", { x: 80, y: 420 }, [
		key,
		{ name: "email", format: "varchar", length: 255, isUnique: true },
		{ name: "first_name", format: "varchar", length: 60 },
		{ name: "last_name", format: "varchar", length: 60 },
		{ name: "created_at", format: "timestamptz", defaultValue: "now()" },
	]),
	table(5, "orders", { x: 520, y: 460 }, [
		key,
		{ name: "customer_id", format: "integer" },
		{ name: "shipping_address_id", format: "integer" },
		{ name: "billing_address_id", format: "integer" },
		{ name: "coupon_id", format: "integer", isNullable: true },
		{ name: "status", format: "varchar", length: 20, defaultValue: "'pending'" },
		{ name: "placed_at", format: "timestamptz", defaultValue: "now()" },
	]),
	table(6, "coupons", { x: 960, y: 440 }, [
		key,
		{ name: "code", format: "varchar", length: 24, isUnique: true },
		{ name: "percent_off", format: "smallint" },
		{ name: "expires_on", format: "date", isNullable: true },
	]),
	table(7, "addresses", { x: 80, y: 740 }, [
		key,
		{ name: "customer_id", format: "integer" },
		{ name: "line1", format: "varchar", length: 120 },
		{ name: "line2", format: "varchar", length: 120, isNullable: true },
		{ name: "city", format: "varchar", length: 80 },
		{ name: "region", format: "varchar", length: 80 },
		{ name: "postal_code", format: "varchar", length: 16 },
		{ name: "country", format: "char", length: 2 },
	]),
	table(8, "order_items", { x: 520, y: 840 }, [
		key,
		{ name: "order_id", format: "integer" },
		{ name: "product_id", format: "integer" },
		{ name: "quantity", format: "integer" },
		{
			name: "unit_price",
			format: "numeric",
			precision: 10,
			scale: 2,
			description: "The price when the order was placed, not the current product price",
		},
	]),
	table(9, "payments", { x: 960, y: 700 }, [
		key,
		{ name: "order_id", format: "integer" },
		{ name: "amount", format: "numeric", precision: 10, scale: 2 },
		{ name: "method", format: "varchar", length: 20 },
		{ name: "paid_at", format: "timestamptz", isNullable: true },
	]),
	table(10, "shipments", { x: 960, y: 960 }, [
		key,
		{ name: "order_id", format: "integer" },
		{ name: "carrier", format: "varchar", length: 40 },
		{ name: "tracking_number", format: "varchar", length: 64, isNullable: true, isUnique: true },
		{ name: "shipped_at", format: "timestamptz", isNullable: true },
	]),
];

const edges: ErdEdge[] = [
	link(["categories", "id"], ["categories", "parent_id"]),
	link(["categories", "id"], ["products", "category_id"]),
	link(["products", "id"], ["reviews", "product_id"]),
	link(["customers", "id"], ["reviews", "customer_id"]),
	link(["customers", "id"], ["addresses", "customer_id"]),
	link(["customers", "id"], ["orders", "customer_id"]),
	link(["addresses", "id"], ["orders", "shipping_address_id"]),
	link(["addresses", "id"], ["orders", "billing_address_id"]),
	link(["coupons", "id"], ["orders", "coupon_id"]),
	link(["orders", "id"], ["order_items", "order_id"]),
	link(["products", "id"], ["order_items", "product_id"]),
	link(["orders", "id"], ["payments", "order_id"]),
	link(["orders", "id"], ["shipments", "order_id"]),
];

export const eCommerce: ErdDiagram = { nodes, edges };
