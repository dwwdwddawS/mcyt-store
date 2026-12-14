const storeConfig = {
  name: "MCYT.store",
  tgChannel: "https://t.me",
  supportLink: "https://t.me",
  instructionText: "Выберите понравившиеся товары, добавьте их в корзину, укажите ваш @username в Telegram и отправьте заявку. Автор или менеджер свяжется с вами в личных сообщениях для уточнения доставки и оплаты."
};

const authors = [
  {
    id: "frizz",
    name: "Фризз",
    avatar: "images/Фризз.jpg",
    tg: "https://t.me",
    bio: "Художник по фандому Dream SMP."
  },
  {
    id: "misa",
    name: "Миса",
    avatar: "images/Миса.jpg",
    tg: "https://t.me",
    bio: "Художник по фандому Unstable SMP."
  },
  {
    id: "grin",
    name: "Грин",
    avatar: "images/Грин.jpg",
    tg: "https://t.me",
    bio: "Художник по фандому Dream SMP."
  },
  {
    id: "kofevarka",
    name: "Кофеварка",
    avatar: "images/Кофеварка.jpg",
    tg: "https://t.me",
    bio: "Художник по фандому Dream SMP."
  }
];

const products = [
  {
    id: 1,
    title: "Брелок БедБойХало",
    authorId: "frizz",
    fandom: "ДримСМП",
    category: "Брелок",
    material: "Акрил",
    price: 750,
    status: "Предзаказ",
    image: "images/BadBoyHalo.jpg",
    description: "Размер брелока идет стандартный — 7,5см. Печать идет внутри материала, что делает качественнее и прочнее. Крепление — золотая звезда."
  },
  {
    id: 2,
    title: "Брелок Сквиддо",
    authorId: "misa",
    fandom: "АнстейблСМП",
    category: "Брелок",
    material: "Акрил звездный",
    price: 750,
    status: "Предзаказ",
    image: "images/Сквиддо.jpg",
    description: "Размер брелока идет стандартный — 7,5см. Печать идет внутри материала, что делает качественнее и прочнее. Крепление — золотая звезда."
  },
  {
    id: 3,
    title: "Брелок Енот Томми",
    authorId: "grin",
    fandom: "ДримСМП",
    category: "Брелок",
    material: "Акрил",
    price: 500,
    status: "Предзаказ",
    image: "images/Енот.jpg",
    description: "Размер брелока идет стандартный — 5см. Печать идет внутри материала, что делает качественнее и прочнее. Крепление — золотая звезда."
  },
  {
    id: 4,
    title: "Значок ТвГерл Шлаттбуры",
    authorId: "kofevarka",
    fandom: "ДримСМП",
    category: "Значок",
    material: "Металл",
    price: 150,
    status: "Предзаказ",
    image: "images/ТВгЕР.jpg",
    description: "Размер 44мм, железное крепление. Покрыт сахарным покрытием, из-за чего имеет приятный вид на солнце."
  },
  {
    id: 5,
    title: "Брелок Таббо",
    authorId: "frizz",
    fandom: "ДримСМП",
    category: "Брелок",
    material: "Акрил",
    price: 750,
    status: "Предзаказ",
    image: "images/Таббо.jpg",
    description: "Размер брелока идет стандартный — 7,5см. Печать идет внутри материала, что делает качественнее и прочнее. Крепление — базовое."
  }
];
