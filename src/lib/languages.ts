export const languages = ['en', 'zh'] as const;
export type Language = (typeof languages)[number];

/** The language as browsers and screen readers know it. */
export const languageTags: Record<Language, string> = { en: 'en', zh: 'zh-Hans' };

/** English pages are at the top, all others under their language. */
export const pathOf = (language: Language, page: string) => (language === 'en' ? page : `/${language}${page}`);

/** The page without its language: the reverse of `pathOf`. */
export const pageOf = (path: string) => {
  const language = languages.find((language) => language !== 'en' && path.startsWith(`/${language}/`));
  return language ? path.slice(language.length + 1) : path;
};

/** The language of a page as the `[...lang]` part of its address. */
export const langParam = (language: Language) => (language === 'en' ? undefined : language);

export const supportAddress = 'support@mynewwish.com';

/** All words of the site that don't belong to one app. */
export const words = {
  en: {
    home: 'MyNewWish apps',
    homeText: 'Apps for your phone, made by MyNewWish.',
    allApps: 'All apps',
    appStore: 'App Store',
    googlePlay: 'Google Play',
    web: 'Open in the browser',
    itch: 'itch.io',
    getIt: 'Get the app',
    soonApple: 'Coming soon to the App Store',
    soonGoogle: 'Coming soon to Google Play',
    soonBoth: 'Coming soon to the App Store and Google Play',
    soon: 'Coming soon',
    pictures: 'Screenshots',
    privacy: 'Privacy policy',
    support: 'Help and contact',
    contact: 'Contact',
    writeUs: 'Your question isn’t here? Write to us:',
    privacyQuestions: 'This app is made by MyNewWish. If you have a question about your privacy, write to us:',
    journal: 'About MyNewWish',
    source: 'Source code of this site',
  },
  zh: {
    home: 'MyNewWish 应用',
    homeText: 'MyNewWish 制作的手机应用。',
    allApps: '所有应用',
    appStore: 'App Store',
    googlePlay: 'Google Play',
    web: '在浏览器中打开',
    itch: 'itch.io',
    getIt: '获取应用',
    soonApple: '即将登陆 App Store',
    soonGoogle: '即将登陆 Google Play',
    soonBoth: '即将登陆 App Store 和 Google Play',
    soon: '即将推出',
    pictures: '屏幕截图',
    privacy: '隐私政策',
    support: '帮助与联系',
    contact: '联系我们',
    writeUs: '没有找到答案？请写信给我们：',
    privacyQuestions: '本应用由 MyNewWish 制作。如有隐私方面的问题，请写信给我们：',
    journal: '关于 MyNewWish',
    source: '本网站的源代码',
  },
} satisfies Record<Language, Record<string, string>>;
