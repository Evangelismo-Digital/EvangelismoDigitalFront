/** The screen sizes every page is checked at (docs/testing.md#screen-testing). */
export const VIEWPORTS = [
  { name: 'small-mobile', width: 320, height: 568, mobile: true },
  { name: 'mobile', width: 375, height: 812, mobile: true },
  { name: 'large-mobile', width: 430, height: 932, mobile: true },
  { name: 'tablet-portrait', width: 768, height: 1024, mobile: true },
  { name: 'tablet-landscape', width: 1024, height: 768, mobile: true },
  { name: 'laptop', width: 1280, height: 800, mobile: false },
  { name: 'desktop', width: 1440, height: 900, mobile: false },
  { name: 'full-hd', width: 1920, height: 1080, mobile: false },
  { name: 'large-desktop', width: 2560, height: 1440, mobile: false },
] as const

export const BROWSERS = ['chromium', 'firefox', 'webkit'] as const
