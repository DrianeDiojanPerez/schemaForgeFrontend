import { runStudy } from "../lib/study";
import { courseRegistration } from "./diagram";

runStudy({
	number: 1,
	slug: "course-registration",
	title: "Course registration",
	diagram: courseRegistration,
	untyped: ["courses", "title"],
	seeds: ({ stored, entity, column, edit }) => [
		[
			"students loses its primary key",
			"SF-KEY-MISSING",
			edit("students", "id", { primaryKey: false }),
		],
		[
			"sections.course_id points at a table that is not there",
			"SF-FK-INVALID",
			edit("sections", "course_id", { foreignKey: { entityId: "gone", attributeId: "gone" } }),
		],
		[
			"enrollments.student_id becomes varchar while students.id stays integer",
			"SF-TYPE-MISMATCH",
			edit("enrollments", "student_id", { dataType: { kind: "VARCHAR", length: 20 } }),
		],
		[
			"courses gets a second column named title",
			"SF-DUP-ATTRIBUTE",
			{
				...stored,
				entities: stored.entities.map((item) =>
					item.name === "courses"
						? {
								...item,
								attributes: [...item.attributes, { ...column("courses", "title"), id: "dup" }],
							}
						: item,
				),
			},
		],
		[
			"a second table named rooms",
			"SF-DUP-ENTITY",
			{ ...stored, entities: [...stored.entities, { ...entity("rooms"), id: "rooms-2" }] },
		],
		[
			"instructors.department_id points at departments.name, which is no key",
			"SF-FK-NOT-A-KEY",
			edit("instructors", "department_id", {
				foreignKey: {
					entityId: entity("departments").id,
					attributeId: column("departments", "name").id,
				},
			}),
		],
		[
			"a line from rooms to terms with no foreign key under it",
			"SF-REL-NO-FK",
			{
				...stored,
				relationships: [
					...stored.relationships,
					{
						id: "rooms-terms",
						name: "",
						description: "",
						fromEntityId: entity("rooms").id,
						fromAttributeId: column("rooms", "id").id,
						toEntityId: entity("terms").id,
						toAttributeId: column("terms", "code").id,
						cardinality: "ONE_TO_MANY",
					},
				],
			},
		],
		[
			"terms loses its name",
			"SF-NAME-EMPTY",
			{
				...stored,
				entities: stored.entities.map((item) =>
					item.name === "terms" ? { ...item, name: "" } : item,
				),
			},
		],
		[
			"departments gains a required head_id pointing back at instructors",
			"SF-DEP-CYCLE",
			{
				...stored,
				entities: stored.entities.map((item) =>
					item.name === "departments"
						? {
								...item,
								attributes: [
									...item.attributes,
									{
										id: "departments-head_id",
										name: "head_id",
										description: "",
										dataType: { kind: "INTEGER" },
										nullable: false,
										primaryKey: false,
										unique: false,
										foreignKey: {
											entityId: entity("instructors").id,
											attributeId: column("instructors", "id").id,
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
