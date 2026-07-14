export const categories = [
  {
    id: 'suspects',
    label: 'Suspects',
    icon: 'person',
    items: ['Col. Mustard', 'Prof. Plum', 'Mr. Green', 'Mrs. Peacock', 'Miss Scarlet', 'Mrs. White'],
  },
  {
    id: 'weapons',
    label: 'Weapons',
    icon: 'weapon',
    items: ['Knife', 'Candlestick', 'Revolver', 'Rope', 'Lead Pipe', 'Wrench'],
  },
  {
    id: 'rooms',
    label: 'Rooms',
    icon: 'house',
    items: ['Hall', 'Lounge', 'Dining Room', 'Kitchen', 'Ballroom', 'Conservatory', 'Billiard Room', 'Library', 'Study'],
  },
]

export const allItems = categories.flatMap((category) =>
  category.items.map((name) => ({ id: `${category.id}:${name}`, name, category: category.id })),
)
