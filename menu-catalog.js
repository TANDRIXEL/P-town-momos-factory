(() => {
  const photoDishes = [
    { name: 'Veg Steamed Momos', price: 80, category: 'Steamed', vegetarian: true, description: 'Cabbage, carrot and spring onion, steamed.', src: 'assets/dishes/VEG-STEAM-MOMOS-80-.jpeg', alt: 'Vegetable steamed momos with red chutney and mayo dip' },
    { name: 'Chicken Steamed Momos', price: 90, category: 'Steamed', vegetarian: false, description: 'Juicy minced chicken with ginger and garlic, steamed.', src: 'assets/dishes/CHICKEN-STEAM-MOMOS-90-.jpeg', alt: 'Chicken steamed momos with red chutney and mayo dip' },
    { name: 'Chicken Fried Momos', price: 100, category: 'Fried', vegetarian: false, description: 'Crisp outside, juicy chicken inside.', src: 'assets/dishes/CHICKEN-FRY-MOMOS-100-.jpeg', alt: 'Chicken fried momos with red chutney and mayo dip' },
    { name: 'Chicken Kurkure Momos', aliases: ['Chicken Kukure Momos'], price: 140, category: 'Kurkure', vegetarian: false, description: 'Crunchy coated chicken momos, golden fried.', src: 'assets/dishes/CHICKEN-KURKURE-MOMOS-140-.jpeg', alt: 'Chicken kurkure momos with red chutney and mayo dip' },
    { name: 'Chicken Szechuan Momos', price: 150, category: 'Szechuan', vegetarian: false, description: 'Chicken momos tossed in spicy Szechuan sauce.', src: 'assets/dishes/CHICKEN-SZECHUAN-MOMOS-150-.jpeg', alt: 'Chicken Szechuan momos with red chutney and mayo dip' },
    { name: 'Veg Fried Momos', price: 90, category: 'Fried', vegetarian: true, description: 'Golden fried vegetable momos, crisp and hot.', src: 'assets/dishes/VEG-FRY-MOMOS-90-.jpeg', alt: 'Vegetable fried momos with red chutney and mayo dip' },
    { name: 'Veg Kukure Momos', aliases: ['Veg Kurkure Momos'], price: 130, category: 'Kurkure', vegetarian: true, description: 'Crunchy coated veg momos with a satisfying bite.', src: 'assets/dishes/VEG-KUKURE-MOMOS-130-.jpeg', alt: 'Vegetable kukure momos with red chutney and mayo dip' },
    { name: 'Veg Chatpata Momos', price: 120, category: 'Chatpata', vegetarian: true, description: 'Tangy, spicy veg momos tossed in chatpata masala.', src: 'assets/dishes/VEG-CHATPATA-MOMOS-120-.jpeg', alt: 'Vegetable chatpata momos with red chutney and mayo dip' },
    { name: 'Veg Szechuan Momos', aliases: ['Schezwan Fried Momos', 'Veg Schezwan Momos'], price: 140, category: 'Szechuan', vegetarian: true, description: 'Veg momos tossed in bold Szechuan sauce.', src: 'assets/dishes/VEG-SZECHUAN-MOMOS-140-.jpeg', alt: 'Vegetable Szechuan momos with red chutney and mayo dip' },
    { name: 'Veg Malai Momos', price: 150, category: 'Malai', vegetarian: true, description: 'Creamy malai-coated veg momos, rich and mild.', src: 'assets/dishes/VEG-MALAI-MOMOS-150-.jpeg', alt: 'Vegetable malai momos with red chutney and mayo dip' },
    { name: 'Paneer Steamed Momos', aliases: ['Paneer Momos'], price: 100, category: 'Steamed', vegetarian: true, description: 'Soft paneer with herbs and pepper, steamed.', src: 'assets/dishes/PANEER-STEAM-MOMOS-100-.jpeg', alt: 'Paneer steamed momos with red chutney and mayo dip' },
    { name: 'Paneer Fried Momos', price: 110, category: 'Fried', vegetarian: true, description: 'Crisp fried paneer momos with a soft filling.', src: 'assets/dishes/PANEER-FRY-MOMOS-110-.jpeg', alt: 'Paneer fried momos with red chutney and mayo dip' },
    { name: 'Paneer Chatpata Momos', price: 130, category: 'Chatpata', vegetarian: true, description: 'Paneer momos tossed in tangy chatpata masala.', src: 'assets/dishes/PANEER-CHATPATA-MOMOS.jpeg', alt: 'Paneer chatpata momos with red chutney and mayo dip' },
  ];

  const normalizeName = (name) => String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const photosByName = new Map();

  photoDishes.forEach((dish) => {
    [dish.name, ...(dish.aliases || [])].forEach((name) => photosByName.set(normalizeName(name), dish));
  });

  function toLocalItem(dish, index) {
    return {
      id: `local-${index + 1}`,
      name: dish.name,
      description: dish.description || '',
      price: dish.price,
      category: dish.category || 'Momos',
      vegetarian: dish.vegetarian === true,
      sort: index + 1,
      available: true,
      photo: { src: dish.src, alt: dish.alt },
    };
  }

  function merge(serverItems) {
    const localItems = photoDishes.map(toLocalItem);

    if (!Array.isArray(serverItems) || !serverItems.length) return localItems;

    const matchedPhotoSrcs = new Set();
    const merged = serverItems.map((item) => {
      const photo = photosByName.get(normalizeName(item.name));
      if (!photo) return { ...item };
      matchedPhotoSrcs.add(photo.src);
      return { ...item, photo: { src: photo.src, alt: photo.alt }, description: item.description || photo.description || '' };
    });

    localItems.forEach((item) => {
      if (!matchedPhotoSrcs.has(item.photo.src)) merged.push(item);
    });

    return merged;
  }

  window.PTownMenuCatalog = Object.freeze({ merge });
})();
