const form = document.getElementById('item-form');
const itemList = document.getElementById('item-list');
const filterCategory = document.getElementById('filter-category');
const filterDate = document.getElementById('filter-date');
const filterBtn = document.getElementById('filter-btn');
const clearFilterBtn = document.getElementById('clear-filter-btn');
const ctx = document.getElementById('chart').getContext('2d');

let items = JSON.parse(localStorage.getItem('items')) || [];
let editId = null;
let chart;

function saveItems() {
  localStorage.setItem('items', JSON.stringify(items));
}

function renderItems(filter = {}) {
  itemList.innerHTML = '';
  let filteredItems = [...items];
  if (filter.category && filter.category !== 'all') {
    filteredItems = filteredItems.filter(i => i.category === filter.category);
  }
  if (filter.date) {
    filteredItems = filteredItems.filter(i => i.date === filter.date);
  }

  filteredItems.forEach(item => {
    const li = document.createElement('li');
    li.className = item.completed ? 'completed' : '';
    li.innerHTML = `
      <span>${item.title} ${item.amount ? '- ₹' + item.amount : ''} (${item.category}) - ${item.date}</span>
      <div class="action-buttons">
        <button onclick="toggleComplete('${item.id}')">${item.completed ? 'Undo' : 'Complete'}</button>
        <button onclick="editItem('${item.id}')">Edit</button>
        <button onclick="deleteItem('${item.id}')">Delete</button>
      </div>
    `;
    itemList.appendChild(li);
  });
  renderChart(filteredItems);
}

function addItem(e) {
  e.preventDefault();
  const title = document.getElementById('item-title').value.trim();
  const amount = document.getElementById('item-amount').value.trim();
  const date = document.getElementById('item-date').value;
  const category = document.getElementById('item-category').value;
  if (!title || !date || !category) return;

  if (editId) {
    const index = items.findIndex(i => i.id === editId);
    if (index !== -1) {
      items[index].title = title;
      items[index].amount = amount ? parseFloat(amount) : null;
      items[index].date = date;
      items[index].category = category;
    }
    editId = null;
    form.querySelector('button').textContent = 'Add';
  } else {
    items.push({
      id: Date.now().toString(),
      title,
      amount: amount ? parseFloat(amount) : null,
      date,
      category,
      completed: false
    });
  }
  form.reset();
  saveItems();
  renderItems();
}

function toggleComplete(id) {
  const index = items.findIndex(i => i.id === id);
  if (index !== -1) {
    items[index].completed = !items[index].completed;
    saveItems();
    renderItems();
  }
}

function editItem(id) {
  const item = items.find(i => i.id === id);
  if (!item) return;
  document.getElementById('item-title').value = item.title;
  document.getElementById('item-amount').value = item.amount || '';
  document.getElementById('item-date').value = item.date;
  document.getElementById('item-category').value = item.category;
  editId = id;
  form.querySelector('button').textContent = 'Update';
}

function deleteItem(id) {
  items = items.filter(i => i.id !== id);
  saveItems();
  renderItems();
}

function applyFilter() {
  const category = filterCategory.value;
  const date = filterDate.value;
  renderItems({ category, date });
}

function clearFilter() {
  filterCategory.value = 'all';
  filterDate.value = '';
  renderItems();
}

function renderChart(data) {
  const categoryTotals = {};
  data.forEach(item => {
    const cat = item.category;
    if (!categoryTotals[cat]) {
      categoryTotals[cat] = 0;
    }
    if (item.amount) {
      categoryTotals[cat] += item.amount;
    }
  });

  const labels = Object.keys(categoryTotals);
  const amounts = Object.values(categoryTotals);

  if (chart) {
    chart.destroy();
  }

  chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Total Amount by Category',
        data: amounts,
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1
      }]
    },
    options: {
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });
}

form.addEventListener('submit', addItem);
filterBtn.addEventListener('click', applyFilter);
clearFilterBtn.addEventListener('click', clearFilter);

renderItems();
