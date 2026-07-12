// Grab DOM elements
const txForm = document.getElementById('tx-form');
const amountInput = document.getElementById('amount');
const descInput = document.getElementById('description');
const modeInput = document.getElementById('payment-mode');
const typeInput = document.getElementById('tx-type');

const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');
const netBalanceEl = document.getElementById('net-balance');
const tableRowsContainer = document.getElementById('transaction-rows');

// Load existing transactions from LocalStorage
let transactions = JSON.parse(localStorage.getItem('myTransactions')) || [];

// Function to calculate and update UI
function updateUI() {
    let totalIncome = 0;
    let totalExpense = 0;
    
    tableRowsContainer.innerHTML = '';

    transactions.forEach((tx) => {
        if (tx.type === 'income') {
            totalIncome += tx.amt;
        } else {
            totalExpense += tx.amt;
        }

        const tr = document.createElement('tr');
        tr.className = tx.type === 'income' ? 'row-income' : 'row-expense';
        tr.innerHTML = `
            <td>${tx.desc}</td>
            <td>${tx.mode}</td>
            <td>${tx.type.toUpperCase()}</td>
            <td>${tx.type === 'income' ? '+' : '-'}₹${tx.amt.toFixed(2)}</td>
        `;
        tableRowsContainer.appendChild(tr);
    });

    const netBalance = totalIncome - totalExpense;

    totalIncomeEl.innerText = `₹${totalIncome.toFixed(2)}`;
    totalExpenseEl.innerText = `₹${totalExpense.toFixed(2)}`;
    netBalanceEl.innerText = `₹${netBalance.toFixed(2)}`;
}

// Manual Form Submit Handler
txForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const newTx = {
        amt: parseFloat(amountInput.value),
        desc: descInput.value,
        mode: modeInput.value,
        type: typeInput.value,
        id: Date.now()
    };

    transactions.push(newTx);
    localStorage.setItem('myTransactions', JSON.stringify(transactions));
    
    updateUI();
    txForm.reset();
});

// ⚡ SMS Parsing Elements and Logic (UPDATED & SIMPLIFIED)
const smsInput = document.getElementById('sms-input');
const parseSmsBtn = document.getElementById('parse-sms-btn');

if (parseSmsBtn) {
    parseSmsBtn.addEventListener('click', function() {
        const smsText = smsInput.value;
        if (!smsText.trim()) {
            alert("कृपया पहले SMS पेस्ट करें!");
            return;
        }

        // 1. अमाउंट ढूंढने का सबसे आसान तरीका (숫자/Numbers निकालना)
        const matchAmount = smsText.match(/(?:INR|Rs\.?|₹)\s*([\d,]+\.?\d*)/i);
        let extractedAmount = 0;
        if (matchAmount && matchAmount[1]) {
            extractedAmount = parseFloat(matchAmount[1].replace(/,/g, ''));
        }

        // 2. कहाँ खर्चा हुआ वो ढूंढना (at या to के बाद का शब्द)
        let extractedDesc = "UPI Expense";
        const matchDesc = smsText.match(/(?:at|to)\s+([A-Za-z0-9]+)/i);
        if (matchDesc && matchDesc[1]) {
            extractedDesc = matchDesc[1];
        }

        // 3. तारीख और समय ऑटोमैटिक सेट करना
        const today = new Date();
        const formattedDate = today.toLocaleDateString('en-IN') + ' ' + today.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

        // 4. खर्चा है या कमाई चेक करना
        let extractedType = "expense";
        if (smsText.toLowerCase().includes("credited") || smsText.toLowerCase().includes("received")) {
            extractedType = "income";
        }

        if (extractedAmount === 0) {
            alert("हम इस मेसेज से अमाउंट नहीं ढूंढ पाए। कृपया मेसेज में 'Rs. 50' या 'INR 50' जैसा कुछ लिखें।");
            return;
        }

        // 5. ऑब्जेक्ट बनाकर डेटा सेव करना
        const newTx = {
            amt: extractedAmount,
            desc: `${extractedDesc} (${formattedDate})`,
            mode: "Google Pay",
            type: extractedType,
            id: Date.now()
        };

        transactions.push(newTx);
        localStorage.setItem('myTransactions', JSON.stringify(transactions));
        
        updateUI();
        smsInput.value = ''; // बॉक्स खाली करें
        alert(`सफलतापूर्वक ₹${extractedAmount} की एंट्री जुड़ गई!`);
    });
}

// Initial UI Load
updateUI();
