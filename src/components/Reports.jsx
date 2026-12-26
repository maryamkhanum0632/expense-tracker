import { useState } from 'react'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
} from 'chart.js'
import { Bar, Pie } from 'react-chartjs-2'

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
)

function Reports({ transactions }) {
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  )

  const monthlyTransactions = transactions.filter(
    (transaction) => transaction.date?.slice(0, 7) === selectedMonth
  )

  const income = monthlyTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const expenses = monthlyTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const balance = income - expenses

  const categoryTotals = {}

  monthlyTransactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      categoryTotals[t.category] =
        (categoryTotals[t.category] || 0) + Number(t.amount)
    })

  const barData = {
    labels: ['Income', 'Expenses'],
    datasets: [
      {
        label: 'Amount (Rs.)',
        data: [income, expenses],
        backgroundColor: ['#ff5722', '#e53935'],
        borderRadius: 8
      }
    ]
  }

  const pieData = {
    labels: Object.keys(categoryTotals),
    datasets: [
      {
        data: Object.values(categoryTotals),
        backgroundColor: [
          '#ff5722',
          '#e53935',
          '#ff9800',
          '#9c27b0',
          '#2196f3',
          '#4caf50',
          '#795548'
        ]
      }
    ]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#ffffff'
        }
      }
    },
    scales: {
      x: {
        ticks: { color: '#ffffff' },
        grid: { color: '#333333' }
      },
      y: {
        ticks: { color: '#ffffff' },
        grid: { color: '#333333' }
      }
    }
  }

  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <h2>Monthly Reports</h2>
          <p>Your complete financial overview</p>
        </div>

        <input
          type="month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        />
      </div>

      <div className="report-cards">
        <div className="report-card income-report">
          <h3>Total Income</h3>
          <h2>Rs. {income.toLocaleString()}</h2>
        </div>

        <div className="report-card expense-report">
          <h3>Total Expenses</h3>
          <h2>Rs. {expenses.toLocaleString()}</h2>
        </div>

        <div className="report-card balance-report">
          <h3>Net Balance</h3>
          <h2>Rs. {balance.toLocaleString()}</h2>
        </div>
      </div>

      {monthlyTransactions.length === 0 ? (
        <div className="empty">
          No transactions found for this month.
        </div>
      ) : (
        <div className="report-charts">
          <div className="chart-box">
            <h3>Income vs Expenses</h3>
            <div style={{ height: '300px' }}>
              <Bar data={barData} options={chartOptions} />
            </div>
          </div>

          <div className="chart-box">
            <h3>Expenses by Category</h3>
            <div style={{ height: '300px' }}>
              <Pie data={pieData} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Reports
