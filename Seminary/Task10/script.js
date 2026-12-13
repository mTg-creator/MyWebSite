const CATEGORIES = {
  salary: "Зарплата", freelance: "Фриланс", gift: "Подарок",
  mortgage: "Ипотека", utilities: "Коммунальные", food: "Еда",
  kids: "Дети", transport: "Транспорт", cafe: "Кафе",
  shopping: "Покупки", subscription: "Подписки",
  health: "Здоровье", entertainment: "Развлечения"
};

let operations = [];
let sortAsc = true;

function parseOperations(text) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    throw new Error("Некорректный JSON: " + e.message);
  }
  if (!Array.isArray(raw)) throw new Error("Ожидался массив операций");

  const result = [];
  for (const item of raw) {
    const amount = Number(item.amount);
    const type = item.type;
    const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(item.date);
    if (!dateOk || isNaN(amount) || (type !== "income" && type !== "expense")) {
      console.warn("Пропущена запись:", item);
      continue;
    }
    result.push({
      id: item.id,
      date: item.date,
      type: type,
      category: item.category,
      description: item.description || "",
      amount: amount
    });
  }
  return result;
}

function formatDate(iso) {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}
function formatMoney(n) {
  return Math.round(n).toLocaleString("ru-RU").replace(/\u00A0|\u202F/g, " ") + " ₽";
}

const el = id => document.getElementById(id);

function getFiltered() {
  const type = el("fType").value;
  const cat = el("fCategory").value;
  const from = el("fFrom").value;
  const to = el("fTo").value;

  return operations.filter(o =>
    (type === "all" || o.type === type) &&
    (cat === "all" || o.category === cat) &&
    (!from || o.date >= from) &&
    (!to || o.date <= to)
  );
}

function render() {
  const list = getFiltered().sort((a, b) =>
    sortAsc ? a.amount - b.amount : b.amount - a.amount
  );

  el("tbody").innerHTML = list.map(o => {
    const sign = o.type === "income" ? "+" : "−";
    return `<tr>
      <td>${formatDate(o.date)}</td>
      <td>${o.type === "income" ? "Доход" : "Расход"}</td>
      <td>${CATEGORIES[o.category] || o.category}</td>
      <td>${o.description}</td>
      <td class="amount ${o.type}">${sign}${formatMoney(o.amount)}</td>
    </tr>`;
  }).join("");

  const income = list.filter(o => o.type === "income").reduce((s, o) => s + o.amount, 0);
  const expense = list.filter(o => o.type === "expense").reduce((s, o) => s + o.amount, 0);
  const balance = income - expense;

  el("sIncome").textContent = formatMoney(income);
  el("sExpense").textContent = formatMoney(expense);
  el("sBalance").textContent = (balance < 0 ? "−" : "") + formatMoney(Math.abs(balance));
  el("sBalance").className = balance >= 0 ? "income" : "expense";
  el("sCount").textContent = list.length;
  el("sortArrow").textContent = sortAsc ? "▲" : "▼";
}

function fillCategories() {
  const cats = [...new Set(operations.map(o => o.category))].sort();
  el("fCategory").innerHTML = '<option value="all">Все</option>' +
    cats.map(c => `<option value="${c}">${CATEGORIES[c] || c}</option>`).join("");
}

function resetFilters() {
  el("fType").value = "all";
  el("fCategory").value = "all";
  el("fFrom").value = "";
  el("fTo").value = "";
  sortAsc = true;
  render();
}

["fType", "fCategory", "fFrom", "fTo"].forEach(id =>
  el(id).addEventListener("change", render));
el("btnReset").addEventListener("click", resetFilters);
el("thAmount").addEventListener("click", () => { sortAsc = !sortAsc; render(); });

fetch("Вариант_3.json")
  .then(r => {
    if (!r.ok) throw new Error("Не удалось загрузить 3.json");
    return r.text();
  })
  .then(text => {
    operations = parseOperations(text);
    fillCategories();
    render();
  })
  .catch(err => {
    el("tbody").innerHTML = `<tr><td colspan="5" class="expense">${err.message}</td></tr>`;
  });
