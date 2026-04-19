import {
  createClient,
  type MicroCMSContentId,
  type MicroCMSDate,
  type MicroCMSImage,
} from 'microcms-js-sdk';

const serviceDomain = import.meta.env.MICROCMS_SERVICE_DOMAIN as string | undefined;
const apiKey = import.meta.env.MICROCMS_API_KEY as string | undefined;

const client =
  serviceDomain && apiKey ? createClient({ serviceDomain, apiKey }) : null;

// カテゴリ定義
export const CATEGORIES = {
  area: { slug: 'area', label: 'エリアガイド' },
  practical: { slug: 'practical', label: '旅の実用情報' },
  chinese: { slug: 'chinese', label: '中国語フレーズ' },
  travelogue: { slug: 'travelogue', label: '旅行記' },
  column: { slug: 'column', label: 'コラム' },
} as const;

export type CategorySlug = keyof typeof CATEGORIES;

export const categoryList = Object.values(CATEGORIES);

export interface Article extends MicroCMSContentId, MicroCMSDate {
  slug: string;
  title: string;
  date: string;
  category: CategorySlug[];
  excerpt: string;
  body: string;
  cover?: MicroCMSImage;
  featured?: boolean;
}

export interface SiteProfile {
  bio: string;
  authorName: string;
  email: string;
  links: { label: string; url: string }[];
}

export async function getArticles(category?: CategorySlug): Promise<Article[]> {
  if (!client) return [];
  try {
    const filters = category ? `category[contains]${category}` : undefined;
    const res = await client.getList<Article>({
      endpoint: 'articles',
      queries: { limit: 100, orders: '-date', filters },
    });
    return res.contents;
  } catch (e) {
    console.warn('[microcms] getArticles failed', e);
    return [];
  }
}

export async function getArticle(slug: string): Promise<Article | null> {
  if (!client) return null;
  try {
    const res = await client.getList<Article>({
      endpoint: 'articles',
      queries: { filters: `slug[equals]${slug}`, limit: 1 },
    });
    return res.contents[0] ?? null;
  } catch (e) {
    console.warn('[microcms] getArticle failed', e);
    return null;
  }
}

export async function getProfile(): Promise<SiteProfile | null> {
  if (!client) return null;
  try {
    return await client.getObject<SiteProfile>({ endpoint: 'profile' });
  } catch (e) {
    console.warn('[microcms] getProfile failed', e);
    return null;
  }
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}
