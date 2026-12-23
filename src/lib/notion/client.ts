import { Client } from '@notionhq/client';
import { compactNotionId } from '@/lib/utils';

const dataSourceIdCache = new Map<string, string>();

export function clearDataSourceIdCache() {
  dataSourceIdCache.clear();
}

export function getNotionClient(): Client | null {
  const token = process.env.NOTION_TOKEN?.trim();
  if (!token) return null;
  return new Client({ auth: token });
}

interface NotionDbLike {
  data_sources?: Array<{ id: string }>;
}

interface NotionErrorLike {
  code?: string;
  status?: number;
}

export async function resolveDataSourceId(
  client: Client,
  databaseOrDataSourceId: string
): Promise<string> {
  const cacheKey = compactNotionId(databaseOrDataSourceId);
  const cached = dataSourceIdCache.get(cacheKey);
  if (cached) return cached;

  try {
    const db = (await client.databases.retrieve({
      database_id: databaseOrDataSourceId,
    })) as NotionDbLike;
    const firstSourceId = db?.data_sources?.[0]?.id;
    const resolved = firstSourceId || databaseOrDataSourceId;
    dataSourceIdCache.set(cacheKey, resolved);
    return resolved;
  } catch (err) {
    const e = err as NotionErrorLike;
    if (e?.status === 404 || e?.code === 'object_not_found') {
      dataSourceIdCache.set(cacheKey, databaseOrDataSourceId);
      return databaseOrDataSourceId;
    }
    throw err;
  }
}

export interface QueryNotionOptions {
  filter?: Record<string, unknown>;
  sorts?: Array<Record<string, unknown>>;
  pageSize?: number;
  maxPages?: number;
}

export async function queryNotionDatabase(
  client: Client,
  databaseOrDataSourceId: string,
  options: QueryNotionOptions = {}
): Promise<Array<Record<string, unknown>>> {
  const { filter, sorts, pageSize = 100, maxPages = 5 } = options;
  const dataSourceId = await resolveDataSourceId(client, databaseOrDataSourceId);

  const results: Array<Record<string, unknown>> = [];
  let cursor: string | undefined;
  let pagesFetched = 0;

  while (pagesFetched < maxPages) {
    pagesFetched += 1;

    const queryFn = client.dataSources?.query;
    const response = queryFn
      ? await queryFn({
          data_source_id: dataSourceId,
          ...(filter ? { filter: filter as never } : {}),
          ...(sorts ? { sorts: sorts as never } : {}),
          page_size: pageSize,
          ...(cursor ? { start_cursor: cursor } : {}),
        })
      : await (
          client.databases as unknown as {
            query: (args: Record<string, unknown>) => Promise<{
              results: Array<Record<string, unknown>>;
              has_more?: boolean;
              next_cursor?: string | null;
            }>;
          }
        ).query({
          database_id: databaseOrDataSourceId,
          ...(filter ? { filter } : {}),
          ...(sorts ? { sorts } : {}),
          page_size: pageSize,
          ...(cursor ? { start_cursor: cursor } : {}),
        });

    if (Array.isArray(response.results)) {
      for (const item of response.results) {
        if (item && typeof item === 'object') {
          results.push(item as unknown as Record<string, unknown>);
        }
      }
    }

    if (!response.has_more || !response.next_cursor) break;
    cursor = response.next_cursor;
  }

  return results;
}
