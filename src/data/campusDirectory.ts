import type { FoodItem } from '../types/food';

const goodTaste = {
  name: 'Good Taste Restaurant, No. 8 Jalan SL 1/11',
  menu: 'https://www.foodpanda.my/restaurant/n6lu/good-taste-restaurant-sg-long/reviews',
  opens: 8 * 60, closes: 17 * 60,
};
const mixue = {
  name: 'MIXUE Sungai Long, No. 6 Jalan SL 1/2',
  menu: 'https://www.foodpanda.my/zh/restaurant/a7j3/mixue-sungai-long/reviews',
  opens: 10 * 60 + 30, closes: 22 * 60,
};
type Shop = typeof goodTaste & {
  status?: 'temporarily-closed' | 'permanently-closed';
  closedDays?: readonly string[];
  closedDates?: readonly string[];
};
const directory: { item: FoodItem; shop: Shop }[] = [];

function add(shop: Shop, item: Pick<FoodItem, 'id' | 'name' | 'category' | 'subcategory' | 'price' | 'emoji' | 'description' | 'soupOrDry' | 'carbsType'>) {
  directory.push({ shop, item: {
    ...item, locationName: shop.name, campusId: 'utar-sungai-long',
    spicyLevel: 0, dietary: [], popularityScore: 8, walkingMinutesFromCampus: 0,
  } });
}

add(goodTaste, { id: 'good-taste-plain-porridge', name: 'Plain Porridge', category: 'food',
  subcategory: 'Porridge', price: 8, emoji: '🥣', description: 'Plain rice porridge.', soupOrDry: 'gravy', carbsType: 'rice' });
add(goodTaste, { id: 'good-taste-wantan-noodles', name: 'Plain Wantan Noodles', category: 'food',
  subcategory: 'Noodles', price: 8, emoji: '🍜', description: 'The branch menu lists these as Noodle Only.', soupOrDry: 'dry', carbsType: 'noodles' });
add(mixue, { id: 'mixue-fresh-lemonade', name: 'Fresh Lemonade', category: 'drink',
  subcategory: 'Juice', price: 4, emoji: '🍋', description: 'Chilled lemonade.', soupOrDry: 'beverage' });
add(mixue, { id: 'mixue-pearl-milk-tea', name: 'Pearl Milk Tea', category: 'drink',
  subcategory: 'Milk Tea', price: 6, emoji: '🧋', description: 'Milk tea with tapioca pearls.', soupOrDry: 'beverage' });
add(mixue, { id: 'mixue-crispy-sundae', name: 'O-Crispy Sundae', category: 'dessert',
  subcategory: 'Ice Cream', price: 6, emoji: '🍨', description: 'Soft serve with cookie crumbs.', soupOrDry: 'snack' });
add(mixue, { id: 'mixue-mango-sundae', name: 'Super Mango Sundae', category: 'dessert',
  subcategory: 'Ice Cream', price: 6, emoji: '🥭', description: 'Soft serve with mango topping.', soupOrDry: 'snack' });

const malaysiaClock = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kuala_Lumpur', weekday: 'short', year: 'numeric', month: '2-digit',
  day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
export const menuReviewedOn = '2026-12-03';
const reviewBy = '2027-02-03';

export function availableCampusItems(now = new Date()): FoodItem[] {
  const parts = Object.fromEntries(malaysiaClock.formatToParts(now).map(part => [part.type, part.value]));
  const date = [parts.year, parts.month, parts.day].join('-');
  if (date >= reviewBy) return [];
  const minute = Number(parts.hour) * 60 + Number(parts.minute);
  const yesterday = Object.fromEntries(malaysiaClock.formatToParts(new Date(now.getTime() - 86400000))
    .map(part => [part.type, part.value]));
  return directory.filter(({ shop }) => {
    if (shop.status || shop.closedDates?.includes(date)) return false;
    const openToday = !shop.closedDays?.includes(parts.weekday);
    if (shop.closes > shop.opens) return openToday && minute >= shop.opens && minute < shop.closes;
    const previousDate = [yesterday.year, yesterday.month, yesterday.day].join('-');
    return (openToday && minute >= shop.opens) ||
      (minute < shop.closes && !shop.closedDays?.includes(yesterday.weekday) && !shop.closedDates?.includes(previousDate));
  }).map(({ item }) => item);
}

export function campusMenuSource(id: string) {
  return directory.find(({item}) => id === item.id)?.shop.menu;
}
