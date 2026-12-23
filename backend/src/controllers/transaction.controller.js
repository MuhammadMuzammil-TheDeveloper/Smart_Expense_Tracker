import * as transactionService from '../services/transaction.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const listTransactions = async (req, res) => {
  const data = await transactionService.listTransactions(req.user.id, req.query);
  sendSuccess(res, { message: 'Transactions', data });
};

export const getTransaction = async (req, res) => {
  const transaction = await transactionService.getTransaction(req.params.id, req.user.id);
  sendSuccess(res, { message: 'Transaction', data: { transaction } });
};

export const createTransaction = async (req, res) => {
  const transaction = await transactionService.createTransaction(req.user.id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Transaction added', data: { transaction } });
};

export const updateTransaction = async (req, res) => {
  const transaction = await transactionService.updateTransaction(
    req.params.id,
    req.user.id,
    req.body
  );
  sendSuccess(res, { message: 'Transaction saved', data: { transaction } });
};

export const deleteTransaction = async (req, res) => {
  await transactionService.deleteTransaction(req.params.id, req.user.id);
  sendSuccess(res, { message: 'Transaction deleted' });
};
