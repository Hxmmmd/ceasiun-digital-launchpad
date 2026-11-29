export type QueryOperator =
  | "eq" | "neq" | "gt" | "gte" | "lt" | "lte" | "is" | "in"
  | "like" | "ilike" | "contains" | "overlaps";

export interface QueryFilter {
  column: string;
  operator: QueryOperator;
  value: unknown;
  negate?: boolean;
}

export interface QueryOrder {
  column: string;
  ascending: boolean;
  nullsFirst?: boolean;
}

export interface PrismaQueryRequest {
  table: string;
  action: "select" | "insert" | "upsert" | "update" | "delete";
  select?: string;
  values?: Record<string, unknown> | Record<string, unknown>[];
  filters: QueryFilter[];
  orders: QueryOrder[];
  limit?: number;
  range?: [number, number];
  count?: "exact" | "planned" | "estimated";
  head?: boolean;
  single?: "single" | "maybeSingle";
  onConflict?: string;
  ignoreDuplicates?: boolean;
}

export interface SupabaseStyleResult<T = unknown> {
  data: T | null;
  error: { message: string; code?: string } | null;
  count?: number | null;
}

type QueryExecutor = (request: PrismaQueryRequest) => Promise<SupabaseStyleResult>;

export class PrismaQueryBuilder implements PromiseLike<SupabaseStyleResult> {
  private request: PrismaQueryRequest;
  private shouldThrow = false;

  constructor(table: string, private readonly executeQuery: QueryExecutor) {
    this.request = {
      table,
      action: "select",
      filters: [],
      orders: [],
    };
  }

  select(columns = "*", options?: { count?: "exact" | "planned" | "estimated"; head?: boolean }) {
    if (this.request.action === "select") this.request.action = "select";
    this.request.select = columns;
    if (options?.count) this.request.count = options.count;
    if (options?.head) this.request.head = true;
    return this;
  }

  insert(values: Record<string, unknown> | Record<string, unknown>[]) {
    this.request.action = "insert";
    this.request.values = values;
    return this;
  }

  upsert(values: Record<string, unknown> | Record<string, unknown>[], options?: { onConflict?: string; ignoreDuplicates?: boolean }) {
    this.request.action = "upsert";
    this.request.values = values;
    this.request.onConflict = options?.onConflict;
    this.request.ignoreDuplicates = options?.ignoreDuplicates;
    return this;
  }

  update(values: Record<string, unknown>) {
    this.request.action = "update";
    this.request.values = values;
    return this;
  }

  delete() {
    this.request.action = "delete";
    return this;
  }

  eq(column: string, value: unknown) { return this.addFilter(column, "eq", value); }
  neq(column: string, value: unknown) { return this.addFilter(column, "neq", value); }
  gt(column: string, value: unknown) { return this.addFilter(column, "gt", value); }
  gte(column: string, value: unknown) { return this.addFilter(column, "gte", value); }
  lt(column: string, value: unknown) { return this.addFilter(column, "lt", value); }
  lte(column: string, value: unknown) { return this.addFilter(column, "lte", value); }
  is(column: string, value: unknown) { return this.addFilter(column, "is", value); }
  in(column: string, value: unknown[]) { return this.addFilter(column, "in", value); }
  like(column: string, value: unknown) { return this.addFilter(column, "like", value); }
  ilike(column: string, value: unknown) { return this.addFilter(column, "ilike", value); }
  contains(column: string, value: unknown) { return this.addFilter(column, "contains", value); }
  overlaps(column: string, value: unknown) { return this.addFilter(column, "overlaps", value); }

  filter(column: string, operator: QueryOperator, value: unknown) {
    return this.addFilter(column, operator, value);
  }

  not(column: string, operator: QueryOperator, value: unknown) {
    this.request.filters.push({ column, operator, value, negate: true });
    return this;
  }

  match(values: Record<string, unknown>) {
    for (const [column, value] of Object.entries(values)) this.eq(column, value);
    return this;
  }

  or(expression: string) {
    // The Prisma executor parses the PostgREST-compatible expression so the
    // browser and server use the same filter semantics.
    this.request.filters.push({ column: "$or", operator: "eq", value: expression });
    return this;
  }

  order(column: string, options?: { ascending?: boolean; nullsFirst?: boolean }) {
    this.request.orders.push({
      column,
      ascending: options?.ascending !== false,
      nullsFirst: options?.nullsFirst,
    });
    return this;
  }

  limit(value: number) {
    this.request.limit = Math.max(0, Math.floor(value));
    return this;
  }

  range(from: number, to: number) {
    this.request.range = [Math.max(0, Math.floor(from)), Math.max(0, Math.floor(to))];
    return this;
  }

  single() { this.request.single = "single"; return this; }
  maybeSingle() { this.request.single = "maybeSingle"; return this; }
  throwOnError() { this.shouldThrow = true; return this; }

  private addFilter(column: string, operator: QueryOperator, value: unknown) {
    this.request.filters.push({ column, operator, value });
    return this;
  }

  private async run() {
    const result = await this.executeQuery(structuredClone(this.request));
    if (result.error && this.shouldThrow) {
      const error = new Error(result.error.message) as Error & { code?: string };
      error.code = result.error.code;
      throw error;
    }
    return result;
  }

  then<TResult1 = SupabaseStyleResult, TResult2 = never>(
    onfulfilled?: ((value: SupabaseStyleResult) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return this.run().then(onfulfilled, onrejected);
  }
}
