import incomeModel from "../models/incomeModel.js";
import XLSX from "xlsx";
import mongoose from "mongoose";
import getDateRange from "../utils/dateFilter.js";

// Helper function to validate transaction details
function validateIncome({ description, amount, category, date }) {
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

// Add income
export async function addIncome(req, res) {
  const userId = req.user.id;
  const { description, amount, category, date } = req.body;

  try {
    const validationError = validateIncome({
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

    const newIncome = new incomeModel({
      userId,
      description: description.trim(),
      amount: Number(amount),
      category: category.trim(),
      date: new Date(date),
    });

    await newIncome.save();

    res.status(201).json({
      success: true,
      message: "Income added successfully",
      data: newIncome,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
}

// Get all income
export async function getAllIncome(req, res) {
  const userId = req.user.id;

  try {
    const income = await incomeModel.find({ userId }).sort({ date: -1 });

    res.json(income);
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
}

// Update income
export async function updateIncome(req, res) {
  const userId = req.user.id;
  const { id } = req.params;

  const { description, amount, category, date } = req.body;

  try {
    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid income ID",
      });
    }

    // Prepare fields to update
    const updateData = {};

    if (description !== undefined) {
      if (!description?.trim()) {
        return res.status(400).json({
          success: false,
          message: "Description cannot be empty",
        });
      }

      updateData.description = description.trim();
    }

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

    if (category !== undefined) {
      if (!category?.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category cannot be empty",
        });
      }

      updateData.category = category.trim();
    }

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

    const updatedIncome = await incomeModel.findOneAndUpdate(
      { _id: id, userId },
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedIncome) {
      return res.status(404).json({
        success: false,
        message: "Income not found",
      });
    }

    res.json({
      success: true,
      message: "Income updated successfully",
      data: updatedIncome,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
}

// Delete income
export async function deleteIncome(req, res) {
  const userId = req.user.id;
  const { id } = req.params;

  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid income ID",
      });
    }

    const income = await incomeModel.findOneAndDelete({
      _id: id,
      userId,
    });

    if (!income) {
      return res.status(404).json({
        success: false,
        message: "Income not found",
      });
    }

    return res.json({
      success: true,
      message: "Income deleted successfully",
      income,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
}

// Download income data as Excel
export async function downloadIncomeExcel(req, res) {
  const userId = req.user.id;

  try {
    const income = await incomeModel.find({ userId }).sort({ date: -1 });

    const plainData = income.map((inc) => ({
      Description: inc.description,
      Amount: inc.amount,
      Category: inc.category,
      Date: new Date(inc.date).toLocaleDateString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(plainData);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Income");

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
      'attachment; filename="income_details.xlsx"',
    );

    res.send(excelBuffer);
  } catch (error) {
    console.log("Download income error:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
}

// Get income overview
export async function getIncomeOverview(req, res) {
  try {
    const userId = req.user.id;

    const { range = "monthly" } = req.query;

    const { start, end } = getDateRange(range);

    const incomes = await incomeModel
      .find({
        userId,
        date: { $gte: start, $lte: end },
      })
      .sort({ date: -1 });

    const totalIncome = incomes.reduce((acc, cur) => acc + cur.amount, 0);

    const averageIncome = incomes.length > 0 ? totalIncome / incomes.length : 0;

    const numberOfTransactions = incomes.length;

    const recentTransactions = incomes.slice(0, 9);

    res.json({
      success: true,
      data: {
        totalIncome,
        averageIncome,
        numberOfTransactions,
        recentTransactions,
        range,
      },
    });
  } catch (error) {
    console.log("Income overview error:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
}
