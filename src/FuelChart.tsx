import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Title
);

interface ChartPoint {
  km: number;
  fuel: number;
}

interface FuelChartProps {
  chartData: ChartPoint[];
}

const FuelChart: React.FC<FuelChartProps> = ({ chartData }) => {
  const data = {
    labels: chartData.map((p) => `${p.km} km`),
    datasets: [
      {
        label: "Fuel Consumption (kg)",
        data: chartData.map((p) => p.fuel),
        borderColor: "#3b82f6",
        backgroundColor: "#60a5fa",
        tension: 0.3,
        pointRadius: 5,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: true },
      title: {
        display: true,
        text: "Fuel Consumption vs Distance",
      },
    },
    scales: {
      x: { title: { display: true, text: "Distance (km)" } },
      y: { title: { display: true, text: "Fuel (kg)" }, beginAtZero: true },
    },
  };

  return <Line data={data} options={options} />;
};

export default FuelChart;
