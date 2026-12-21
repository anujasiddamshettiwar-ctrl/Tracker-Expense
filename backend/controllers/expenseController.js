import expenseModel from "../models/expenseModel.js";
import getDateRange from "../utils/dateFilter.js";
import XLSX from "xlsx";
import mongoose from "mongoose";

// Helper function to validate expense details
function validateExpense({ description, amount, category, date }) {
  if (!description?.trim() || !category?.trim() || !date) {
    return "All fields are required";
  }

  if (
    amount === undefined ||
    amount === null ||
    amount === "" ||
    !Number.isFinite(Number(amount)) ||
    Number(amount) <= 0
  ) {
    return "Amount must be a valid number greater than zero";
  }

  if (isNaN(new Date(date).getTime())) {
    return "Please enter a valid date";
  }

  return null;
}

// Add expense
export async function addExpense(req, res) {
  const userId = req.user.id;
  const { description, amount, category, date } = req.body;

  try {
    const validationError = validateExpense({
      description,
      amount,
      category,
      date,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const newExpense = new expenseModel({
      userId,
      description: description.trim(),
      amount: Number(amount),
      category: category.trim(),
      date: new Date(date),
    });

    await newExpense.save();

    res.status(201).json({
      success: true,
      message: "Expense added successfully",
      data: newExpense,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
}

// Get all expenses
export async function getAllExpense(req, res) {
  const userId = req.user.id;

  try {
    const expense = await expenseModel.find({ userId }).sort({ date: -1 });

    res.json(expense);
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
}

// Update expense
export async function updateExpense(req, res) {
  const userId = req.user.id;
  const { id } = req.params;

  const { description, amount, category, date } = req.body;

  try {
    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID",
      });
    }

    const updateData = {};

    // Validate description
    if (description !== undefined) {
      if (!description?.trim()) {
        return res.status(400).json({
          success: false,
          message: "Description cannot be empty",
        });
      }

      updateData.description = description.trim();
    }

    // Validate amount
    if (amount !== undefined) {
      if (
        amount === null ||
        amount === "" ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Amount must be greater than zero",
        });
      }

      updateData.amount = Number(amount);
    }

    // Validate category
    if (category !== undefined) {
      if (!category?.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category cannot be empty",
        });
      }

      updateData.category = category.trim();
    }

    // Validate date
    if (date !== undefined) {
      if (!date || isNaN(new Date(date).getTime())) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid date",
        });
      }

      updateData.date = new Date(date);
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided for update",
      });
    }

    const updatedExpense = await expenseModel.findOneAndUpdate(
      { _id: id, userId },
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedExpense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    res.json({
      success: true,
      message: "Expense updated successfully",
      data: updatedExpense,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
}

// Delete expense
export async function deleteExpense(req, res) {
  const userId = req.user.id;
  const { id } = req.params;

  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID",
      });
    }

    const expense = await expenseModel.findOneAndDelete({
      _id: id,
      userId,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    return res.json({
      success: true,
      message: "Expense deleted successfully",
      expense,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
}

// Download expense data as Excel
export async function downloadExpenseExcel(req, res) {
  const userId = req.user.id;

  try {
    const expense = await expenseModel.find({ userId }).sort({ date: -1 });

    const plainData = expense.map((exp) => ({
      Description: exp.description,
      Amount: exp.amount,
      Category: exp.category,
      Date: new Date(exp.date).toLocaleDateString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(plainData);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Expenses");

    // Generate Excel file in memory
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "buffer",
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="expense_details.xlsx"',
    );

    res.send(excelBuffer);
  } catch (error) {
    console.log("Download expense error:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
}

// Get expense overview
export async function getExpenseOverview(req, res) {
  try {
    const userId = req.user.id;

    const { range = "monthly" } = req.query;

    const { start, end } = getDateRange(range);

    const expense = await expenseModel
      .find({
        userId,
        date: { $gte: start, $lte: end },
      })
      .sort({ date: -1 });

    const totalExpense = expense.reduce((acc, cur) => acc + cur.amount, 0);

    const averageExpense =
      expense.length > 0 ? totalExpense / expense.length : 0;

    const numberOfTransactions = expense.length;

    const recentTransactions = expense.slice(0, 5);

    res.json({
      success: true,
      data: {
        totalExpense,
        averageExpense,
        numberOfTransactions,
        recentTransactions,
        range,
      },
    });
  } catch (error) {
    console.log("Expense overview error:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
}
