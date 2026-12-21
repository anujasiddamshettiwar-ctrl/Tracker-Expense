import incomeModel from "../models/incomeModel.js";
import expenseModel from "../models/expenseModel.js";

export async function getDashboardOverview(req, res) {
  try {
    const userId = req.user.id;

    const now = new Date();

    // Get the first day of the current month
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Fetch monthly income
    const incomes = await incomeModel
      .find({
        userId,
        date: { $gte: startOfMonth, $lte: now },
      })
      .lean();

    // Fetch monthly expenses
    const expenses = await expenseModel
      .find({
        userId,
        date: { $gte: startOfMonth, $lte: now },
      })
      .lean();

    // Calculate total income
    const monthlyIncome = incomes.reduce(
      (total, income) => total + Number(income.amount || 0),
      0,
    );

    // Calculate total expenses
    const monthlyExpense = expenses.reduce(
      (total, expense) => total + Number(expense.amount || 0),
      0,
    );

    // Calculate savings
    const savings = monthlyIncome - monthlyExpense;

    // Calculate savings rate
    const savingsRate =
      monthlyIncome === 0 ? 0 : Math.round((savings / monthlyIncome) * 100);

    // Combine income and expense transactions
    const recentTransactions = [
      ...incomes.map((income) => ({
        ...income,
        type: "income",
      })),

      ...expenses.map((expense) => ({
        ...expense,
        type: "expense",
      })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Calculate expense by category
    const spendByCategory = {};

    for (const expense of expenses) {
      const category = expense.category || "Other";

      spendByCategory[category] =
        (spendByCategory[category] || 0) + Number(expense.amount || 0);
    }

    // Calculate expense percentage by category
    const expenseDistribution = Object.entries(spendByCategory).map(
      ([category, amount]) => ({
        category,
        amount,
        percent:
          monthlyExpense === 0
            ? 0
            : Math.round((amount / monthlyExpense) * 100),
      }),
    );

    return res.status(200).json({
      success: true,
      data: {
        monthlyIncome,
        monthlyExpense,
        savings,
        savingsRate,
        recentTransactions,
        spendByCategory,
        expenseDistribution,
      },
    });
  } catch (error) {
    console.error("GetDashboardOverview Error:", error);

    return res.status(500).json({
      success: false,
      message: "Dashboard fetch failed",
    });
  }
}
