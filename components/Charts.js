import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Doughnut, Bar, Line, Pie } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Color palette
const COLORS = [
  '#25d366', '#34b7f1', '#ff9800', '#e91e63', 
  '#9c27b0', '#f44336', '#00bcd4', '#ff5722',
  '#4caf50', '#795548', '#607d8b', '#ffc107'
];

// Doughnut Chart for Sender Distribution
export function SenderDoughnutChart({ senderStats }) {
  const senders = Object.keys(senderStats);
  const counts = Object.values(senderStats);

  const data = {
    labels: senders,
    datasets: [
      {
        data: counts,
        backgroundColor: senders.map((_, i) => COLORS[i % COLORS.length]),
        borderWidth: 2,
        borderColor: '#fff',
        hoverOffset: 10,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 15,
          usePointStyle: true,
          pointStyle: 'circle',
          font: {
            size: 11,
          },
        },
      },
      title: {
        display: true,
        text: 'Message Distribution',
        font: {
          size: 14,
          weight: 'bold',
        },
        color: '#075e54',
        padding: { bottom: 15 },
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1);
            return ` ${context.label}: ${context.parsed.toLocaleString()} (${percentage}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="chart-container">
      <Doughnut data={data} options={options} />
    </div>
  );
}

// Bar Chart for Hourly Activity
export function HourlyBarChart({ hourStats }) {
  const hours = Object.keys(hourStats).sort((a, b) => a - b);
  const counts = hours.map(h => hourStats[h]);
  const labels = hours.map(h => formatHourLabel(h));

  const data = {
    labels,
    datasets: [
      {
        label: 'Messages',
        data: counts,
        backgroundColor: hours.map((_, i) => 
          i % 2 === 0 ? 'rgba(37, 211, 102, 0.7)' : 'rgba(52, 183, 241, 0.7)'
        ),
        borderColor: hours.map((_, i) => 
          i % 2 === 0 ? '#25d366' : '#34b7f1'
        ),
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Hourly Activity',
        font: {
          size: 14,
          weight: 'bold',
        },
        color: '#075e54',
        padding: { bottom: 15 },
      },
      tooltip: {
        callbacks: {
          label: (context) => ` ${context.parsed.y.toLocaleString()} messages`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          display: true,
          color: 'rgba(0,0,0,0.05)',
        },
        ticks: {
          font: { size: 10 },
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: { size: 9 },
          maxRotation: 45,
        },
      },
    },
  };

  return (
    <div className="chart-container">
      <Bar data={data} options={options} />
    </div>
  );
}

// Line Chart for Daily Trends
export function DailyLineChart({ dateStats }) {
  const dates = Object.keys(dateStats).sort();
  const counts = dates.map(d => dateStats[d]);
  const labels = dates.map(d => {
    const [day, month] = d.split('/');
    return `${day}/${month}`;
  });

  const data = {
    labels,
    datasets: [
      {
        label: 'Messages',
        data: counts,
        borderColor: '#25d366',
        backgroundColor: 'rgba(37, 211, 102, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 2,
        pointHoverRadius: 5,
        pointBackgroundColor: '#25d366',
        pointBorderColor: '#fff',
        pointBorderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Message Trends',
        font: {
          size: 14,
          weight: 'bold',
        },
        color: '#075e54',
        padding: { bottom: 15 },
      },
      tooltip: {
        callbacks: {
          label: (context) => ` ${context.parsed.y.toLocaleString()} messages`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0,0,0,0.05)',
        },
        ticks: {
          font: { size: 10 },
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: { size: 9 },
          maxTicksLimit: 15,
          maxRotation: 45,
        },
      },
    },
  };

  return (
    <div className="chart-container">
      <Line data={data} options={options} />
    </div>
  );
}

// Pie Chart for Media Breakdown
export function MediaPieChart({ mediaBreakdown }) {
  const types = Object.keys(mediaBreakdown).filter(key => mediaBreakdown[key] > 0);
  const counts = types.map(t => mediaBreakdown[t]);
  const labels = types.map(t => t.charAt(0).toUpperCase() + t.slice(1));

  const data = {
    labels,
    datasets: [
      {
        data: counts,
        backgroundColor: labels.map((_, i) => COLORS[i % COLORS.length]),
        borderWidth: 2,
        borderColor: '#fff',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 10,
          usePointStyle: true,
          font: { size: 10 },
        },
      },
      title: {
        display: true,
        text: 'Media Types',
        font: {
          size: 14,
          weight: 'bold',
        },
        color: '#075e54',
        padding: { bottom: 15 },
      },
    },
  };

  return (
    <div className="chart-container">
      <Pie data={data} options={options} />
    </div>
  );
}

// Bar Chart for Day of Week
export function DayOfWeekBarChart({ dayOfWeekStats }) {
  const days = Object.keys(dayOfWeekStats);
  const counts = days.map(d => dayOfWeekStats[d]);

  const data = {
    labels: days,
    datasets: [
      {
        label: 'Messages',
        data: counts,
        backgroundColor: 'rgba(156, 39, 176, 0.7)',
        borderColor: '#9c27b0',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Messages by Day',
        font: {
          size: 14,
          weight: 'bold',
        },
        color: '#075e54',
        padding: { bottom: 15 },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0,0,0,0.05)',
        },
      },
    },
  };

  return (
    <div className="chart-container">
      <Bar data={data} options={options} />
    </div>
  );
}

// Helper function
function formatHourLabel(hour) {
  const h = parseInt(hour);
  if (h === 0) return '12AM';
  if (h < 12) return `${h}AM`;
  if (h === 12) return '12PM';
  return `${h - 12}PM`;
}