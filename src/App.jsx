import { useState, useEffect } from 'react'
import './App.css'
import Reports from './components/Reports'

const defaultCategories = [
  'Food', 'Shopping', 'Transport', 'Bills',
  'Education', 'Health', 'Salary', 'Other'
]

function App() {
  const [transactions, setTransactions] = useState(() =>
    JSON.parse(localStorage.getItem('transactions') || '[]')
  )

  const [categories, setCategories] = useState(() =>
    JSON.parse(localStorage.getItem('categories') || 'null') || defaultCategories
  )

  const [budget, setBudget] = useState(() =>
    Number(localStorage.getItem('monthlyBudget')) || 0
  )

  const [activePage, setActivePage] = useState('dashboard')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')
  const [sortBy, setSortBy] = useState('newest')

  const [newCategory, setNewCategory] = useState('')

  const [form, setForm] = useState({
    title: '',
    amount: '',
    type: 'expense',
    category: 'Food',
    date: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions))
  }, [transactions])

  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories))
  }, [categories])

  useEffect(() => {
    localStorage.setItem('monthlyBudget', budget)
  }, [budget])

  const income = transactions
    .filter(item => item.type === 'income')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  const expenses = transactions
    .filter(item => item.type === 'expense')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  const balance = income - expenses

  const currentMonth = new Date().toISOString().slice(0, 7)

  const monthlyExpenses = transactions
    .filter(item =>
      item.type === 'expense' &&
      item.date?.slice(0, 7) === currentMonth
    )
    .reduce((sum, item) => sum + Number(item.amount), 0)

  const budgetPercentage = budget > 0
    ? Math.min((monthlyExpenses / budget) * 100, 100)
    : 0

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!form.title.trim() || Number(form.amount) <= 0) {
      alert('Please enter valid details')
      return
    }

    if (editingId !== null) {
      setTransactions(transactions.map(item =>
        item.id === editingId
          ? { ...form, amount: Number(form.amount), id: editingId }
          : item
      ))
    } else {
      setTransactions([{
        id: Date.now(),
        ...form,
        amount: Number(form.amount)
      }, ...transactions])
    }

    closeForm()
  }

  const openEdit = (item) => {
    setForm({
      title: item.title,
      amount: item.amount,
      type: item.type,
      category: item.category,
      date: item.date
    })

    setEditingId(item.id)
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)

    setForm({
      title: '',
      amount: '',
      type: 'expense',
      category: categories[0] || 'Other',
      date: new Date().toISOString().split('T')[0]
    })
  }

  const deleteTransaction = (id) => {
    if (window.confirm('Delete this transaction?')) {
      setTransactions(transactions.filter(item => item.id !== id))
    }
  }

  const filteredTransactions = transactions
    .filter(item =>
      item.title.toLowerCase().includes(search.toLowerCase())
    )
    .filter(item =>
      filterType === 'all' || item.type === filterType
    )
    .filter(item =>
      filterCategory === 'all' || item.category === filterCategory
    )
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.date) - new Date(a.date)
      if (sortBy === 'oldest') return new Date(a.date) - new Date(b.date)
      if (sortBy === 'highest') return b.amount - a.amount
      if (sortBy === 'lowest') return a.amount - b.amount
      return 0
    })

  const exportCSV = () => {
    if (transactions.length === 0) {
      alert('No transactions to export')
      return
    }

    const rows = [
      ['Title', 'Amount', 'Type', 'Category', 'Date'],
      ...transactions.map(item => [
        item.title,
        item.amount,
        item.type,
        item.category,
        item.date
      ])
    ]

    const csv = rows.map(row =>
      row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')
    ).join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'expense-transactions.csv'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const addCategory = (e) => {
    e.preventDefault()

    const name = newCategory.trim()

    if (!name) return

    if (categories.some(cat => cat.toLowerCase() === name.toLowerCase())) {
      alert('Category already exists')
      return
    }

    setCategories([...categories, name])
    setNewCategory('')
  }

  const deleteCategory = (category) => {
    const inUse = transactions.some(item => item.category === category)

    if (inUse) {
      alert('This category is being used by transactions.')
      return
    }

    if (window.confirm(`Delete ${category} category?`)) {
      setCategories(categories.filter(cat => cat !== category))
    }
  }

  const resetData = () => {
    if (window.confirm('Are you sure? All transactions, categories and budget will be reset.')) {
      setTransactions([])
      setCategories(defaultCategories)
      setBudget(0)
      localStorage.removeItem('transactions')
      localStorage.removeItem('categories')
      localStorage.removeItem('monthlyBudget')
      alert('Application data has been reset.')
    }
  }

  const money = amount => Number(amount).toLocaleString('en-PK')

  return (
    <div className="app">

      <aside className="sidebar">
        <h2>💰 Expense<span>Track</span></h2>

        <nav>
          <a className={activePage === 'dashboard' ? 'active' : ''}
            onClick={() => setActivePage('dashboard')}>▦ Dashboard</a>

          <a className={activePage === 'transactions' ? 'active' : ''}
            onClick={() => setActivePage('transactions')}>↔ Transactions</a>

          <a className={activePage === 'reports' ? 'active' : ''}
            onClick={() => setActivePage('reports')}>▤ Reports</a>

          <a className={activePage === 'categories' ? 'active' : ''}
            onClick={() => setActivePage('categories')}>▧ Categories</a>

          <a className={activePage === 'budget' ? 'active' : ''}
            onClick={() => setActivePage('budget')}>🎯 Monthly Budget</a>

          <a className={activePage === 'settings' ? 'active' : ''}
            onClick={() => setActivePage('settings')}>⚙ Settings</a>
        </nav>

        <div className="profile">
          <div className="avatar">MK</div>
          <div>
            <strong>Maryam Khanum</strong>
            <small>Personal Account</small>
          </div>
        </div>
      </aside>

      <main className="main">

        {activePage === 'dashboard' && (
          <>
            <header>
              <div>
                <h1>Dashboard</h1>
                <p>Welcome back! Here's your financial overview.</p>
              </div>

              <button className="add-btn" onClick={() => setShowForm(true)}>
                + Add Transaction
              </button>
            </header>

            <section className="cards">
              <div className="card balance">
                <p>Total Balance</p>
                <h2>Rs. {money(balance)}</h2>
                <small>Available balance</small>
              </div>

              <div className="card">
                <p>Total Income</p>
                <h2>Rs. {money(income)}</h2>
                <small className="green">↑ Total income</small>
              </div>

              <div className="card">
                <p>Total Expenses</p>
                <h2>Rs. {money(expenses)}</h2>
                <small className="red">↓ Total expenses</small>
              </div>
            </section>

            <section className="content">
              <div className="panel">
                <h3>Financial Summary</h3>
                <p>Your complete financial overview</p>

                <div className="summary">
                  <div>
                    <span>Total Income</span>
                    <strong className="green">Rs. {money(income)}</strong>
                  </div>

                  <div>
                    <span>Total Expenses</span>
                    <strong className="red">Rs. {money(expenses)}</strong>
                  </div>
                </div>
              </div>

              <div className="panel">
                <h3>Monthly Budget</h3>

                <p>Rs. {money(monthlyExpenses)} spent of Rs. {money(budget)}</p>

                {budget > 0 ? (
                  <>
                    <div className="budget-progress">
                      <div style={{ width: `${budgetPercentage}%` }} />
                    </div>

                    <p>
                      {Math.round(budgetPercentage)}% used
                      {monthlyExpenses > budget && ' - Budget exceeded!'}
                    </p>
                  </>
                ) : (
                  <p>No monthly budget set. Visit Monthly Budget.</p>
                )}
              </div>

              <div className="panel">
                <h3>Recent Transactions</h3>

                {transactions.length === 0 ? (
                  <p className="empty">No transactions yet.</p>
                ) : (
                  transactions.slice(0, 5).map(item => (
                    <div className="transaction" key={item.id}>
                      <span>{item.type === 'income' ? '💰' : '💸'}</span>

                      <div>
                        <strong>{item.title}</strong>
                        <small>{item.category} • {item.date}</small>
                      </div>

                      <b className={item.type === 'income' ? 'green' : 'red'}>
                        {item.type === 'income' ? '+' : '-'} Rs. {money(item.amount)}
                      </b>

                      <button className="edit-btn" onClick={() => openEdit(item)}>
                        Edit
                      </button>

                      <button className="delete-btn"
                        onClick={() => deleteTransaction(item.id)}>
                        Delete
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}

        {activePage === 'transactions' && (
          <section className="page-section">
            <header>
              <div>
                <h1>All Transactions</h1>
                <p>Search, filter and manage your transactions.</p>
              </div>

              <button className="add-btn" onClick={() => setShowForm(true)}>
                + Add Transaction
              </button>
            </header>

            <div className="filter-bar">
              <input
                placeholder="Search transactions..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              <select value={filterType}
                onChange={e => setFilterType(e.target.value)}>
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expenses</option>
              </select>

              <select value={filterCategory}
                onChange={e => setFilterCategory(e.target.value)}>
                <option value="all">All Categories</option>
                {categories.map(cat => <option key={cat}>{cat}</option>)}
              </select>

              <select value={sortBy}
                onChange={e => setSortBy(e.target.value)}>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="highest">Highest Amount</option>
                <option value="lowest">Lowest Amount</option>
              </select>

              <button className="add-btn" onClick={exportCSV}>
                Export CSV
              </button>
            </div>

            <div className="panel">
              <h3>Transactions ({filteredTransactions.length})</h3>

              {filteredTransactions.length === 0 ? (
                <p className="empty">No matching transactions found.</p>
              ) : (
                filteredTransactions.map(item => (
                  <div className="transaction" key={item.id}>
                    <span>{item.type === 'income' ? '💰' : '💸'}</span>

                    <div>
                      <strong>{item.title}</strong>
                      <small>{item.category} • {item.date}</small>
                    </div>

                    <b className={item.type === 'income' ? 'green' : 'red'}>
                      {item.type === 'income' ? '+' : '-'} Rs. {money(item.amount)}
                    </b>

                    <button className="edit-btn" onClick={() => openEdit(item)}>
                      Edit
                    </button>

                    <button className="delete-btn"
                      onClick={() => deleteTransaction(item.id)}>
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {activePage === 'reports' && (
          <Reports transactions={transactions} />
        )}

        {activePage === 'categories' && (
          <section className="page-section">
            <h1>Categories</h1>
            <p>Manage your transaction categories.</p>

            <form className="category-form" onSubmit={addCategory}>
              <input
                placeholder="Enter new category"
                value={newCategory}
                onChange={e => setNewCategory(e.target.value)}
              />
              <button className="add-btn">Add Category</button>
            </form>

            <div className="category-list">
              {categories.map(cat => (
                <div className="category-item" key={cat}>
                  <strong>📁 {cat}</strong>
                  <button className="delete-btn"
                    onClick={() => deleteCategory(cat)}>
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {activePage === 'budget' && (
          <section className="page-section">
            <h1>Monthly Budget</h1>
            <p>Set a spending limit for the current month.</p>

            <div className="panel budget-panel">
              <h3>Set Your Budget</h3>

              <label>Monthly Budget (Rs.)</label>

              <input
                type="number"
                min="0"
                placeholder="Enter budget amount"
                value={budget || ''}
                onChange={e => setBudget(Math.max(0, Number(e.target.value)))}
              />

              <h3>Current Month Summary</h3>
              <p>Budget: Rs. {money(budget)}</p>
              <p>Spent: Rs. {money(monthlyExpenses)}</p>
              <p>Remaining: Rs. {money(budget - monthlyExpenses)}</p>

              {budget > 0 && (
                <>
                  <div className="budget-progress">
                    <div style={{ width: `${budgetPercentage}%` }} />
                  </div>

                  <p>{Math.round(budgetPercentage)}% of budget used</p>

                  {monthlyExpenses > budget && (
                    <p className="red">Warning: You have exceeded your budget!</p>
                  )}
                </>
              )}
            </div>
          </section>
        )}

        {activePage === 'settings' && (
          <section className="page-section">
            <h1>Settings</h1>
            <p>Manage your application data.</p>

            <div className="panel settings-panel">
              <h3>Account</h3>
              <p>Maryam Khanum</p>
              <p>Personal Expense Tracker</p>

              <hr />

              <h3>Data Management</h3>
              <p>Your transactions are saved in this browser.</p>

              <button className="add-btn" onClick={exportCSV}>
                Export All Transactions
              </button>

              <button className="delete-btn" onClick={resetData}>
                Reset All Application Data
              </button>
            </div>
          </section>
        )}

      </main>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{editingId !== null ? 'Edit Transaction' : 'Add Transaction'}</h2>

            <form onSubmit={handleSubmit}>
              <label>Transaction Title</label>
              <input
                type="text"
                placeholder="Enter title"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                required
              />

              <label>Amount (Rs.)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
                required
              />

              <label>Transaction Type</label>
              <select
                value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value })}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>

              <label>Category</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
              >
                {categories.map(cat => <option key={cat}>{cat}</option>)}
              </select>

              <label>Date</label>
              <input
                type="date"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                required
              />

              <div className="form-buttons">
                <button type="button" onClick={closeForm}>Cancel</button>

                <button type="submit" className="add-btn">
                  {editingId !== null ? 'Update Transaction' : 'Save Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default App
