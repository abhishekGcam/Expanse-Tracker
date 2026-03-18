// Load records from localStorage or start with empty array
let records = JSON.parse(localStorage.getItem('expenses')) || [];

// Set today's date as default in date input
const setDefaultDate = () => {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('date').value = today;
};

// Save to localStorage
const saveToStorage = () => {
  localStorage.setItem('expenses', JSON.stringify(records));
};

// Show message
const showMsg = (text, type) => {
  const msg = document.getElementById('formMsg');
  msg.textContent = text;
  msg.className = `msg ${type}`;
  msg.style.display = 'block';
  setTimeout(() => { msg.style.display = 'none'; }, 3000);
};

// Add new record
const addRecord = () => {
  const description = document.getElementById('description').value.trim();
  const amount      = parseFloat(document.getElementById('amount').value);
  const category    = document.getElementById('category').value;
  const type        = document.getElementById('type').value;
  const date        = document.getElementById('date').value;

  // Validation
  if (!description) {
    showMsg('Please enter a description.', 'error');
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    showMsg('Please enter a valid amount greater than 0.', 'error');
    return;
  }
  if (!category) {
    showMsg('Please select a category.', 'error');
    return;
  }
  if (!date) {
    showMsg('Please select a date.', 'error');
    return;
  }

  // Create new record object using ES6 shorthand
  const newRecord = {
    id: Date.now().toString(),
    description,
    amount,
    category,
    type,
    date
  };

  records = [...records, newRecord];
  saveToStorage();
  applyFilters();
  updateSummary();
  clearForm();
  showMsg(`Record "${description}" added successfully!`, 'success');
};

// Delete a record
const deleteRecord = (id) => {
  if (!confirm('Are you sure you want to delete this record?')) return;
  records = records.filter(r => r.id !== id);
  saveToStorage();
  applyFilters();
  updateSummary();
};

// Clear form inputs
const clearForm = () => {
  document.getElementById('description').value = '';
  document.getElementById('amount').value      = '';
  document.getElementById('category').value    = '';
  document.getElementById('type').value        = 'Expense';
  setDefaultDate();
};

// Apply search + category + type filters
const applyFilters = () => {
  const search   = document.getElementById('searchInput').value.toLowerCase();
  const category = document.getElementById('filterCategory').value;
  const type     = document.getElementById('filterType').value;

  const filtered = records.filter(r => {
    const matchSearch   = r.description.toLowerCase().includes(search);
    const matchCategory = category ? r.category === category : true;
    const matchType     = type     ? r.type     === type     : true;
    return matchSearch && matchCategory && matchType;
  });

  renderTable(filtered);
};

// Reset all filters
const clearFilters = () => {
  document.getElementById('searchInput').value    = '';
  document.getElementById('filterCategory').value = '';
  document.getElementById('filterType').value     = '';
  renderTable(records);
};

// Render table rows
const renderTable = (data) => {
  const tbody = document.getElementById('expenseTable');

  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="no-data">No records found.</td></tr>`;
    return;
  }

  // Sort by date descending (latest first)
  const sorted = [...data].sort((a, b) => new Date(b.date) - new Date(a.date));

  tbody.innerHTML = sorted.map(({ id, date, description, category, type, amount }, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${formatDate(date)}</td>
      <td>${description}</td>
      <td>${category}</td>
      <td class="type-${type.toLowerCase()}">${type}</td>
      <td class="type-${type.toLowerCase()}">
        ${type === 'Income' ? '+' : '-'} &#8377;${amount.toFixed(2)}
      </td>
      <td><button class="btn-delete" onclick="deleteRecord('${id}')">Delete</button></td>
    </tr>
  `).join('');
};

// Format date to DD/MM/YYYY
const formatDate = (dateStr) => {
  const { day, month, year } = (() => {
    const [y, m, d] = dateStr.split('-');
    return { day: d, month: m, year: y };
  })();
  return `${day}/${month}/${year}`;
};

// Update summary cards
const updateSummary = () => {
  const totalIncome  = records
    .filter(r => r.type === 'Income')
    .reduce((sum, r) => sum + r.amount, 0);

  const totalExpense = records
    .filter(r => r.type === 'Expense')
    .reduce((sum, r) => sum + r.amount, 0);

  const balance = totalIncome - totalExpense;

  document.getElementById('totalIncome').textContent  = `\u20B9${totalIncome.toFixed(2)}`;
  document.getElementById('totalExpense').textContent = `\u20B9${totalExpense.toFixed(2)}`;
  document.getElementById('balance').textContent      = `\u20B9${balance.toFixed(2)}`;
  document.getElementById('totalRecords').textContent = records.length;

  // Turn balance red if negative
  const balanceEl = document.getElementById('balance');
  balanceEl.style.color = balance < 0 ? '#c0392b' : '#1a5276';
};

// Initial load
setDefaultDate();
renderTable(records);
updateSummary();
