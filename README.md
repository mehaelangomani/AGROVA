
# 🌱 AGROVA — Smart Crop Selection & Optimization

### Grow Smarter. Plan Better. Maximize Your Harvest.

AGROVA is a smart crop selection and resource optimization web application developed as part of an academic **Design and Analysis of Algorithms (DAA)** project.

It helps users identify suitable crop combinations based on available agricultural resources such as land, budget, water, and season. By applying four different algorithmic approaches, AGROVA generates and compares crop allocation strategies to demonstrate how different algorithms solve a resource-constrained optimization problem.

---

## ✨ Features

- 🌾 **Smart Crop Selection** – Generate crop allocation plans based on user-defined farm constraints.
- 💧 **Resource Optimization** – Optimize the utilization of available land, budget, and water.
- 🧠 **Multiple Algorithms** – Solve the crop selection problem using four different algorithmic techniques.
- 📊 **Algorithm Comparison** – Compare crop allocations, expected profits, resource consumption, and execution times.
- 🔍 **Detailed Algorithm Insights** – Explore algorithm explanations, time complexity, resource utilization, and execution performance.
- 🏆 **Performance Recommendation** – Identify the most efficient exact algorithm based on measured execution performance.

---

## 🧠 Algorithms Implemented

AGROVA implements four algorithmic approaches to solve the crop selection and resource optimization problem.

| Algorithm | Technique | Description |
|---|---|---|
| Brute Force | Exhaustive Search | Explores possible crop combinations to identify the optimal feasible solution. |
| Dynamic Programming | Optimal Substructure | Stores previously computed subproblem results to avoid redundant calculations. |
| Backtracking | State Space Search | Builds solutions incrementally and backtracks when constraints are violated. |
| Branch and Bound | Optimization with Pruning | Explores promising solution branches while eliminating branches that cannot improve the current best solution. |

### Algorithm Comparison

The application allows users to compare all four algorithms based on:

- Crop allocation
- Expected profit
- Land utilization
- Budget utilization
- Water consumption
- Time complexity
- Measured execution time

Each algorithm demonstrates a different approach to solving the same constrained crop selection problem.

---

## ⚙️ How It Works

1. **Enter Farm Details** – Provide the available land (acres), budget (₹ lakh), water (lakh litres), and growing season.
2. **Run Optimization** – Execute the crop selection process using all four algorithms.
3. **Compare Results** – View the generated crop allocations and performance of each algorithm.
4. **Explore Algorithm Details** – Select an algorithm to inspect its crop allocation, expected profit, resource usage, explanation, complexity, and execution time.
5. **View Recommendation** – Review the most efficient exact algorithm based on measured execution performance.

---

## 🛠️ Tech Stack

- **Frontend:** React
- **Build Tool:** Vite
- **Language:** JavaScript
- **Styling:** CSS
- **Algorithms:** Brute Force, Dynamic Programming, Backtracking, Branch and Bound

---

## 🚀 Getting Started

Follow these steps to run AGROVA locally.

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Visual Studio Code (recommended)

### Installation

**1. Clone the repository**

```bash
git clone <your-repository-url>
```

**2. Navigate to the project directory**

```bash
cd <project-folder>
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

**5. Open the application**

Open the local URL displayed in your terminal by Vite.

---

## 📁 Project Structure

```text
AGROVA/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── App.jsx
│   ├── main.jsx
│   └── ...
├── index.html
├── package.json
├── vite.config.js
├── .npmrc
└── README.md
```

---

## 🎯 Project Objective

The primary objective of AGROVA is to demonstrate the practical application of algorithm design techniques in solving an agricultural resource allocation problem.

By implementing Brute Force, Dynamic Programming, Backtracking, and Branch and Bound, the project explores different strategies for handling optimization constraints and compares their computational performance and solution efficiency.

---

## ⚠️ Disclaimer

The crop costs, water requirements, and expected profit values used in this application are illustrative datasets intended for academic demonstration. They do not represent verified agricultural recommendations, real-time market prices, or location-specific farming predictions.

---

## 🎓 Academic Project

**Project Name:** AGROVA — Smart Crop Selection & Optimization

**Domain:** Design and Analysis of Algorithms (DAA)

**Application Type:** React Single-Page Web Application

---

<div align="center">

### 🌱 AGROVA

**Making Every Acre Count.**

</div>
