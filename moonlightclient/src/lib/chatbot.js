import chatbotData from "@/db/moonlight.products.json";

const COMPANY = chatbotData.company;
const PRODUCTS = chatbotData.products;

const CATEGORY_ALIASES = [
  {
    category: "Paper Plate Making Machine",
    aliases: ["paper plate", "plate making", "plate machine"],
  },
  {
    category: "Paper Plate Lamination Machine",
    aliases: ["lamination", "laminating", "slitting"],
  },
  {
    category: "Paper Cup Making Machine",
    aliases: ["paper cup", "cup making", "circle lid", "lid cutting"],
  },
  {
    category: "Dona Making Machine",
    aliases: ["dona", "dona making"],
  },
  {
    category: "Areca Leaf Plate Making Machine",
    aliases: ["areca", "leaf plate", "areca plate"],
  },
  {
    category: "Chappal Making Machine",
    aliases: ["chappal", "slipper", "slipper press"],
  },
];

const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

const hasAny = (text, words) => words.some((word) => text.includes(word));

function flattenValue(value) {
  if (Array.isArray(value)) {
    return value.flatMap(flattenValue);
  }

  if (value && typeof value === "object") {
    return Object.values(value).flatMap(flattenValue);
  }

  return value == null ? [] : [String(value)];
}

function productSearchText(product) {
  return normalize(
    [
      product.name,
      product.category,
      product.subCategory,
      product.machineType,
      product.sku,
      product.slug,
      product.description,
      product.metaDescription,
      product.metaKeywords,
      product.pageTitle,
      product.pricing,
      product.warranty,
      product.deliveryTime,
      product.availability,
      product.mainMarket,
      product.status,
      product.stock,
      product.isReturnable,
      ...flattenValue(product.tags),
      ...flattenValue(product.features),
      ...flattenValue(product.itemsProduced),
      ...flattenValue(product.specifications),
    ].join(" "),
  );
}

function scoreProduct(product, query) {
  const normalizedQuery = normalize(query);
  const searchable = productSearchText(product);
  const normalizedName = normalize(product.name);
  const queryWords = normalizedQuery
    .split(" ")
    .filter((word) => word.length > 1);

  if (normalizedName === normalizedQuery) return 1000;
  if (searchable.includes(normalizedQuery)) return 100;

  const matchedWords = queryWords.filter((word) => searchable.includes(word));
  return matchedWords.length === queryWords.length && queryWords.length > 0
    ? matchedWords.length
    : 0;
}

function findProductMatches(query, candidates = PRODUCTS) {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return [];

  return candidates
    .map((product) => ({
      product,
      score: scoreProduct(product, normalizedQuery),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);
}

function findExactProduct(query) {
  const normalizedQuery = normalize(query);
  const queryWords = normalizedQuery.split(" ").filter((word) => word.length > 1);

  return findProductMatches(normalizedQuery).find(({ product }) => {
    const normalizedName = normalize(product.name);
    return (
      normalizedName === normalizedQuery ||
      (queryWords.length >= 4 && normalizedName.includes(normalizedQuery))
    );
  })?.product;
}

function findCategory(query) {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return null;

  return (
    CATEGORY_ALIASES.find(({ aliases }) =>
      aliases.some(
        (alias) =>
          normalizedQuery === alias ||
          normalizedQuery.includes(alias) ||
          alias.includes(normalizedQuery),
      ),
    )?.category || null
  );
}

function findHistoryCategory(history) {
  const previousUserMessages = history
    .filter((item) => item?.role === "user")
    .map((item) => item.text)
    .reverse();

  for (const message of previousUserMessages) {
    const category = findCategory(message);
    if (category) return category;
  }

  return null;
}

function productDetails(product) {
  const specs = product.specifications || {};
  const price = product.pricing?.totalPrice;
  const lines = [
    `**${product.name}**`,
    `Price: ${price ? formatPrice(price) : "Contact us for a quote"}`,
    `Category: ${product.category || "Not specified"}`,
    `Production: ${specs.productionCapacity || "Contact us for details"}`,
    `Motor / power: ${specs.motor || specs.totalPower || "Contact us for details"}`,
    `Warranty: ${product.warranty || "Contact us for details"}`,
    `Availability: ${product.availability || "Contact us"}`,
  ];

  if (product.slug) {
    lines.push(`View product: /home/machines/${product.slug}`);
  }

  return lines.join("\n");
}

function getAffordableProduct() {
  return [...PRODUCTS].sort(
    (a, b) =>
      (a.pricing?.totalPrice || Infinity) -
      (b.pricing?.totalPrice || Infinity),
  )[0];
}

function getPremiumProduct() {
  return [...PRODUCTS].sort(
    (a, b) =>
      (b.pricing?.totalPrice || 0) -
      (a.pricing?.totalPrice || 0),
  )[0];
}

function companyAnswer(query) {
  const text = normalize(query);

  if (hasAny(text, ["address", "location", "where", "office"])) {
    return `Moonlight Machinery is located at:\n${COMPANY.address}`;
  }

  if (
    hasAny(text, ["phone", "mobile", "call", "whatsapp", "contact", "number"])
  ) {
    return `You can contact Moonlight Machinery at:\n${COMPANY.phones.join("\n")}\nEmail: ${COMPANY.email}`;
  }

  if (hasAny(text, ["email", "mail"])) {
    return `Email us at ${COMPANY.email}`;
  }

  if (
    hasAny(text, [
      "branch",
      "branches",
      "siliguri",
      "guwahati",
      "ghaziabad",
      "gurgaon",
    ])
  ) {
    return `Moonlight Machinery branches: ${COMPANY.branches.join(", ")}.`;
  }

  if (hasAny(text, ["delivery", "shipping", "dispatch", "reach"])) {
    return `Standard delivery is ${COMPANY.delivery}. Delivery timing can vary by branch and location.`;
  }

  if (hasAny(text, ["return", "refund", "exchange", "replace"])) {
    return `Moonlight Machinery has a ${COMPANY.returnPolicy.toLowerCase()}.`;
  }

  return null;
}

function categoryOptions() {
  return CATEGORY_ALIASES.map(
    ({ category }, index) => `${index + 1}. ${category}`,
  ).join("\n");
}

function machineTypeOptions(category) {
  const types = [
    ...new Set(
      PRODUCTS.filter((product) => product.category === category)
        .map((product) => product.machineType)
        .filter(Boolean),
    ),
  ];

  return types.map((type, index) => `${index + 1}. ${type}`).join("\n");
}

function askForCategory() {
  return `What do you want to make? Choose one category:\n${categoryOptions()}`;
}

function askForMachineType(category) {
  const options = machineTypeOptions(category);
  return `You chose ${category}. Which machine type do you want?\n${options || "Please type a model name, size, or machine feature."}`;
}

function askForModel(matches) {
  const options = matches
    .slice(0, 8)
    .map(({ product }, index) => `${index + 1}. ${product.name}`)
    .join("\n");

  return `I found ${matches.length} matching machines. Which model do you want?\n${options}`;
}

function answerFromCategory(query, category) {
  const candidates = PRODUCTS.filter(
    (product) => product.category === category,
  );
  const normalizedQuery = normalize(query);
  const typeMatches = candidates.filter((product) =>
    normalize([product.machineType, product.subCategory].join(" ")).includes(
      normalizedQuery,
    ),
  );
  const matches =
    typeMatches.length > 0
      ? typeMatches.map((product) => ({
          product,
          score: scoreProduct(product, normalizedQuery),
        }))
      : findProductMatches(query, candidates);

  if (matches.length === 1) {
    return {
      reply: productDetails(matches[0].product),
      product: matches[0].product,
    };
  }

  if (matches.length > 1) {
    return { reply: askForModel(matches), product: null };
  }

  return { reply: askForMachineType(category), product: null };
}

export function getChatbotResponse(message, history = []) {
  const query = normalize(message);
  if (!query) {
    return {
      reply: "Please type what machine or company information you need.",
      product: null,
    };
  }

  const exactProduct = findExactProduct(query);
  if (exactProduct) {
    return { reply: productDetails(exactProduct), product: exactProduct };
  }

  if (hasAny(query, ["hello", "hi", "hey", "namaste", "good morning"])) {
    return {
      reply: `Hello! I can help you find the right machine one step at a time.\n${askForCategory()}`,
      product: null,
    };
  }

  if (hasAny(query, ["what can", "help", "topics", "options", "question"])) {
    return {
      reply: `I can find machines by category, type, size, capacity, specification, or name.\n${askForCategory()}`,
      product: null,
    };
  }

  const companyReply = companyAnswer(query);
  if (companyReply) return { reply: companyReply, product: null };

  if (hasAny(query, ["affordable", "cheap", "budget", "low price", "lowest"])) {
    const product = getAffordableProduct();
    return {
      reply: `The most affordable machine in the current data is:\n${productDetails(product)}`,
      product,
    };
  }

  if (hasAny(query, ["premium", "expensive", "highest", "best", "top price"])) {
    const product = getPremiumProduct();
    return {
      reply: `The most premium machine in the current data is:\n${productDetails(product)}`,
      product,
    };
  }

  if (
    hasAny(query, [
      "all product",
      "all machine",
      "product list",
      "machine list",
      "categories",
    ])
  ) {
    return {
      reply: `Available machine categories:\n${categoryOptions()}\nChoose a category to continue.`,
      product: null,
    };
  }

  const currentCategory = findCategory(query);
  if (currentCategory) {
    return { reply: askForMachineType(currentCategory), product: null };
  }

  const historyCategory = findHistoryCategory(history);
  if (historyCategory) {
    return answerFromCategory(query, historyCategory);
  }

  if (hasAny(query, ["price", "cost", "quote", "buy", "purchase", "machine"])) {
    return { reply: askForCategory(), product: null };
  }

  return {
    reply: `I could not find an exact match.\n${askForCategory()}`,
    product: null,
  };
}

export function getChatbotReply(message, history = []) {
  return getChatbotResponse(message, history).reply;
}
