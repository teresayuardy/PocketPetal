
// ==========================================
// POCKETPETAL - TRANSACTIONS
// ==========================================

// DOM Elements
const modal = document.getElementById("transactionModal");
const addButton = document.getElementById("addTransactionBtn");
const closeButton = document.getElementById("closeTransactionModal");
const cancelButton = document.getElementById("cancelTransactionBtn");
const form = document.getElementById("transactionForm");

const tableBody = document.getElementById("transactionTableBody");
const searchInput = document.getElementById("transactionSearch");
const categoryFilter = document.getElementById("categoryFilter");
const dateFilter = document.getElementById("dateFilter");
const monthFilter = document.getElementById("monthFilter");

const totalExpenses = document.getElementById("totalExpenses");
const totalTransactions = document.getElementById("totalTransactions");
const averageTransaction = document.getElementById("averageTransaction");

const modalTitle = modal.querySelector(".transaction-modal-header h3");

// ==========================================
// PAGINATION
// ==========================================

const rowsPerPage = 6;
let currentPage = 1;

const transactionCount = document.getElementById("transactionCount");
const paginationControls = document.getElementById("paginationControls");

// ==========================================
// INITIAL DATA
// ==========================================

// Data contoh untuk pertama kali membuka aplikasi.
// Setelah itu, data akan diambil dari localStorage.

const sampleTransactions = [
    {
        id: 1,
        name: "Morning Coffee",
        category: "Food & Drinks",
        date: "2026-11-13",
        amount: 45000,
        description: "Starbucks"
    },
    {
        id: 2,
        name: "Ride to Campus",
        category: "Transportation",
        date: "2026-11-12",
        amount: 28000,
        description: "Grab"
    },
    {
        id: 3,
        name: "New Tote Bag",
        category: "Shopping",
        date: "2026-11-11",
        amount: 125000,
        description: "Online Store"
    },
    {
        id: 4,
        name: "Lunch",
        category: "Food & Drinks",
        date: "2026-11-10",
        amount: 35000,
        description: "Food Court"
    },
    {
        id: 5,
        name: "Movie Ticket",
        category: "Entertainment",
        date: "2026-11-08",
        amount: 50000,
        description: "Cinema"
    }
];

const STORAGE_KEY = "pocketpetal_transactions";

// let transactions = JSON.parse(
//     localStorage.getItem(STORAGE_KEY)
// ) || sampleTransactions;

let transactions = JSON.parse(
    localStorage.getItem(STORAGE_KEY)
) || [];

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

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

function saveTransactions() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(transactions)
    );
}

// ==========================================
// RENDER MONTH FILTER OPTIONS
// ==========================================

function renderMonthOptions() {
    const currentDate = new Date();

    const currentMonth = [
        currentDate.getFullYear(),
        String(currentDate.getMonth() + 1).padStart(2, "0")
    ].join("-");

    const transactionMonths = transactions
        .map(transaction => transaction.date.substring(0, 7))
        .filter(month => /^\d{4}-\d{2}$/.test(month));

    const availableMonths = [
        ...new Set([...transactionMonths, currentMonth])
    ].sort((a, b) => b.localeCompare(a));

    // Simpan pilihan bulan sebelumnya
    const previousSelection = monthFilter.value;

    monthFilter.replaceChildren();

    availableMonths.forEach(month => {
        const option = document.createElement("option");
        option.value = month;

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

        monthFilter.appendChild(option);
    });

    // Pertahankan pilihan sebelumnya jika masih tersedia
    monthFilter.value = availableMonths.includes(previousSelection)
        ? previousSelection
        : currentMonth;
}

// ==========================================
// CATEGORY STYLING
// ==========================================

const categoryStyles = {
    "Food & Beverage": {
        icon: "☕",
        iconClass: "food-table-icon",
        pillClass: "food-pill"
    },

    "Snack": {
        icon: "🍿",
        iconClass: "food-table-icon",
        pillClass: "food-pill"
    },

    "Transportation": {
        icon: "🚕",
        iconClass: "transport-table-icon",
        pillClass: "transport-pill"
    },

    "Shopping": {
        icon: "🛍️",
        iconClass: "shopping-table-icon",
        pillClass: "shopping-pill"
    },

    "Entertainment": {
        icon: "🎬",
        iconClass: "entertainment-table-icon",
        pillClass: "entertainment-pill"
    },

    "Others": {
        icon: "📦",
        iconClass: "bills-table-icon",
        pillClass: "bills-pill"
    }
};

// ==========================================
// MODAL FUNCTIONS
// ==========================================

function openModal() {
    modal.style.display = "flex";
}

function closeModal() {
    modal.style.display = "none";

    form.reset();
    delete form.dataset.editingId;

    modalTitle.textContent = "Add Transaction";

    document.getElementById("transactionDate").value = getToday();
}

addButton.addEventListener("click", () => {
    closeModal();
    openModal();
});

closeButton.addEventListener("click", closeModal);
cancelButton.addEventListener("click", closeModal);

// Close modal when clicking outside the form
modal.addEventListener("click", (event) => {
    if (event.target === modal) {
        closeModal();
    }
});

// Close modal with Escape key
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.style.display === "flex") {
        closeModal();
    }
});

// ==========================================
// ADD & EDIT TRANSACTION
// ==========================================

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("transactionName").value.trim();
    const category = document.getElementById("transactionCategory").value;
    const date = document.getElementById("transactionDate").value;
    const amount = Number(document.getElementById("transactionAmount").value);
    const description = document.getElementById("transactionDescription").value.trim();

    if (!name || !category || !date || !Number.isSafeInteger(amount) || amount <= 0) {
        alert("Please complete all required fields correctly.");
        return;
    }

    const editingId = form.dataset.editingId;

    if (editingId) {
        // Update existing transaction
        transactions = transactions.map(transaction => {
            if (transaction.id === Number(editingId)) {
                return {
                    ...transaction,
                    name,
                    category,
                    date,
                    amount,
                    description
                };
            }

            return transaction;
        });

    } else {
        // Add new transaction
        const newTransaction = {
            id: Date.now(),
            name,
            category,
            date,
            amount,
            description
        };

        transactions.push(newTransaction);
    }

    saveTransactions();
    renderTransactions();
    closeModal();
});

// ==========================================
// EDIT & DELETE TRANSACTION
// ==========================================

function editTransaction(id) {
    const transaction = transactions.find(item => item.id === id);

    if (!transaction) return;

    document.getElementById("transactionName").value = transaction.name;
    document.getElementById("transactionCategory").value = transaction.category;
    document.getElementById("transactionDate").value = transaction.date;
    document.getElementById("transactionAmount").value = transaction.amount;
    document.getElementById("transactionDescription").value = transaction.description;

    form.dataset.editingId = id;

    modalTitle.textContent = "Edit Transaction";

    openModal();
}

function deleteTransaction(id) {
    const confirmed = confirm("Are you sure you want to delete this transaction?");

    if (!confirmed) return;

    transactions = transactions.filter(item => item.id !== id);

    saveTransactions();
    renderTransactions();
}

// ==========================================
// RENDER PAGINATION
// ==========================================

function renderPagination(totalTransactions) {
    const totalPages = Math.ceil(totalTransactions / rowsPerPage);

    paginationControls.innerHTML = "";

    if (totalPages <= 1) {
        paginationControls.style.display = "none";
    } else {
        paginationControls.style.display = "flex";

        // Previous button
        const previousButton = document.createElement("button");
        previousButton.textContent = "‹";
        previousButton.disabled = currentPage === 1;

        previousButton.addEventListener("click", () => {
            if (currentPage > 1) {
                currentPage--;
                renderTransactions();
            }
        });

        paginationControls.appendChild(previousButton);

        // Page number buttons
        for (let page = 1; page <= totalPages; page++) {
            const pageButton = document.createElement("button");

            pageButton.textContent = page;

            if (page === currentPage) {
                pageButton.classList.add("current-page");
            }

            pageButton.addEventListener("click", () => {
                currentPage = page;
                renderTransactions();
            });

            paginationControls.appendChild(pageButton);
        }

        // Next button
        const nextButton = document.createElement("button");
        nextButton.textContent = "›";
        nextButton.disabled = currentPage === totalPages;

        nextButton.addEventListener("click", () => {
            if (currentPage < totalPages) {
                currentPage++;
                renderTransactions();
            }
        });

        paginationControls.appendChild(nextButton);
    }

    // Update transaction count
    const start = totalTransactions === 0
        ? 0
        : (currentPage - 1) * rowsPerPage + 1;

    const end = Math.min(currentPage * rowsPerPage, totalTransactions);

    transactionCount.innerHTML =
        `Showing <strong>${start}–${end}</strong> of <strong>${totalTransactions}</strong> transactions`;
}

// ==========================================
// RENDER TRANSACTION TABLE
// ==========================================

function renderTransactions() {
        renderMonthOptions();

        tableBody.innerHTML = "";

        let filteredTransactions = [...transactions];

        // Filter by selected month
        const selectedMonth = monthFilter.value;

        if (selectedMonth) {
            filteredTransactions = filteredTransactions.filter(transaction =>
                transaction.date.startsWith(selectedMonth)
            );
        }

        // Filter by search keyword
        const keyword = searchInput.value.toLowerCase().trim();

        if (keyword) {
            filteredTransactions = filteredTransactions.filter(transaction =>
                transaction.name.toLowerCase().includes(keyword) ||
                transaction.category.toLowerCase().includes(keyword) ||
                transaction.description.toLowerCase().includes(keyword)
            );
        }

        // Filter by category
        const selectedCategory = categoryFilter.value;

        if (selectedCategory) {
            filteredTransactions = filteredTransactions.filter(transaction =>
                transaction.category === selectedCategory
            );
        }

        // Filter by date
        const selectedDate = dateFilter.value;
        const today = getToday();

        if (selectedDate === "Today") {
            filteredTransactions = filteredTransactions.filter(transaction =>
                transaction.date === today
            );
        }

        if (selectedDate === "This Week") {
            const currentDate = new Date(today + "T00:00:00");
            const day = currentDate.getDay();

            const monday = new Date(currentDate);
            monday.setDate(currentDate.getDate() - (day === 0 ? 6 : day - 1));

            const sunday = new Date(monday);
            sunday.setDate(monday.getDate() + 6);

            filteredTransactions = filteredTransactions.filter(transaction => {
                const transactionDate = new Date(transaction.date + "T00:00:00");

                return transactionDate >= monday && transactionDate <= sunday;
            });
        }

        if (selectedDate === "This Month") {
            filteredTransactions = filteredTransactions.filter(transaction =>
                transaction.date.startsWith(selectedMonth)
            );
        }

        // Sort newest transaction first
        filteredTransactions.sort((a, b) =>
            b.date.localeCompare(a.date)
        );

        // Calculate pagination
        const totalPages = Math.ceil(filteredTransactions.length / rowsPerPage);

        // Keep current page within valid range
        if (currentPage > totalPages) {
            currentPage = Math.max(totalPages, 1);
        }

        // Get transactions for current page
        const startIndex = (currentPage - 1) * rowsPerPage;

        const paginatedTransactions = filteredTransactions.slice(
            startIndex,
            startIndex + rowsPerPage
        );

        // Update pagination controls
        renderPagination(filteredTransactions.length);

        // Empty state
        if (filteredTransactions.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 5;
            cell.textContent = "No transactions found.";
            cell.style.textAlign = "center";
            cell.style.padding = "35px";

            row.appendChild(cell);
            tableBody.appendChild(row);

        } else {
            paginatedTransactions.forEach(transaction => {
                const row = document.createElement("tr");

                const style = categoryStyles[transaction.category] || categoryStyles["Others"];

                const nameCell = document.createElement("td");
                const info = document.createElement("div");
                info.className = "table-transaction-info";

                const icon = document.createElement("div");
                icon.className = `table-transaction-icon ${style.iconClass}`;
                icon.textContent = style.icon;

                const details = document.createElement("div");

                const name = document.createElement("h4");
                name.textContent = transaction.name;

                const description = document.createElement("p");
                description.textContent = transaction.description || "Personal expense";

                details.append(name, description);
                info.append(icon, details);
                nameCell.appendChild(info);

                const categoryCell = document.createElement("td");
                const categoryPill = document.createElement("span");
                categoryPill.className = `category-pill ${style.pillClass}`;
                categoryPill.textContent = transaction.category;
                categoryCell.appendChild(categoryPill);

                const dateCell = document.createElement("td");
                dateCell.textContent = formatDate(transaction.date);

                const amountCell = document.createElement("td");
                amountCell.className = "table-amount";
                amountCell.textContent = formatCurrency(transaction.amount);

                const actionCell = document.createElement("td");
                const actions = document.createElement("div");
                actions.className = "table-actions";

                const editButton = document.createElement("button");
                editButton.type = "button";
                editButton.className = "edit-action";
                editButton.textContent = "✎";
                editButton.setAttribute("aria-label", "Edit transaction");
                editButton.addEventListener("click", () => editTransaction(transaction.id));

                const deleteButton = document.createElement("button");
                deleteButton.type = "button";
                deleteButton.className = "delete-action";
                deleteButton.textContent = "×";
                deleteButton.setAttribute("aria-label", "Delete transaction");
                deleteButton.addEventListener("click", () => deleteTransaction(transaction.id));

                actions.append(editButton, deleteButton);
                actionCell.appendChild(actions);

                row.append(
                    nameCell,
                    categoryCell,
                    dateCell,
                    amountCell,
                    actionCell
                );

                tableBody.appendChild(row);
            });
        }

        updateSummary();
    }

    // ==========================================
    // UPDATE SUMMARY CARDS
    // ==========================================

    function updateSummary() {
        const selectedMonth = monthFilter.value;

        const monthlyTransactions = transactions.filter(transaction =>
            transaction.date.startsWith(selectedMonth)
        );

        const total = monthlyTransactions.reduce(
            (sum, transaction) => sum + transaction.amount,
            0
        );

        const count = monthlyTransactions.length;

        const average = count > 0 ? total / count : 0;

        totalExpenses.textContent = formatCurrency(total);
        totalTransactions.textContent = count;
        averageTransaction.textContent = formatCurrency(Math.round(average));
    }

    // ==========================================
    // SEARCH & FILTER EVENTS
    // ==========================================

    searchInput.addEventListener("input", () => {
        currentPage = 1;
        renderTransactions();
    });

    categoryFilter.addEventListener("change", () => {
        currentPage = 1;
        renderTransactions();
    });

    dateFilter.addEventListener("change", () => {
        currentPage = 1;
        renderTransactions();
    });

    monthFilter.addEventListener("change", () => {
        currentPage = 1;
        renderTransactions();
    });

    // ==========================================
    // INITIALIZATION
    // ==========================================

    document.getElementById("transactionDate").value = getToday();

    saveTransactions();
    renderTransactions();
