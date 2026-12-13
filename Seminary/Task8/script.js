const companies = [
    { ticker: "SBER", name: "Сбербанк" },
    { ticker: "GAZP", name: "Газпром" },
    { ticker: "TRNFP", name: "Транснефть" },
    { ticker: "CBOM", name: "МКБ" },
    { ticker: "X5", name: "X5 Retail Group" }
];
const baseUrl = "/api/moex/iss/engines/stock/markets/shares/boards/TQBR/securities";

const companyList = document.getElementById("company-list");
const chartTitle = document.getElementById("chart-title");
const chartMessage = document.getElementById("chart-message");
const chartCanvas = document.getElementById("price-chart");

let chart = null;
let currentRequest = 0;

function getValue(block, row, column) {
    if (!block || !row) {
        return null;
    }

    const index = block.columns.indexOf(column);
    return index === -1 ? null : row[index];
}

async function getJson(url) {
    const response = await fetch(url);

    if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || `Ошибка HTTP: ${response.status}`);
    }

    return response.json();
}

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getMonthAgo(date) {
    const result = new Date(date);
    const day = result.getDate();

    result.setDate(1);
    result.setMonth(result.getMonth() - 1);

    const lastDay = new Date(
        result.getFullYear(),
        result.getMonth() + 1,
        0
    ).getDate();

    result.setDate(Math.min(day, lastDay));

    return result;
}

async function loadCapitalization(company, capitalizationElement) {
    const url = `${baseUrl}/${company.ticker}.json?iss.only=securities,marketdata&iss.meta=off`;

    try {
        const data = await getJson(url);
        const security = data.securities?.data?.[0];
        const market = data.marketdata?.data?.[0];

        const issueSize = getValue(data.securities, security, "ISSUESIZE");
        const prices = [
            getValue(data.marketdata, market, "LAST"),
            getValue(data.marketdata, market, "MARKETPRICE"),
            getValue(data.securities, security, "PREVPRICE")
        ];

        const price = prices.find(value => typeof value === "number" && value > 0);

        if (!price || typeof issueSize !== "number" || issueSize <= 0) {
            capitalizationElement.textContent = "Капитализация: нет данных";
            return;
        }

        const capitalization = price * issueSize;
        const formatted = new Intl.NumberFormat("ru-RU", {
            maximumFractionDigits: 0
        }).format(capitalization);

        capitalizationElement.textContent = `Капитализация: ${formatted} ₽`;
    } catch (error) {
    capitalizationElement.textContent = `Ошибка загрузки: ${error.message}`;
    console.error(error);}
}


async function showChart(company, button) {
    const requestId = ++currentRequest;

    document.querySelectorAll(".company-button").forEach(item => {
        const isSelected = item === button;
        item.classList.toggle("active", isSelected);
        item.setAttribute("aria-pressed", String(isSelected));
    });

    chartTitle.textContent = `${company.ticker} — ${company.name}`;
    chartMessage.textContent = "Загрузка данных...";

    if (chart) {
        chart.destroy();
        chart = null;
    }

    const till = new Date();
    const from = getMonthAgo(till);
    const url = `${baseUrl}/${company.ticker}/candles.json?from=${formatDate(from)}&till=${formatDate(till)}&interval=24&iss.meta=off`;

    try {
        const data = await getJson(url);

        if (requestId !== currentRequest) {
            return;
        }

        const block = data.candles;
        const closeIndex = block?.columns.indexOf("close") ?? -1;
        const beginIndex = block?.columns.indexOf("begin") ?? -1;

        if (!block || closeIndex === -1 || beginIndex === -1) {
            throw new Error("Не удалось прочитать данные графика");
        }

        const rows = block.data.filter(row =>
            typeof row[closeIndex] === "number" &&
            typeof row[beginIndex] === "string"
        );

        if (rows.length === 0) {
            chartMessage.textContent = "За последний месяц данные отсутствуют.";
            return;
        }

        if (typeof Chart === "undefined") {
            throw new Error("Библиотека Chart.js не загрузилась");
        }

        chart = new Chart(chartCanvas, {
            type: "line",
            data: {
                labels: rows.map(row => row[beginIndex].slice(0, 10)),
                datasets: [{
                    label: "Цена закрытия, ₽",
                    data: rows.map(row => row[closeIndex]),
                    borderColor: "#3b82f6",
                    backgroundColor: "rgba(59, 130, 246, 0.1)",
                    borderWidth: 2,
                    fill: true,
                    tension: 0.2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: false
                    }
                }
            }
        });

        chartMessage.textContent = "Цены закрытия за последний месяц.";
    } catch (error) {
        if (requestId !== currentRequest) {
        return;
    }

    chartMessage.textContent = `Не удалось загрузить график: ${error.message}`;
    console.error(error);
}

}

companies.forEach(company => {
    const button = document.createElement("button");
    const title = document.createElement("strong");
    const capitalization = document.createElement("span");

    button.type = "button";
    button.className = "company-button";
    button.setAttribute("aria-pressed", "false");

    title.textContent = `${company.ticker} — ${company.name}`;
    capitalization.textContent = "Капитализация: загрузка...";

    button.append(title, capitalization);
    companyList.append(button);

    button.addEventListener("click", () => showChart(company, button));

    loadCapitalization(company, capitalization);
});
