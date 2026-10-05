(() => {
  const photoDishes = [
    { id: 'photo-chicken-kurkure', name: 'Chicken Kurkure Momos', price: 140, category: 'Fried', vegetarian: false, src: 'assets/dishes/CHICKEN-KURKURE-MOMOS-140-.jpeg', alt: 'Chicken kurkure momos with red chutney and mayo dip' },
    { id: 'photo-chicken-szechuan', name: 'Chicken Szechuan Momos', price: 150, category: 'Fried', vegetarian: false, src: 'assets/dishes/CHICKEN-SZECHUAN-MOMOS-150-.jpeg', alt: 'Chicken Szechuan momos with red chutney and mayo dip' },
    { id: 'photo-veg-fry', name: 'Veg Fried Momos', price: 90, category: 'Fried', vegetarian: true, src: 'assets/dishes/VEG-FRY-MOMOS-90-.jpeg', alt: 'Vegetable fried momos with red chutney and mayo dip' },
    { id: 'photo-veg-kukure', name: 'Veg Kukure Momos', price: 130, category: 'Fried', vegetarian: true, src: 'assets/dishes/VEG-KUKURE-MOMOS-130-.jpeg', alt: 'Vegetable kukure momos with red chutney and mayo dip' },
    { id: 'photo-veg-chatpata', name: 'Veg Chatpata Momos', price: 120, category: 'Fried', vegetarian: true, src: 'assets/dishes/VEG-CHATPATA-MOMOS-120-.jpeg', alt: 'Vegetable chatpata momos with red chutney and mayo dip' },
    { id: 'photo-veg-szechuan', name: 'Veg Szechuan Momos', aliases: ['Schezwan Fried Momos'], price: 140, category: 'Fried', vegetarian: true, src: 'assets/dishes/VEG-SZECHUAN-MOMOS-140-.jpeg', alt: 'Vegetable Szechuan momos with red chutney and mayo dip' },
    { id: 'photo-veg-malai', name: 'Veg Malai Momos', price: 150, category: 'Fried', vegetarian: true, src: 'assets/dishes/VEG-MALAI-MOMOS-150-.jpeg', alt: 'Vegetable malai momos with red chutney and mayo dip' },
    { id: 'photo-paneer-steam', name: 'Paneer Steamed Momos', aliases: ['Paneer Momos'], price: 100, category: 'Steamed', vegetarian: true, src: 'assets/dishes/PANEER-STEAM-MOMOS-100-.jpeg', alt: 'Paneer steamed momos with red chutney and mayo dip' },
    { id: 'photo-paneer-fry', name: 'Paneer Fried Momos', price: 110, category: 'Fried', vegetarian: true, src: 'assets/dishes/PANEER-FRY-MOMOS-110-.jpeg', alt: 'Paneer fried momos with red chutney and mayo dip' },
    { id: 'photo-paneer-chatpata', name: 'Paneer Chatpata Momos', price: 140, category: 'Fried', vegetarian: true, src: 'assets/dishes/PANEER-CHATPATA-MOMOS.jpeg', alt: 'Paneer chatpata momos with red chutney and mayo dip' },
    { id: 'photo-chicken-fry', name: 'Chicken Fried Momos', price: 100, category: 'Fried', vegetarian: false, src: 'assets/dishes/CHICKEN-FRY-MOMOS-100-.jpeg', alt: 'Chicken fried momos with red chutney and mayo dip' },
    { id: 'photo-chicken-steam', name: 'Chicken Steamed Momos', price: 90, category: 'Steamed', vegetarian: false, src: 'assets/dishes/CHICKEN-STEAM-MOMOS-90-.jpeg', alt: 'Chicken steamed momos with red chutney and mayo dip' },
  ];

  const normalizeName = (name) => String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  function merge(serverItems) {
    const remaining = Array.isArray(serverItems) ? [...serverItems] : [];
    const photoItems = photoDishes.filter((dish) => Number.isFinite(dish.price)).map((dish) => {
      const names = new Set([dish.name, ...(dish.aliases || [])].map(normalizeName));
      const matchIndex = remaining.findIndex((item) => names.has(normalizeName(item.name)));
      const matchedItem = matchIndex === -1 ? null : remaining.splice(matchIndex, 1)[0];
      const { aliases, ...catalogItem } = dish;
      return {
        ...matchedItem,
        ...catalogItem,
        id: matchedItem ? matchedItem.id : dish.id,
        description: matchedItem ? matchedItem.description : '',
        photo: { src: dish.src, alt: dish.alt },
      };
    });
    return [...photoItems, ...remaining];
  }

  window.PTownMenuCatalog = Object.freeze({ merge });
})();
