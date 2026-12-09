import { type SiteCard, siteConfig } from '@/content/site';

/**
 * The /zh home page: the same site in Hong Kong written Chinese (書面語). Only wording changes;
 * links, cards and layout come from siteConfig, so the two pages never drift apart.
 */

export const zhTitle = '梁焯輝 Eric Leung';
export const zhMetaTitle = '梁焯輝 Eric Leung｜香港 AI 產品經理';
export const zhDescription =
  '梁焯輝（Eric Leung），香港 AI 產品經理，把產品由構思帶到上線，由第一天起就把安全設計在內。';

export const zhProfile: typeof siteConfig.profile = {
  ...siteConfig.profile,
  name: '梁焯輝',
  chineseName: 'Eric Leung',
  role: 'AI 產品經理',
  location: '香港',
  bioHtml:
    '<p>我是香港的 AI 產品經理，把產品由構思帶到上線，由第一天起就把安全設計在內。</p><p>工作以外，我修習佛學，留意健康科技，喜歡動手玩智能家居和 ESP32，也常聽播客、看書。</p>',
  pillars: [
    {
      title: '從零到一',
      text: '把一個構思或需求變成上線的產品：判斷值不值得做、整理成計劃，再帶領推出。',
    },
    {
      title: '安全的 AI 設計',
      text: 'AI 功能推出之前，先問安全問題：會被怎樣濫用、資料會否外洩、提示注入，以及未經批准就自行行動的 AI 代理。',
    },
    {
      title: '帶領團隊',
      text: '排優先次序、懂得說不，與工程師和 AI 代理一起把產品推出。',
    },
  ],
  actions: [
    { label: 'English', href: '/' },
    { label: '網誌', href: '/zh/blog' },
  ],
};

export const zhFooterNotice = '本網站基於 OpenBio 修改，以 AGPL-3.0 授權發佈。';

/** Card wording by card id; anything not listed keeps its English text (names, handles, titles of shows and books). */
const CARD_TEXT: Record<
  string,
  {
    title?: string;
    description?: string;
    label?: string;
    heading?: string;
    buttonText?: string;
  }
> = {
  'unwire-launch-project': { description: '讓亞洲看見你的產品。' },
  'owleval-project': { description: '為防守方而設的 AI 網絡安全資訊。' },
  'hong-kong-map': { label: '香港' },
  'book-a-time': { title: '預約時間', description: '預約 30 分鐘，和我聊聊' },
  newsletter: {
    heading: '訂閱更新',
    description: '有新文章時以電郵通知你。',
    buttonText: '訂閱',
  },
  'weekly-podcasts': {
    title: '播客頻道',
    description: '我每星期都會收聽的節目。',
  },
  'youtube-channels': {
    title: 'YouTube 頻道',
    description: '我會持續追看的頻道。',
  },
  'things-i-like': {
    title: '我喜愛的',
    description: '我愛用的品牌、工具和產品。',
  },
  bookshelf: { title: '書架', description: '我一讀再讀、會推薦給朋友的書。' },
};

/** Project links matched by address, so cards re-created in /admin under new ids still translate. */
const LINK_TEXT: Record<string, { description: string }> = {
  'https://launch.unwire.hk': { description: '讓亞洲看見你的產品。' },
  'https://owleval.com': { description: '為防守方而設的 AI 網絡安全資訊。' },
};

export function zhCards(cards: SiteCard[]): SiteCard[] {
  return cards.map((card) => {
    const byHref =
      card.type === 'link'
        ? LINK_TEXT[card.href.replace(/\/$/, '')]
        : undefined;
    const text = CARD_TEXT[card.id] ?? byHref;
    return text ? ({ ...card, ...text } as SiteCard) : card;
  });
}
