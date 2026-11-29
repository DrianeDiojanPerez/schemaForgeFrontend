import { runStudy } from "../lib/study";

runStudy({
	number: 3,
	slug: "speednet",
	title: "Online service form",
	diagram: { file: "diagram.json" },
	untyped: ["organization", "name"],
	seeds: ({ stored, entity, column, edit }) => [
		[
			"organization loses its primary key",
			"SF-KEY-MISSING",
			edit("organization", "id", { primaryKey: false }),
		],
		[
			"customer_request.status_id points at a table that is not there",
			"SF-FK-INVALID",
			edit("customer_request", "status_id", {
				foreignKey: { entityId: "gone", attributeId: "gone" },
			}),
		],
		[
			"customer_request.status_id becomes varchar while status.id stays integer",
			"SF-TYPE-MISMATCH",
			edit("customer_request", "status_id", { dataType: { kind: "VARCHAR", length: 20 } }),
		],
		[
			"organization gets a second column named name",
			"SF-DUP-ATTRIBUTE",
			{
				...stored,
				entities: stored.entities.map((item) =>
					item.name === "organization"
						? {
								...item,
								attributes: [...item.attributes, { ...column("organization", "name"), id: "dup" }],
							}
						: item,
				),
			},
		],
		[
			"a second table named status",
			"SF-DUP-ENTITY",
			{ ...stored, entities: [...stored.entities, { ...entity("status"), id: "status-2" }] },
		],
		[
			"customer_request.status_id points at status.name, which is no key",
			"SF-FK-NOT-A-KEY",
			edit("customer_request", "status_id", {
				foreignKey: {
					entityId: entity("status").id,
					attributeId: column("status", "name").id,
				},
			}),
		],
		[
			"a line from request_type to status with no foreign key under it",
			"SF-REL-NO-FK",
			{
				...stored,
				relationships: [
					...stored.relationships,
					{
						id: "request_type-status",
						name: "",
						description: "",
						fromEntityId: entity("request_type").id,
						fromAttributeId: column("request_type", "id").id,
						toEntityId: entity("status").id,
						toAttributeId: column("status", "name").id,
						cardinality: "ONE_TO_MANY",
					},
				],
			},
		],
		[
			"status loses its name",
			"SF-NAME-EMPTY",
			{
				...stored,
				entities: stored.entities.map((item) =>
					item.name === "status" ? { ...item, name: "" } : item,
				),
			},
		],
		[
			"user gains a required last_request_id pointing back at customer_request",
			"SF-DEP-CYCLE",
			{
				...stored,
				entities: stored.entities.map((item) =>
					item.name === "user"
						? {
								...item,
								attributes: [
									...item.attributes,
									{
										id: "user-last_request_id",
										name: "last_request_id",
										description: "",
										dataType: { kind: "INTEGER" },
										nullable: false,
										primaryKey: false,
										unique: false,
										foreignKey: {
											entityId: entity("customer_request").id,
											attributeId: column("customer_request", "id").id,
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
