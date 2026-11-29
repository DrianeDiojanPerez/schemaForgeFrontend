import { runStudy } from "../lib/study";
import { eCommerce } from "./diagram";

runStudy({
	number: 2,
	slug: "e-commerce",
	title: "E-commerce",
	diagram: eCommerce,
	untyped: ["products", "name"],
	seeds: ({ stored, entity, column, edit }) => [
		[
			"customers loses its primary key",
			"SF-KEY-MISSING",
			edit("customers", "id", { primaryKey: false }),
		],
		[
			"order_items.order_id points at a table that is not there",
			"SF-FK-INVALID",
			edit("order_items", "order_id", { foreignKey: { entityId: "gone", attributeId: "gone" } }),
		],
		[
			"reviews.customer_id becomes varchar while customers.id stays integer",
			"SF-TYPE-MISMATCH",
			edit("reviews", "customer_id", { dataType: { kind: "VARCHAR", length: 20 } }),
		],
		[
			"products gets a second column named name",
			"SF-DUP-ATTRIBUTE",
			{
				...stored,
				entities: stored.entities.map((item) =>
					item.name === "products"
						? {
								...item,
								attributes: [...item.attributes, { ...column("products", "name"), id: "dup" }],
							}
						: item,
				),
			},
		],
		[
			"a second table named coupons",
			"SF-DUP-ENTITY",
			{ ...stored, entities: [...stored.entities, { ...entity("coupons"), id: "coupons-2" }] },
		],
		[
			"products.category_id points at categories.name, which is no key",
			"SF-FK-NOT-A-KEY",
			edit("products", "category_id", {
				foreignKey: {
					entityId: entity("categories").id,
					attributeId: column("categories", "name").id,
				},
			}),
		],
		[
			"a line from coupons to shipments with no foreign key under it",
			"SF-REL-NO-FK",
			{
				...stored,
				relationships: [
					...stored.relationships,
					{
						id: "coupons-shipments",
						name: "",
						description: "",
						fromEntityId: entity("coupons").id,
						fromAttributeId: column("coupons", "id").id,
						toEntityId: entity("shipments").id,
						toAttributeId: column("shipments", "carrier").id,
						cardinality: "ONE_TO_MANY",
					},
				],
			},
		],
		[
			"coupons loses its name",
			"SF-NAME-EMPTY",
			{
				...stored,
				entities: stored.entities.map((item) =>
					item.name === "coupons" ? { ...item, name: "" } : item,
				),
			},
		],
		[
			"categories gains a required featured_product_id pointing back at products",
			"SF-DEP-CYCLE",
			{
				...stored,
				entities: stored.entities.map((item) =>
					item.name === "categories"
						? {
								...item,
								attributes: [
									...item.attributes,
									{
										id: "categories-featured_product_id",
										name: "featured_product_id",
										description: "",
										dataType: { kind: "INTEGER" },
										nullable: false,
										primaryKey: false,
										unique: false,
										foreignKey: {
											entityId: entity("products").id,
											attributeId: column("products", "id").id,
										},
									},
								],
							}
						: item,
				),
			},
		],
	],
});
