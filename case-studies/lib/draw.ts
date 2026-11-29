import type { ErdEdge, ErdTableNode, TableColumn } from "@/features/erd/types/erd";

/** The few strokes a case-study diagram is drawn with. */

export type ColumnSpec = Partial<TableColumn> & { name: string; format: string };

export function table(
	id: number,
	name: string,
	position: { x: number; y: number },
	columns: ColumnSpec[],
	description?: string,
): ErdTableNode {
	return {
		id: `table-${name}`,
		type: "table",
		position,
		data: {
			id,
			schema: "public",
			name,
			isForeign: false,
			description,
			columns: columns.map((column) => ({
				id: `${name}-${column.name}`,
				isPrimary: false,
				isNullable: false,
				isUnique: false,
				isIdentity: false,
				...column,
			})),
		},
	};
}

export const key: ColumnSpec = { name: "id", format: "integer", isPrimary: true, isUnique: true };

/** A line from the key it points at to the column that holds it. */
export function link(from: [string, string], to: [string, string]): ErdEdge {
	return {
		id: `e-${to[0]}-${to[1]}`,
		source: `table-${from[0]}`,
		sourceHandle: `${from[0]}-${from[1]}-right`,
		target: `table-${to[0]}`,
		targetHandle: `${to[0]}-${to[1]}-left`,
		type: "relationship",
		animated: true,
		data: { relationshipType: "one-to-many" },
	};
}
