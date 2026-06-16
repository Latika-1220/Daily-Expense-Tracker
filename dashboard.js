/* =========================================================================
   USER SESSION AUTH ENTRIES
========================================================================= */
const activeSession = JSON.parse(localStorage.getItem("activeSession"));
const storedUser = JSON.parse(localStorage.getItem("user"));

let currentUserEmail = "";

if (activeSession) {
    document.getElementById("welcomeUser").innerHTML = `Welcome ${activeSession.name} 👋`;
    currentUserEmail = activeSession.email;
} else if (storedUser) {
    document.getElementById("welcomeUser").innerHTML = `Welcome ${storedUser.name} 👋`;
    currentUserEmail = storedUser.email;
}

// Security Session Logout Destroy Router
document.getElementById("logoutBtn").addEventListener("click", function () {
    localStorage.removeItem("activeSession"); 
    alert("Logging out from secure dashboard...");
    window.location.replace("login.html");
});

/* =========================================================================
   USER-SPECIFIC CENTRAL DATA REPOSITORY STATES (CRITICAL FIX)
========================================================================= */
// User specific unique dynamic key mapping
const expenseStorageKey = currentUserEmail ? `expenses_${currentUserEmail}` : "expenses";
const budgetStorageKey = currentUserEmail ? `targetBudget_${currentUserEmail}` : "targetBudget";

let expenses = JSON.parse(localStorage.getItem(expenseStorageKey)) || [];
let targetBudget = Number(localStorage.getItem(budgetStorageKey)) || 0;
let expenseChartInstance = null; 

const form = document.getElementById("expenseForm");
const expenseList = document.getElementById("expenseList");

// Initial run execution for logged-in user
displayExpenses();

/* =========================================================================
   DYNAMIC SUBMIT HOOK: ADD TRANSACTION
========================================================================= */
form.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("expenseName").value.trim();
    const amount = Number(document.getElementById("expenseAmount").value);
    const category = document.getElementById("expenseCategory").value;
    const date = document.getElementById("expenseDate").value;

    const expense = { id: Date.now(), name, amount, category, date };

    expenses.unshift(expense); 
    localStorage.setItem(expenseStorageKey, JSON.stringify(expenses)); // Saved to user-specific key
    
    form.reset();
    displayExpenses();
});

/* =========================================================================
   CORE PRESENTATION RENDERING LOGIC
========================================================================= */
function displayExpenses() {
    const searchKeyword = document.getElementById("searchInput") ? document.getElementById("searchInput").value.toLowerCase() : "";
    const filterCategory = document.getElementById("filterCategory") ? document.getElementById("filterCategory").value : "all";

    expenseList.innerHTML = "";
    let total = 0, food = 0, travel = 0, shopping = 0, bills = 0;

    const processedDataset = expenses.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchKeyword);
        const matchesCategory = (filterCategory === "all") || (item.category === filterCategory);
        return matchesSearch && matchesCategory;
    });

    expenses.forEach(expense => {
        total += expense.amount;
        if (expense.category === "Food") food += expense.amount;
        if (expense.category === "Travel") travel += expense.amount;
        if (expense.category === "Shopping") shopping += expense.amount;
        if (expense.category === "Bills") bills += expense.amount;
    });

    processedDataset.forEach(expense => {
        const li = document.createElement("li");
        li.innerHTML = `
            <div class="item-left-desc">
                <h4>${expense.name}</h4>
                <span>${expense.category} • ${expense.date}</span>
            </div>
            <div class="item-right-values">
                <div class="item-amount-val">₹${expense.amount}</div>
                <button class="deleteBtn" onclick="deleteExpense(${expense.id})">Delete</button>
            </div>
        `;
        expenseList.appendChild(li);
    });

    document.getElementById("totalExpense").innerHTML = `₹${total}`;
    document.getElementById("foodExpense").innerHTML = `₹${food}`;
    document.getElementById("travelExpense").innerHTML = `₹${travel}`;
    document.getElementById("shoppingExpense").innerHTML = `₹${shopping}`;

    processBudgetMetricsTracker(total);
    renderAnalyticalChartGraph(food, travel, shopping, bills);
    compileMonthlyRollupSummary();
}

/* =========================================================================
   BUDGET HANDLING SYSTEM
========================================================================= */
function processBudgetMetricsTracker(totalExpensesCost) {
    document.getElementById("budgetAmount").innerHTML = `Budget : ₹${targetBudget}`;
    const remainingVal = targetBudget - totalExpensesCost;
    const remainingNode = document.getElementById("remainingAmount");
    remainingNode.innerHTML = `Remaining : ₹${remainingVal}`;
    remainingNode.style.color = remainingVal < 0 ? "#ff4757" : "#2ed573";
}

document.getElementById("saveBudgetBtn").addEventListener("click", function() {
    const inputAmount = Number(document.getElementById("budgetInput").value);
    if (inputAmount < 0 || isNaN(inputAmount)) {
        alert("Please enter a valid budget amount!");
        return;
    }
    targetBudget = inputAmount;
    localStorage.setItem(budgetStorageKey, targetBudget); // Saved to user-specific key
    document.getElementById("budgetInput").value = "";
    displayExpenses();
});

/* =========================================================================
   CHART.JS LAYERS
========================================================================= */
function renderAnalyticalChartGraph(food, travel, shopping, bills) {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    if (expenseChartInstance !== null) { expenseChartInstance.destroy(); }

    expenseChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Food', 'Travel', 'Shopping', 'Bills'],
            datasets: [{
                data: [food, travel, shopping, bills],
                backgroundColor: ['#ff4757', '#ffa500', '#2ed573', '#1e90ff'],
                borderColor: 'rgba(255,255,255,0.2)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: '#ffffff', font: { family: 'Poppins', size: 11 } } } }
        }
    });
}

/* =========================================================================
   MONTHLY ROLLUP
========================================================================= */
function compileMonthlyRollupSummary() {
    const summaryContainer = document.getElementById("monthSummary");
    if (!summaryContainer) return;
    summaryContainer.innerHTML = "";
    
    let rollupMap = {};
    expenses.forEach(item => {
        if (!item.date) return;
        const targetMonthKeyStr = item.date.substring(0, 7);
        rollupMap[targetMonthKeyStr] = (rollupMap[targetMonthKeyStr] || 0) + item.amount;
    });

    const monthKeys = Object.keys(rollupMap).sort().reverse();
    if (monthKeys.length === 0) { summaryContainer.innerHTML = "No monthly data compiled."; return; }

    monthKeys.forEach(periodKey => {
        const div = document.createElement("div");
        div.style.marginBottom = "5px";
        div.innerHTML = `• <strong>${periodKey}:</strong> Total Spend: <strong>₹${rollupMap[periodKey]}</strong>`;
        summaryContainer.appendChild(div);
    });
}

if (document.getElementById("searchInput")) { document.getElementById("searchInput").addEventListener("input", displayExpenses); }
if (document.getElementById("filterCategory")) { document.getElementById("filterCategory").addEventListener("change", displayExpenses); }

function deleteExpense(id) {
    expenses = expenses.filter(expense => expense.id !== id);
    localStorage.setItem(expenseStorageKey, JSON.stringify(expenses));
    displayExpenses();
}