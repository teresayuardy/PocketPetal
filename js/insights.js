const STORAGE_KEY = "pocketpetal_transactions";

const categories = [
    {
        name: "Food & Beverage",
        color: "#D5B85A",
        dotClass: "food-dot",
        fillClass: "food-fill"
    },
    {
        name: "Snack",
        color: "#E8D58A",
        dotClass: "snack-dot",
        fillClass: "snack-fill"
    },
    {
        name: "Transportation",
        color: "#7A8061",
        dotClass: "transport-dot",
        fillClass: "transport-fill"
    },
    {
        name: "Shopping",
        color: "#C5B99A",
        dotClass: "shopping-dot",
        fillClass: "shopping-fill"
    },
    {
        name: "Entertainment",
        color: "#A5AD8A",
        dotClass: "entertainment-dot",
        fillClass: "entertainment-fill"
    },
    {
        name: "Others",
        color: "#B58E72",
        dotClass: "others-dot",
        fillClass: "others-fill"
    }
];

// ========================================
// 1. HELPER FUNCTIONS
// ========================================

function loadTransactions() {
    const savedTransactions = localStorage.getItem(STORAGE_KEY);

    if (!savedTransactions) {
        return [];
    }

    try {
        const transactions = JSON.parse(savedTransactions);

        if (!Array.isArray(transactions)) {
            return [];
        }

        return transactions.map(transaction => ({
            ...transaction,
            category: normalizeCategory(transaction.category),
            amount: Number(transaction.amount) || 0
        }));
    } catch (error) {
        console.error("Failed to load transactions:", error);
        return [];
    }
}

function normalizeCategory(category) {
    if (category === "Food & Drinks") {
        return "Food & Beverage";
    }

    if (category === "Bills & Utilities") {
        return "Others";
    }

    return category;
}

function formatCurrency(amount) {
    return "Rp " + Number(amount).toLocaleString("id-ID");
}

function getCurrentMonth() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");

    return `${year}-${month}`;
}

function getMonthDate(monthString) {
    const [year, month] = monthString.split("-").map(Number);

    return new Date(year, month - 1, 1);
}

function formatMonth(monthString) {
    return getMonthDate(monthString).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric"
    });
}

function formatShortMonth(monthString) {
    return getMonthDate(monthString).toLocaleDateString("en-US", {
        month: "short"
    });
}

function getMonthKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");

    return `${year}-${month}`;
}

function getDaysInMonth(monthString) {
    const [year, month] = monthString.split("-").map(Number);

    return new Date(year, month, 0).getDate();
}

function getLastMonths(numberOfMonths) {
    const currentDate = getMonthDate(getCurrentMonth());
    const months = [];

    for (let i = numberOfMonths - 1; i >= 0; i--) {
        const date = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() - i,
            1
        );

        months.push(getMonthKey(date));
    }

    return months;
}

function getMonthTotal(transactions, monthString) {
    return transactions
        .filter(transaction => transaction.date.startsWith(monthString))
        .reduce((total, transaction) => total + transaction.amount, 0);
}

function getCategoryColor(categoryName) {
    const category = categories.find(item => item.name === categoryName);

    return category ? category.color : "#B58E72";
}

// ========================================
// 2. INSIGHTS SUMMARY
// ========================================

function renderInsightsSummary(transactions, months) {
    const totalExpenses = months.reduce((total, month) => {
        return total + getMonthTotal(transactions, month);
    }, 0);

    const totalDays = months.reduce((total, month) => {
        return total + getDaysInMonth(month);
    }, 0);

    const dailyAverage = totalDays > 0
        ? totalExpenses / totalDays
        : 0;

    // const currentMonth = getCurrentMonth();

    // const currentMonthTransactions = transactions.filter(transaction => {
    //     return transaction.date.startsWith(currentMonth);
    // });

    // const categoryTotals = {};

    // currentMonthTransactions.forEach(transaction => {
    //     const category = transaction.category;

    //     categoryTotals[category] =
    //         (categoryTotals[category] || 0) + transaction.amount;
    // });

    const selectedPeriodTransactions = transactions.filter(transaction => {
        return months.some(month => transaction.date.startsWith(month));
    });

    const categoryTotals = {};

    selectedPeriodTransactions.forEach(transaction => {
        const category = transaction.category;

        categoryTotals[category] =
            (categoryTotals[category] || 0) + transaction.amount;
    });

    const topCategory = Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1])[0];

    document.getElementById("insightsTotalExpenses").textContent =
        formatCurrency(totalExpenses);

    document.getElementById("insightsDailyAverage").textContent =
        formatCurrency(dailyAverage);

    document.getElementById("insightsAverageDescription").textContent =
        `Per day across ${months.length} months`;

    document.getElementById("insightsTopCategory").textContent =
        topCategory ? topCategory[0] : "No expenses yet";

    document.getElementById("insightsTopCategoryDescription").textContent =
        topCategory ? formatCurrency(topCategory[1]) : "Rp 0";

    document.getElementById("insightsExpenseTrend").textContent =
        `${months.length} months`;

    // Update description of selected period
    const firstMonth = months[0];
    const lastMonth = months[months.length - 1];

    document.getElementById("insightsTrendPeriodLabel").textContent =
        `${formatMonth(firstMonth)} – ${formatMonth(lastMonth)}`;
}

// ========================================
// 3. SPENDING TREND CHART
// ========================================

function renderSpendingTrend(transactions, months) {
    const chartBars = document.getElementById("insightsChartBars");
    const chartYAxis = document.getElementById("insightsChartYAxis");

    chartBars.replaceChildren();
    chartYAxis.replaceChildren();

    const monthlyTotals = months.map(month => ({
        month,
        total: getMonthTotal(transactions, month)
    }));

    const maxTotal = Math.max(
        ...monthlyTotals.map(item => item.total),
        0
    );

    // Find a rounded maximum for the chart scale
    const chartMaximum = getChartMaximum(maxTotal);

    // Render Y-axis labels
    for (let i = 4; i >= 0; i--) {
        const label = document.createElement("span");

        const value = chartMaximum * i / 4;

        label.textContent = formatCompactCurrency(value);

        chartYAxis.appendChild(label);
    }

    // Render monthly bars
    monthlyTotals.forEach(item => {
        const group = document.createElement("div");
        group.className = "chart-bar-group";

        const valueLabel = document.createElement("span");
        valueLabel.className = "chart-bar-value";
        valueLabel.textContent = formatCompactCurrency(item.total);

        const bar = document.createElement("div");
        bar.className = "chart-bar";

        const barHeight = chartMaximum > 0
            ? (item.total / chartMaximum) * 100
            : 0;

        bar.style.height = `${barHeight}%`;
        bar.style.backgroundColor = "#7A8061";

        if (item.month === getCurrentMonth()) {
            group.classList.add("active-chart-bar");
        }

        const monthLabel = document.createElement("span");
        monthLabel.className = "chart-month";
        monthLabel.textContent = formatShortMonth(item.month);

        group.appendChild(valueLabel);
        group.appendChild(bar);
        group.appendChild(monthLabel);

        chartBars.appendChild(group);
    });
}

function getChartMaximum(maxTotal) {
    if (maxTotal <= 0) {
        return 1000;
    }

    const magnitude = Math.pow(
        10,
        Math.floor(Math.log10(maxTotal))
    );

    const normalized = maxTotal / magnitude;

    let rounded;

    if (normalized <= 1) {
        rounded = 1;
    } else if (normalized <= 2) {
        rounded = 2;
    } else if (normalized <= 5) {
        rounded = 5;
    } else {
        rounded = 10;
    }

    return rounded * magnitude;
}

function formatCompactCurrency(amount) {
    if (amount >= 1000000) {
        return `Rp ${(amount / 1000000).toLocaleString("id-ID", {
            maximumFractionDigits: 1
        })}M`;
    }

    if (amount >= 1000) {
        return `Rp ${(amount / 1000).toLocaleString("id-ID", {
            maximumFractionDigits: 0
        })}K`;
    }

    return `Rp ${amount.toLocaleString("id-ID")}`;
}

// ========================================
// 4. EXPENSE BREAKDOWN
// ========================================

function renderExpenseBreakdown(transactions, months) {
    const container = document.getElementById(
        "insightsExpenseBreakdown"
    );

    container.replaceChildren();

    // Ambil transaksi sesuai periode yang dipilih
    const selectedPeriodTransactions = transactions.filter(transaction =>
        months.some(month => transaction.date.startsWith(month))
    );

    // Hitung total pengeluaran selama periode tersebut
    const periodTotal = selectedPeriodTransactions.reduce(
        (total, transaction) => total + transaction.amount,
        0
    );

    // Empty state
    if (periodTotal === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.textContent = "No expenses recorded in this period.";
        emptyMessage.className = "insights-empty-message";

        container.appendChild(emptyMessage);
        return;
    }

    // Tampilkan total setiap kategori
    categories.forEach(category => {
        const categoryTotal = selectedPeriodTransactions
            .filter(transaction => transaction.category === category.name)
            .reduce((total, transaction) => total + transaction.amount, 0);

        if (categoryTotal === 0) return;

        const percentage = (categoryTotal / periodTotal) * 100;

        const item = document.createElement("div");
        item.className = "expense-breakdown-item";

        // Category name and amount
        const info = document.createElement("div");
        info.className = "expense-breakdown-info";

        const categoryName = document.createElement("div");
        categoryName.className = "expense-category-name";

        const dot = document.createElement("span");
        dot.className = "breakdown-dot";
        dot.style.backgroundColor = category.color;

        const nameText = document.createElement("p");
        nameText.textContent = category.name;

        categoryName.append(dot, nameText);

        const amount = document.createElement("strong");
        amount.textContent = formatCurrency(categoryTotal);

        info.append(categoryName, amount);

        // Progress bar
        const progressBar = document.createElement("div");
        progressBar.className = "breakdown-progress";

        const progressFill = document.createElement("div");
        progressFill.className = "breakdown-progress-fill";
        progressFill.style.width = `${percentage}%`;
        progressFill.style.backgroundColor = category.color;

        progressBar.appendChild(progressFill);

        // Percentage
        const percentageLabel = document.createElement("span");
        percentageLabel.className = "breakdown-percentage";
        percentageLabel.textContent = `${percentage.toFixed(1)}%`;

        item.append(info, progressBar, percentageLabel);
        container.appendChild(item);
    });
}

// ========================================
// 5. MONTHLY COMPARISON
// ========================================

function renderMonthlyComparison(transactions, months) {
    const container = document.getElementById(
        "insightsComparisonContent"
    );

    container.replaceChildren();

    const description = document.getElementById(
        "insightsComparisonDescription"
    );

    // Urutkan bulan dari yang paling lama ke paling baru
    const chronologicalMonths = [...months].sort((a, b) =>
        a.localeCompare(b)
    );

    // Cari bulan pertama yang memiliki transaksi
    const firstActiveIndex = chronologicalMonths.findIndex(month =>
        transactions.some(transaction => transaction.date.startsWith(month))
    );

    // Jika tidak ada transaksi dalam periode tersebut
    if (firstActiveIndex === -1) {
        const emptyMessage = document.createElement("p");

        emptyMessage.textContent = "No expenses recorded in this period.";
        emptyMessage.className = "insights-empty-message";

        container.appendChild(emptyMessage);

        description.textContent =
            "No expenses recorded during the selected period.";

        return;
    }

    // Tampilkan bulan mulai dari transaksi pertama sampai bulan terakhir
    const visibleMonths = chronologicalMonths.slice(firstActiveIndex);

    // Hitung total pengeluaran setiap bulan
    const monthlyData = visibleMonths.map(month => ({
        month,
        total: getMonthTotal(transactions, month)
    }));

    const maximum = Math.max(
        ...monthlyData.map(item => item.total),
        1
    );

    // Render monthly bars
    monthlyData.forEach(item => {
        const monthRow = document.createElement("div");
        monthRow.className = "comparison-month";

        const monthInfo = document.createElement("div");
        monthInfo.className = "comparison-month-info";

        const monthName = document.createElement("span");
        monthName.textContent = formatMonth(item.month);

        const amount = document.createElement("span");
        amount.textContent = formatCurrency(item.total);

        monthInfo.append(monthName, amount);

        const bar = document.createElement("div");
        bar.className = "comparison-bar";

        const fill = document.createElement("div");
        fill.className = "comparison-fill";

        fill.style.width = `${(item.total / maximum) * 100}%`;
        fill.style.backgroundColor = "#7A8061";

        bar.appendChild(fill);

        monthRow.append(monthInfo, bar);
        container.appendChild(monthRow);
    });

    description.textContent =
        "Your monthly spending throughout the selected period.";
}

// ========================================
// 6. INITIALIZE INSIGHTS
// ========================================

function renderInsights() {
    const transactions = loadTransactions();

    const periodSelector = document.getElementById("insightsPeriod");

    const selectedPeriod = Number.parseInt(
        periodSelector.value,
        10
    ) || 6;

    const months = getLastMonths(selectedPeriod);

    renderInsightsSummary(transactions, months);
    renderSpendingTrend(transactions, months);
    renderExpenseBreakdown(transactions, months);
    renderMonthlyComparison(transactions, months);
}

document.addEventListener("DOMContentLoaded", () => {
    const periodSelector = document.getElementById("insightsPeriod");

    periodSelector.addEventListener("change", renderInsights);

    renderInsights();
});
