import type { ErdDiagram, ErdEdge, ErdTableNode } from "@/features/erd/types/erd";

import { key, link, table } from "../lib/draw";

/**
 * The course-registration diagram as drawn on the canvas from the same
 * requirements as `reference.sql`, without looking at the script: one table
 * per noun, a surrogate key on each, the busiest table in the middle.
 */

const nodes: ErdTableNode[] = [
	table(
		1,
		"departments",
		{ x: 80, y: 80 },
		[
			key,
			{ name: "code", format: "varchar", length: 8, isUnique: true },
			{ name: "name", format: "varchar", length: 120 },
		],
		"Academic units that own courses and employ instructors",
	),
	table(2, "instructors", { x: 80, y: 360 }, [
		key,
		{ name: "department_id", format: "integer" },
		{ name: "first_name", format: "varchar", length: 60 },
		{ name: "last_name", format: "varchar", length: 60 },
		{ name: "email", format: "varchar", length: 255, isUnique: true },
	]),
	table(3, "courses", { x: 520, y: 80 }, [
		key,
		{ name: "department_id", format: "integer" },
		{ name: "code", format: "varchar", length: 12 },
		{ name: "title", format: "varchar", length: 200 },
		{ name: "credits", format: "numeric", precision: 3, scale: 1 },
		{ name: "description", format: "text", isNullable: true },
	]),
	table(4, "prerequisites", { x: 960, y: 80 }, [
		{ name: "course_id", format: "integer", isPrimary: true },
		{ name: "prerequisite_id", format: "integer", isPrimary: true },
	]),
	table(5, "terms", { x: 960, y: 360 }, [
		key,
		{ name: "code", format: "varchar", length: 12, isUnique: true },
		{ name: "starts_on", format: "date" },
		{ name: "ends_on", format: "date" },
	]),
	table(6, "sections", { x: 520, y: 420 }, [
		key,
		{ name: "course_id", format: "integer" },
		{ name: "term_id", format: "integer" },
		{ name: "instructor_id", format: "integer", isNullable: true },
		{ name: "room_id", format: "integer", isNullable: true },
		{ name: "section_number", format: "smallint" },
		{ name: "capacity", format: "smallint" },
	]),
	table(7, "rooms", { x: 960, y: 640 }, [
		key,
		{ name: "building", format: "varchar", length: 60 },
		{ name: "number", format: "varchar", length: 10 },
		{ name: "capacity", format: "smallint" },
	]),
	table(8, "students", { x: 80, y: 720 }, [
		key,
		{ name: "student_number", format: "char", length: 10, isUnique: true },
		{ name: "first_name", format: "varchar", length: 60 },
		{ name: "last_name", format: "varchar", length: 60 },
		{ name: "email", format: "varchar", length: 255, isUnique: true },
		{ name: "enrolled_on", format: "date", defaultValue: "CURRENT_DATE" },
	]),
	table(9, "enrollments", { x: 520, y: 800 }, [
		key,
		{ name: "section_id", format: "integer" },
		{ name: "student_id", format: "integer" },
		{ name: "enrolled_at", format: "timestamptz", defaultValue: "now()" },
		{
			name: "grade",
			format: "char",
			length: 2,
			isNullable: true,
			description: "Letter grade once the term closes; null while in progress",
		},
	]),
];

const edges: ErdEdge[] = [
	link(["departments", "id"], ["instructors", "department_id"]),
	link(["departments", "id"], ["courses", "department_id"]),
	link(["courses", "id"], ["prerequisites", "course_id"]),
	link(["courses", "id"], ["prerequisites", "prerequisite_id"]),
	link(["courses", "id"], ["sections", "course_id"]),
	link(["terms", "id"], ["sections", "term_id"]),
	link(["instructors", "id"], ["sections", "instructor_id"]),
	link(["rooms", "id"], ["sections", "room_id"]),
	link(["sections", "id"], ["enrollments", "section_id"]),
	link(["students", "id"], ["enrollments", "student_id"]),
];

export const courseRegistration: ErdDiagram = { nodes, edges };
