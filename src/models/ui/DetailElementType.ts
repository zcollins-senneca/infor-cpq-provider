export const DetailElementType = {
  Page: 0,
  Screen: 1,
  ScreenOption: 2,
  DetailTitle: 3,
  OrderDetail: 4,
  PricingDetail: 5,
  DetailBreak: 6,
}

export type DetailElementType = (typeof DetailElementType)[keyof typeof DetailElementType];