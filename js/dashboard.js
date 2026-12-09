// ==========================================
// POCKETPETAL - DASHBOARD
// ==========================================

// ==========================================
// DOM ELEMENTS
// ==========================================

const monthSelector = document.getElementById("dashboardMonth");

const totalExpensesElement = document.getElementById("dashboardTotalExpenses");
const totalTransactionsElement = document.getElementById("dashboardTotalTransactions");

const donutTotalElement = document.getElementById("dashboardDonutTotal");
const donutChart = document.querySelector(".donut-chart");

const categoryList = document.getElementById("dashboardCategoryList");
const recentTransactionsList = document.getElementById("recentTransactionsList");

const reportTitle = document.getElementById("dashboardReportTitle");
const breakdownLabel = document.getElementById("dashboardBreakdownLabel");

// ==========================================
// INITIAL DATA
// ==========================================

const STORAGE_KEY = "pocketpetal_transactions";

const categories = [
    {
        name: "Food & Beverage",
        icon: "🍽️",
        color: "#D5B85A"
    },
    {
        name: "Snack",
        icon: "🍿",
        color: "#E8D58A"
    },
    {
        name: "Transportation",
        icon: "🚕",
        color: "#7A8061"
    },
    {
        name: "Shopping",
        icon: "🛍️",
        color: "#C5B99A"
    },
    {
        name: "Entertainment",
        icon: "🎬",
        color: "#A5AD8A"
    },
    {
        name: "Others",
        icon: "📦",
        color: "#B58E72"
    }
];

// ==========================================
// LOAD TRANSACTIONS
// ==========================================

// function loadTransactions() {
//     try {
//         return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
//     } catch (error) {
//         console.error("Failed to load transactions:", error);
//         return [];
//     }
// }

function loadTransactions() {
    try {
        const savedTransactions =
            JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

        return savedTransactions.map(transaction => {
            let category = transaction.category;

            if (category === "Food & Drinks") {
                category = "Food & Beverage";
            }

            if (category === "Bills & Utilities") {
                category = "Others";
            }

            return {
                ...transaction,
                category
            };
        });

    } catch (error) {
        console.error("Failed to load transactions:", error);
        return [];
    }
}

let transactions = loadTransactions();

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function formatCurrency(amount) {
    return "Rp " + Number(amount).toLocaleString("id-ID");
}

function formatDate(dateString) {
    const [year, month, day] = dateString.split("-");

    const date = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    );

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric"
    });
}

function getCurrentMonth() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");

    return `${year}-${month}`;
}

function formatMonth(monthValue) {
    const [year, month] = monthValue.split("-");

    const date = new Date(
        Number(year),
        Number(month) - 1,
        1
    );

    return date.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric"
    });
}

function getCategory(categoryName) {
    return categories.find(
        category => category.name === categoryName
    ) || categories[categories.length - 1];
}

// ==========================================
// MONTH SELECTOR
// ==========================================

function renderMonthOptions() {
    const currentMonth = getCurrentMonth();

    const transactionMonths = transactions
        .map(transaction => transaction.date.substring(0, 7))
        .filter(month => /^\d{4}-\d{2}$/.test(month));

    const availableMonths = [
        ...new Set([...transactionMonths, currentMonth])
    ];

    availableMonths.sort((a, b) => b.localeCompare(a));

    monthSelector.replaceChildren();

    availableMonths.forEach(month => {
        const option = document.createElement("option");

        option.value = month;

        // Hitung jarak bulan dari bulan sekarang
        const [currentYear, currentMonthNumber] = currentMonth.split("-").map(Number);
        const [year, monthNumber] = month.split("-").map(Number);

        const monthDifference =
            (currentYear - year) * 12 + (currentMonthNumber - monthNumber);

        if (monthDifference === 0) {
            option.textContent = "This Month";
        } else if (monthDifference === 1) {
            option.textContent = "Previous Month";
        } else {
            option.textContent = `${monthDifference} Months Ago`;
        }

        monthSelector.appendChild(option);
    });

    monthSelector.value = currentMonth;
}

// ==========================================
// GET SELECTED MONTH TRANSACTIONS
// ==========================================

function getSelectedTransactions() {
    const selectedMonth = monthSelector.value;

    return transactions.filter(transaction =>
        transaction.date.startsWith(selectedMonth)
    );
}

// ==========================================
// SUMMARY CARDS
// ==========================================

function renderSummary(monthTransactions) {
    const totalAmount = monthTransactions.reduce(
        (sum, transaction) => sum + Number(transaction.amount),
        0
    );

    totalExpensesElement.textContent = formatCurrency(totalAmount);

    totalTransactionsElement.textContent =
        monthTransactions.length.toLocaleString("id-ID");

    donutTotalElement.textContent = formatCurrency(totalAmount);
}

// ==========================================
// CATEGORY BREAKDOWN
// ==========================================

function renderCategoryBreakdown(monthTransactions) {
    categoryList.innerHTML = "";

    const totalAmount = monthTransactions.reduce(
        (sum, transaction) => sum + Number(transaction.amount),
        0
    );

    // Empty state
    if (totalAmount === 0) {
        categoryList.textContent = "No expenses recorded yet.";
        categoryList.style.textAlign = "center";
        categoryList.style.padding = "20px";
        categoryList.style.color = "#8A877D";

        donutChart.style.background =
            "conic-gradient(#E8D58A 0deg 360deg)";

        return;
    }

    categoryList.style.textAlign = "";
    categoryList.style.padding = "";
    categoryList.style.color = "";

    let currentDegree = 0;

    const chartSegments = [];

    categories.forEach(category => {
        const categoryTotal = monthTransactions
            .filter(transaction =>
                transaction.category === category.name
            )
            .reduce(
                (sum, transaction) => sum + Number(transaction.amount),
                0
            );

        // Skip categories without expenses
        if (categoryTotal === 0) {
            return;
        }

        const percentage = (categoryTotal / totalAmount) * 100;
        const degree = (categoryTotal / totalAmount) * 360;

        const startDegree = currentDegree;
        const endDegree = currentDegree + degree;

        chartSegments.push(
            `${category.color} ${startDegree}deg ${endDegree}deg`
        );

        currentDegree = endDegree;

        // Create category item
        const categoryItem = document.createElement("div");
        categoryItem.className = "category-item";

        const categoryName = document.createElement("div");
        categoryName.className = "category-name";

        const categoryDot = document.createElement("span");
        categoryDot.className = "category-dot";
        categoryDot.style.backgroundColor = category.color;

        const categoryLabel = document.createElement("span");
        categoryLabel.textContent = category.name;

        categoryName.append(categoryDot, categoryLabel);

        const categoryValue = document.createElement("div");
        categoryValue.className = "category-value";

        const amount = document.createElement("strong");
        amount.textContent = formatCurrency(categoryTotal);

        const percentageLabel = document.createElement("span");
        percentageLabel.textContent = `${percentage.toFixed(1)}%`;

        categoryValue.append(amount, percentageLabel);

        categoryItem.append(categoryName, categoryValue);

        categoryList.appendChild(categoryItem);
    });

    // Update donut chart
    donutChart.style.background =
        `conic-gradient(${chartSegments.join(", ")})`;
}

// ==========================================
// RECENT TRANSACTIONS
// ==========================================

function renderRecentTransactions(monthTransactions) {
    recentTransactionsList.innerHTML = "";

    // Sort newest transactions first
    const recentTransactions = [...monthTransactions]
        .sort((a, b) => {
            const dateComparison = b.date.localeCompare(a.date);

            if (dateComparison !== 0) {
                return dateComparison;
            }

            return Number(b.id) - Number(a.id);
        })
        .slice(0, 4);

    // Empty state
    if (recentTransactions.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.textContent = "No transactions recorded this month.";
        emptyMessage.style.textAlign = "center";
        emptyMessage.style.padding = "30px";
        emptyMessage.style.color = "#8A877D";

        recentTransactionsList.appendChild(emptyMessage);

        return;
    }

    recentTransactions.forEach(transaction => {
        const category = getCategory(transaction.category);

        const row = document.createElement("div");
        row.className = "transaction-row";

        // Transaction name and icon
        const transactionName = document.createElement("div");
        transactionName.className = "transaction-name";

        const icon = document.createElement("div");
        icon.className = "transaction-icon";
        icon.textContent = category.icon;
        icon.style.backgroundColor = category.color + "30";

        const details = document.createElement("div");

        const name = document.createElement("h4");
        name.textContent = transaction.name;

        const description = document.createElement("p");
        description.textContent =
            transaction.description || "Personal expense";

        details.append(name, description);
        transactionName.append(icon, details);

        // Category
        const categoryText = document.createElement("span");
        categoryText.className = "category-text";
        categoryText.textContent = transaction.category;

        // Date
        const date = document.createElement("span");
        date.className = "transaction-date";
        date.textContent = formatDate(transaction.date);

        // Amount
        const amount = document.createElement("strong");
        amount.className = "transaction-amount";
        amount.textContent = "- " + formatCurrency(transaction.amount);

        row.append(
            transactionName,
            categoryText,
            date,
            amount
        );

        recentTransactionsList.appendChild(row);
    });
}

// ==========================================
// MONTHLY REPORT TITLE
// ==========================================

function renderReportTitle() {
    if (!reportTitle) return;

    const selectedMonth = formatMonth(monthSelector.value);

    reportTitle.textContent = `Your ${selectedMonth.split(" ")[0]}`;

    const lineBreak = document.createElement("br");

    reportTitle.append(
        lineBreak,
        document.createTextNode("money story.")
    );

    if (breakdownLabel) {
        breakdownLabel.textContent = selectedMonth;
    }
}

// ==========================================
// RENDER DASHBOARD
// ==========================================

function renderDashboard() {
    const monthTransactions = getSelectedTransactions();

    renderSummary(monthTransactions);

    renderCategoryBreakdown(monthTransactions);

    renderRecentTransactions(monthTransactions);

    renderReportTitle();
}

// ==========================================
// EVENT LISTENERS
// ==========================================

monthSelector.addEventListener("change", renderDashboard);

// ==========================================
// INITIALIZE DASHBOARD
// ==========================================

renderMonthOptions();
renderDashboard();

async function loadPdfFont(doc, fileName, fontName, style) {
    const response = await fetch(
        new URL(`fonts/${fileName}`, document.baseURI)
    );
    // const response = await fetch(`fonts/${fileName}`);

    if (!response.ok) {
        throw new Error(`Failed to load font: ${fileName}`);
    }

    const fontData = await response.arrayBuffer();
    const bytes = new Uint8Array(fontData);

    let binaryString = "";

    for (let i = 0; i < bytes.length; i++) {
        binaryString += String.fromCharCode(bytes[i]);
    }

    const base64Font = btoa(binaryString);

    doc.addFileToVFS(fileName, base64Font);
    doc.addFont(fileName, fontName, style);
}

async function createPdfDocument() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    await loadPdfFont(
        doc,
        "Manrope-Regular.ttf",
        "Manrope",
        "normal"
    );

    await loadPdfFont(
        doc,
        "Manrope-Bold.ttf",
        "Manrope",
        "bold"
    );

    await loadPdfFont(
        doc,
        "DMSans-Regular.ttf",
        "DMSans",
        "normal"
    );

    await loadPdfFont(
        doc,
        "DMSans-Bold.ttf",
        "DMSans",
        "bold"
    );

    return doc;
}


// ==========================================
// DOWNLOAD MONTHLY REPORT
// ==========================================

const downloadReportButton = document.getElementById("downloadReportBtn");

async function downloadMonthlyReport() {
    // Check whether jsPDF is available
    if (!window.jspdf || !window.jspdf.jsPDF) {
        alert("PDF library is not loaded. Please refresh the page.");
        return;
    }

    // const { jsPDF } = window.jspdf;
    // const doc = new jsPDF();

    const doc = await createPdfDocument();

    // Get selected month and its transactions
    const selectedMonth = monthSelector.value;
    const monthTransactions = getSelectedTransactions();

    const monthName = formatMonth(selectedMonth);

    // Calculate total expenses
    const totalAmount = monthTransactions.reduce(
        (sum, transaction) => sum + Number(transaction.amount),
        0
    );

    // Calculate category breakdown
    const categoryTotals = categories
        .map(category => {
            const amount = monthTransactions
                .filter(transaction => transaction.category === category.name)
                .reduce(
                    (sum, transaction) => sum + Number(transaction.amount),
                    0
                );

            return {
                name: category.name,
                amount
            };
        })
        .filter(category => category.amount > 0);

    // ==========================================
    // PDF HEADER
    // ==========================================

    doc.setFont("Manrope", "bold");
    doc.setFontSize(20);
    doc.text("PocketPetal", 14, 20);

    doc.setFontSize(14);
    doc.text("Monthly Expense Report", 14, 30);

    doc.setFont("DMSans", "normal");
    doc.setFontSize(11);
    doc.text(monthName, 14, 38);

    // ==========================================
    // SUMMARY
    // ==========================================

    doc.setFont("Manrope", "bold");
    doc.setFontSize(12);
    doc.text("Monthly Summary", 14, 52);

    doc.setFont("DMSans", "normal");
    doc.setFontSize(10);

    doc.text(
        `Total Expenses: ${formatCurrency(totalAmount)}`,
        14,
        61
    );

    doc.text(
        `Total Transactions: ${monthTransactions.length}`,
        14,
        68
    );

    // ==========================================
    // CATEGORY BREAKDOWN
    // ==========================================

    doc.setFont("Manrope", "bold");
    doc.setFontSize(12);
    doc.text("Expense Breakdown", 14, 82);

    doc.setFont("DMSans", "normal");
    doc.setFontSize(10);

    let categoryY = 91;

    if (categoryTotals.length === 0) {
        doc.text("No expenses recorded this month.", 14, categoryY);
        categoryY += 8;
    } else {
        categoryTotals.forEach(category => {
            const percentage = totalAmount > 0
                ? (category.amount / totalAmount) * 100
                : 0;

            doc.text(
                `${category.name}: ${formatCurrency(category.amount)} (${percentage.toFixed(1)}%)`,
                14,
                categoryY
            );

            categoryY += 7;
        });
    }

    // ==========================================
    // TRANSACTION LIST
    // ==========================================

    const tableStartY = categoryY + 10;

    doc.setFont("Manrope", "bold");
    doc.setFontSize(12);
    doc.text("Transaction Details", 14, tableStartY);

    const tableRows = monthTransactions
        .slice()
        .sort((a, b) => {
            const dateComparison = b.date.localeCompare(a.date);

            if (dateComparison !== 0) {
                return dateComparison;
            }

            return Number(b.id) - Number(a.id);
        })
        .map(transaction => [
            formatDate(transaction.date),
            transaction.name,
            transaction.category,
            formatCurrency(transaction.amount)
        ]);

    if (typeof doc.autoTable === "function") {
        doc.autoTable({
            startY: tableStartY + 5,
            head: [["Date", "Transaction", "Category", "Amount"]],
            body: tableRows,
            theme: "grid",
            styles: {
                font: "DMSans",
                fontSize: 8,
                cellPadding: 3,
                textColor: "#35372F"
            },
            headStyles: {
                font: "Manrope",
                fontStyle: "bold",
                fillColor: "#E8D58A",
                textColor: "#35372F"
            },
            alternateRowStyles: {
                fillColor: "#FAF8F0"
            },
            columnStyles: {
                0: { cellWidth: 30 },
                1: { cellWidth: 55 },
                2: { cellWidth: 45 },
                3: { cellWidth: 45, halign: "right" }
            }
        });
    } else {
        alert("The PDF table library is not loaded.");
        return;
    }

    // ==========================================
    // DOWNLOAD PDF
    // ==========================================

    const fileName = `PocketPetal_Report_${selectedMonth}.pdf`;

    doc.save(fileName);
}

if (downloadReportButton) {
    downloadReportButton.addEventListener(
        "click",
        downloadMonthlyReport
    );
}
