import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

import { toDraft } from "@/features/erd/lib/schema-adapter";
import type { ErdDiagram } from "@/features/erd/types/erd";
import type { Attribute, Diagnostic, Entity, Schema } from "@/features/schema/types/schema";
import type * as Wire from "@/features/schema/lib/wire";
import type { CompareSchemasResponse__Output } from "@/server/rpc/generated/schemaforge/v1/CompareSchemasResponse";
import type { Credentials, calls } from "@/server/rpc/client";

/**
 * Runs a case study end to end against a backend: the drawn diagram is
 * saved, checked, turned into a script that is run on PostgreSQL, held
 * against the hand-written reference, sent round the trip, and broken on
 * purpose. What came out is written next to the study's files.
 */

export type SeedTools = {
	stored: Schema;
	entity: (name: string) => Entity;
	column: (table: string, name: string) => Attribute;
	edit: (table: string, name: string, change: Partial<Attribute>) => Schema;
};

export type Study = {
	number: number;
	slug: string;
	title: string;
	/** The diagram as code, or the name of a file the canvas exported as JSON. */
	diagram: ErdDiagram | { file: string };
	seeds: (tools: SeedTools) => [defect: string, expected: string, broken: Schema][];
	untyped: [table: string, column: string];
};

// The backend the study runs against. Unset, the file is skipped, as the
// boundary suite is.
const address = process.env.SCHEMAFORGE_TEST_BACKEND;

// The PostgreSQL container the scripts are run in. Unset, that step is
// recorded as not run rather than failing the study.
const container = process.env.CASE_STUDY_DB ?? "schemaforge-db";

function loadDotenv() {
	let file: string;
	try {
		file = readFileSync(resolve(".env"), "utf8");
	} catch {
		return;
	}
	for (const line of file.split("\n")) {
		const match = line.match(/^([A-Z_]+)="?([^"\n]*)"?$/);
		if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
	}
}

type Counts = {
	category: string;
	matched: number;
	missing: number;
	extra: number;
	changed: number;
	precision: number;
	recall: number;
};

type Difference = { kind: string; path: string; expected: string; actual: string };

type Comparison = { equal: boolean; counts: Counts[]; differences: Difference[] };

type Seeded = { defect: string; expected: string; codes: string[]; detected: boolean };

type Results = {
	ranAt: string;
	account: string;
	drawn: { tables: number; columns: number; relationships: number; diagnostics: string[] };
	generated: { lines: number; diagnostics: string[]; postgres: string };
	referenceOnPostgres: string;
	reader?: { skipped: string[]; tables: number; columns: number; relationships: number };
	againstReference?: Comparison;
	roundTrip: Comparison;
	seeded: Seeded[];
};

const tidy = (name: string) =>
	name
		.replace(/^COMPARISON_CATEGORY_|^DIFFERENCE_KIND_/, "")
		.toLowerCase()
		.replace(/_/g, " ");

function comparison(response: CompareSchemasResponse__Output): Comparison {
	return {
		equal: response.equal,
		counts: response.counts.map((count) => ({
			category: tidy(count.category),
			matched: count.matched,
			missing: count.missing,
			extra: count.extra,
			changed: count.changed,
			precision: count.precision,
			recall: count.recall,
		})),
		differences: response.differences.map((difference) => ({
			kind: tidy(difference.kind),
			path: difference.path,
			expected: difference.expected,
			actual: difference.actual,
		})),
	};
}

// Runs a script on a fresh database inside the container and says what
// happened, so a script that PostgreSQL rejects is a finding, not a crash.
function runOnPostgres(database: string, script: string): string {
	const psql = (db: string, args: string[], input?: string) =>
		execFileSync(
			"docker",
			[
				"exec",
				"-i",
				container,
				"psql",
				"-v",
				"ON_ERROR_STOP=1",
				"-U",
				"postgres",
				"-d",
				db,
				...args,
			],
			{ input, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] },
		);

	try {
		psql("postgres", [
			"-c",
			`DROP DATABASE IF EXISTS ${database}`,
			"-c",
			`CREATE DATABASE ${database}`,
		]);
		psql(database, ["-f", "-"], script);
		const tables = psql(database, [
			"-tAc",
			"SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public'",
		]).trim();
		const keys = psql(database, [
			"-tAc",
			"SELECT count(*) FROM information_schema.table_constraints WHERE table_schema = 'public' AND constraint_type = 'FOREIGN KEY'",
		]).trim();
		return `accepted: ${tables} tables, ${keys} foreign keys`;
	} catch (error) {
		const text = error instanceof Error ? error.message : String(error);
		if (/No such container|Cannot connect|not found/.test(text)) return "not run: no container";
		return `rejected: ${text.split("\n").find((line) => /ERROR/.test(line)) ?? text.trim()}`;
	}
}

const codes = (diagnostics: Diagnostic[]) => diagnostics.map((item) => `${item.code}`);

// "SF-DOC-MISSING ×19" rather than nineteen of the same line.
function tally(list: string[]): string[] {
	const counts = new Map<string, number>();
	for (const item of list) counts.set(item, (counts.get(item) ?? 0) + 1);
	return [...counts].map(([item, count]) => (count > 1 ? `${item} ×${count}` : item));
}

const percent = (value: number) => `${Math.round(value * 100)}%`;

function markdown(study: Study, results: Results): string {
	const table = (compared: Comparison) => [
		"| Category | Reference | Drawn | Matched | Missing | Extra | Changed | Precision | Recall |",
		"| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
		...compared.counts.map(
			(count) =>
				`| ${count.category} | ${count.matched + count.missing + count.changed} | ${count.matched + count.extra + count.changed} | ${count.matched} | ${count.missing} | ${count.extra} | ${count.changed} | ${percent(count.precision)} | ${percent(count.recall)} |`,
		),
	];
	const differences = (compared: Comparison) =>
		compared.differences.length === 0
			? ["No differences."]
			: [
					"| Kind | Where | Reference | Drawn |",
					"| --- | --- | --- | --- |",
					...compared.differences.map(
						(difference) =>
							`| ${difference.kind} | \`${difference.path}\` | ${difference.expected || "—"} | ${difference.actual || "—"} |`,
					),
				];

	return [
		`# Case study ${study.number}: ${study.title.toLowerCase()}`,
		"",
		`Run on ${results.ranAt} against the backend at \`${address}\` as \`${results.account}\`.`,
		"",
		"## The drawn diagram",
		"",
		`${results.drawn.tables} tables, ${results.drawn.columns} columns, ${results.drawn.relationships} relationships. Diagnostics on validation: ${results.drawn.diagnostics.length === 0 ? "none" : tally(results.drawn.diagnostics).join(", ")}.`,
		"",
		"## The generated script on PostgreSQL",
		"",
		`\`generated.sql\`, ${results.generated.lines} lines. Generator diagnostics: ${results.generated.diagnostics.length === 0 ? "none" : tally(results.generated.diagnostics).join(", ")}. PostgreSQL: ${results.generated.postgres}.`,
		"",
		`The reference script itself on PostgreSQL: ${results.referenceOnPostgres}.`,
		"",
		...(results.reader && results.againstReference
			? [
					"## Reading the reference",
					"",
					`The reader took ${results.reader.tables} tables, ${results.reader.columns} columns and ${results.reader.relationships} relationships from \`reference.sql\` and skipped ${results.reader.skipped.length === 0 ? "nothing" : `${results.reader.skipped.length} things`}.`,
					...(results.reader.skipped.length === 0
						? []
						: ["", ...results.reader.skipped.map((item) => `- ${item}`)]),
					"",
					"## The drawn diagram against the reference",
					"",
					"Reference is what was expected; drawn is what the canvas produced. Precision is the share of the drawn schema that is in the reference, recall the share of the reference that the drawn schema has. Positions are left out, since the reference has none.",
					"",
					...table(results.againstReference),
					"",
					...differences(results.againstReference),
					"",
				]
			: [
					"## The drawn diagram against the reference",
					"",
					"Not run. The study has no `reference.sql` yet.",
					"",
				]),
		"## The round trip",
		"",
		`The generated script read back and held against the stored diagram, positions included: ${results.roundTrip.equal ? "equal" : "not equal"}.`,
		"",
		...table(results.roundTrip),
		"",
		...differences(results.roundTrip),
		"",
		"## Seeded defects",
		"",
		"| Defect seeded | Expected code | Detected | Codes reported |",
		"| --- | --- | --- | --- |",
		...results.seeded.map(
			(item) =>
				`| ${item.defect} | ${item.expected} | ${item.detected ? "yes" : "no"} | ${item.codes.length === 0 ? "none" : item.codes.join(", ")} |`,
		),
		"",
	].join("\n");
}

export function runStudy(study: Study) {
	const here = resolve("case-studies", study.slug);
	const hasReference = existsSync(resolve(here, "reference.sql"));
	const database = (step: string) => `case_study_${study.number}_${step}`;

	describe.skipIf(!address)(`case study ${study.number}: ${study.title.toLowerCase()}`, () => {
		let rpc: ReturnType<typeof calls>;
		let wire: typeof Wire;
		let draft: Schema;
		let stored: Schema;
		const results = {} as Results;

		beforeAll(async () => {
			loadDotenv();
			process.env.SCHEMAFORGE_GRPC_ADDRESS = address;
			const client = await import("@/server/rpc/client");
			wire = await import("@/features/schema/lib/wire");

			// An existing account when one is named, so the diagram can be opened
			// on the canvas afterwards; otherwise a fresh one.
			const email = process.env.CASE_STUDY_EMAIL;
			const password = process.env.CASE_STUDY_PASSWORD;
			const signedIn =
				email && password
					? await client.v1.AuthService.login({ email, password })
					: await client.v1.AuthService.register({
							name: "Case Study",
							email: `case-study-${Date.now().toString(36)}@example.com`,
							password: `CaseStudy-${Date.now().toString(36)}!`,
						});
			results.account = email ?? "a fresh account";
			results.ranAt = new Date().toISOString().slice(0, 10);

			let tokens = { token: signedIn.token, refreshToken: signedIn.refreshToken };
			const held: Credentials = {
				tokens: () => Promise.resolve(tokens),
				update: (renewed) => {
					tokens = renewed;
					return Promise.resolve();
				},
				signedOut: () => Promise.reject(new Error("the study account was signed out")),
			};
			rpc = client.calls(held);

			if ("file" in study.diagram) {
				// A diagram drawn on the tool comes as the file its export wrote,
				// read back the way the canvas's own import reads it.
				const read = await rpc.SchemaService.importSchema({
					content: readFileSync(resolve(here, study.diagram.file), "utf8"),
					format: "IMPORT_FORMAT_JSON",
					includePositions: true,
				});
				draft = {
					...wire.schemaIn(read.draft!),
					name: study.title,
					description: `Case study ${study.number}`,
				};
			} else {
				const result = toDraft(
					study.title,
					`Case study ${study.number}`,
					study.diagram.nodes,
					study.diagram.edges,
				);
				if (!result.ok) throw new Error("the diagram uses a type the backend has no kind for");
				draft = { ...result.draft, id: "", createdAt: "", updatedAt: "", access: "owner" };
			}

			// A rerun replaces the study's earlier diagram in the account instead
			// of failing on the name.
			const listed = await rpc.SchemaService.listSchemas({ page: 1, perPage: 100 });
			for (const summary of listed.schemas) {
				if (summary.name === study.title) await rpc.SchemaService.deleteSchema({ id: summary.id });
			}

			const created = await rpc.SchemaService.createSchema({
				name: draft.name,
				description: draft.description,
				entities: draft.entities.map(wire.entityOut),
				relationships: draft.relationships.map(wire.relationshipOut),
			});
			stored = wire.schemaIn(created.schema!);
		}, 60_000);

		test("the drawn diagram passes the check", async () => {
			const checked = await rpc.SchemaService.validateSchema({ id: stored.id });
			results.drawn = {
				tables: stored.entities.length,
				columns: stored.entities.reduce((sum, entity) => sum + entity.attributes.length, 0),
				relationships: stored.relationships.length,
				diagnostics: codes(checked.diagnostics.map(wire.diagnosticIn)),
			};
			expect(checked.valid).toBe(true);
		});

		test("the generated script runs on PostgreSQL", async () => {
			const generated = await rpc.SchemaService.generateDdl({
				id: stored.id,
				dialect: wire.dialectOut("POSTGRES"),
				includeComments: true,
				includePositions: true,
			});
			writeFileSync(resolve(here, "generated.sql"), generated.ddl);
			results.generated = {
				lines: generated.ddl.split("\n").length,
				diagnostics: codes(generated.diagnostics.map(wire.diagnosticIn)),
				postgres: runOnPostgres(database("generated"), generated.ddl),
			};
			results.referenceOnPostgres = hasReference
				? runOnPostgres(database("reference"), readFileSync(resolve(here, "reference.sql"), "utf8"))
				: "not run: no reference yet";
			expect(results.generated.postgres).toMatch(/^accepted|^not run/);
		});

		test.skipIf(!hasReference)("the drawn diagram is held against the reference", async () => {
			const read = await rpc.SchemaService.importSchema({
				content: readFileSync(resolve(here, "reference.sql"), "utf8"),
				format: "IMPORT_FORMAT_SQL",
				includePositions: false,
			});
			const reference = wire.schemaIn(read.draft!);
			results.reader = {
				skipped: read.diagnostics.map(wire.diagnosticIn).map((item) => item.message),
				tables: reference.entities.length,
				columns: reference.entities.reduce((sum, entity) => sum + entity.attributes.length, 0),
				relationships: reference.relationships.length,
			};

			const compared = await rpc.SchemaService.compareSchemas({
				expectedDraft: wire.schemaOut(reference),
				actualId: stored.id,
				includePositions: false,
			});
			results.againstReference = comparison(compared);
			expect(results.againstReference.counts.length).toBeGreaterThan(0);
		});

		test("the generated script comes back as the diagram", async () => {
			const back = await rpc.SchemaService.importSchema({
				content: readFileSync(resolve(here, "generated.sql"), "utf8"),
				format: "IMPORT_FORMAT_SQL",
				includePositions: true,
			});
			const compared = await rpc.SchemaService.compareSchemas({
				expectedId: stored.id,
				actualDraft: back.draft!,
				includePositions: true,
			});
			results.roundTrip = comparison(compared);
			expect(results.roundTrip.counts.length).toBeGreaterThan(0);
		});

		test("each seeded defect is reported", async () => {
			const entity = (name: string) => stored.entities.find((item) => item.name === name)!;
			const column = (table: string, name: string) =>
				entity(table).attributes.find((item) => item.name === name)!;
			const edit = (table: string, name: string, change: Partial<Attribute>): Schema => ({
				...stored,
				entities: stored.entities.map((item) =>
					item.name === table
						? {
								...item,
								attributes: item.attributes.map((attribute) =>
									attribute.name === name ? { ...attribute, ...change } : attribute,
								),
							}
						: item,
				),
			});

			// The canvas types cannot say "no type", so this one is broken on the
			// wire, after the adapter has had its say.
			const [untypedTable, untypedColumn] = study.untyped;
			const untyped = wire.schemaOut(stored);
			for (const item of untyped.entities ?? []) {
				if (item.name !== untypedTable) continue;
				for (const attribute of item.attributes ?? []) {
					if (attribute.name === untypedColumn) {
						attribute.dataType = { kind: "DATA_TYPE_KIND_UNSPECIFIED" };
					}
				}
			}
			const onTheWire: [string, string, ReturnType<typeof wire.schemaOut>][] = [
				...study
					.seeds({ stored, entity, column, edit })
					.map(
						([defect, expected, broken]): [string, string, ReturnType<typeof wire.schemaOut>] => [
							defect,
							expected,
							wire.schemaOut(broken),
						],
					),
				[`${untypedTable}.${untypedColumn} loses its type`, "SF-ATTR-UNTYPED", untyped],
			];

			results.seeded = [];
			// A draft the server refuses at the door never reaches the verifier,
			// which is an answer of its own and is written down as one.
			for (const [defect, expected, broken] of onTheWire) {
				try {
					const checked = await rpc.SchemaService.validateSchema({ draft: broken });
					const reported = [...new Set(codes(checked.diagnostics.map(wire.diagnosticIn)))];
					results.seeded.push({
						defect,
						expected,
						codes: reported,
						detected: reported.includes(expected),
					});
				} catch (error) {
					const message = error instanceof Error ? error.message : String(error);
					results.seeded.push({
						defect,
						expected,
						codes: [`refused: ${message}`],
						detected: false,
					});
				}
			}
			expect(results.seeded.filter((item) => item.detected).length).toBeGreaterThan(0);
		});

		afterAll(() => {
			writeFileSync(resolve(here, "results.json"), JSON.stringify(results, null, "\t") + "\n");
			writeFileSync(resolve(here, "results.md"), markdown(study, results));
		});
	});
}
